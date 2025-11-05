import {
  Text,
  StyleSheet,
  View,
  SafeAreaView,
  Dimensions,
  ScrollView,
  Image,
  Button,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  TextInput,
  Alert,
  Modal,
  Pressable,
} from 'react-native';
import React, {Component} from 'react';
import io from 'socket.io-client';
import {inject, observer} from 'mobx-react';
import {widthPercentageToDP as wp} from 'react-native-responsive-screen';
import {border, colors, texts} from '../../themes/styles';
import HeaderConversation from '../../navigation/headers/HeaderConversation';
import LinearGradient from 'react-native-linear-gradient';
import PinnedMessage from '../../components/pinned_messagge/pinned_message';
import ChatMessage from '../../components/chat_message/chat_message';
import InputMessage from '../../components/input/input_message';
import {formatDateChat} from '../../utils/date';
import {getLinksFromText} from '../../utils/texts_regex';
import SmallModal from '../../components/small_modal/small_modal';
import ActionSheet from 'react-native-actions-sheet';
import Loading from '../../components/loading/loading';
import AppContext from '../../context/AppContext';
import MaxxButton from '../../components/button/maxx_button';
import {VideoView} from 'expo-video';
import ChatAudioPlayer from '../../components/chat_audio_player/chat_audio_player';
import VideoPlayer from '../../components/video_player/video_player';
import {
  contarReacciones,
  removeReactionById,
  updateReactions,
} from '../../utils/util';
import { WS_URL } from '@env';
/// CONSTANTES
const windowHeight = Dimensions.get('window').height;
// URL del servidor Socket.IO
const SOCKET_URL = WS_URL;
console.log('SOCKET_URL: ', SOCKET_URL);

class ConversationScreen extends Component {
  static contextType = AppContext;
  constructor(props) {
    super(props);
    this.state = {
      channel_id: this?.props?.route?.params?.channel_id,
      chat_name: this?.props?.route?.params?.chat_name,
      chat_description: this?.props?.route?.params?.chat_description,
      chat_image: this?.props?.route?.params?.chat_image,
      canWrite: this?.props?.route?.params?.canWrite,
      original_messages: [],
      render_messages: [],
      isAdmin: false,
      optionsModalVisible: false,
      uploading: false,
      searchValue: undefined,
      allLinks: [],
      allImages: [],
      pinnedMessage: undefined,
      loading: false,
      preTextImageOrFile: undefined,
      isFetching: undefined,
      page: 1,
      totalPages: 2,

      chatId: undefined,
      msjToEdit: undefined,
      preTextToEdit: undefined,

      showPREModal: false,
      showEditModal: false,

      modalVisibleDeletePined: false,
    };

    /// BINDEO
    this.handleSendImage = this.handleSendImage.bind(this);
    this.previewSendImage = this.previewSendImage.bind(this);

    this.previewSendFile = this.previewSendFile.bind(this);

    this.handleSendMessage = this.handleSendMessage.bind(this);
    this.onSearchValue = this.onSearchValue.bind(this);

    this.handleOpenPinned = this.handleOpenPinned.bind(this);
    this.handlePinMessage = this.handlePinMessage.bind(this);

    this.showEditMessage = this.showEditMessage.bind(this);
    this.sendEditMessage = this.sendEditMessage.bind(this);

    this.handleDeleteMessage = this.handleDeleteMessage.bind(this);

    this.connectSocket = this.connectSocket.bind(this);
    this.disconnectSocket = this.disconnectSocket.bind(this);
    this.initScreen = this.initScreen.bind(this);

    this.esperando = this.esperando.bind(this);

    this.getMoreMessages = this.getMoreMessages.bind(this);
    this.handleEliminarDeletePined = this.handleEliminarDeletePined.bind(this);

    this.abrirModalDeletePined = this.abrirModalDeletePined.bind(this);

    this.handleSendReaction = this.handleSendReaction.bind(this);
    this.handleDeleteReaction = this.handleDeleteReaction.bind(this);

    /// REFs
    this.scrollViewRef = React.createRef();
    this.actionSheetRef = React.createRef();

    // Socket.IO
    this.socket = null;
  }

  componentWillUnmount() {
    // Remover los listeners cuando la screen se desmonte
    this.focusListener();
    this.blurListener();
    this.disconnectSocket();
  }

  async componentDidMount() {
    try {
      this.setState({uploading: true});
      /// INIT-SCREEN
      try {
        await this.initScreen();
      } catch (error) {
        console.error(
          'Hubo un error al inicial la screen: initScreen:  ',
          error,
        );
      }

      // Suscribirse a eventos de navegación
      this.connectSocket();
      this.focusListener = this.props.navigation.addListener(
        'focus',
        async () => {
          try {
            this.setState({loading: true});
            await this.initScreen();
            this.connectSocket();
          } catch (error) {
            console.error('componentDidMount:focus:error: ', error);
          } finally {
            this.setState({loading: false});
          }
        },
      );
      this.blurListener = this.props.navigation.addListener(
        'blur',
        this.disconnectSocket,
      );
    } catch (error) {
      console.error('ConversationScreen:DID-MOUNT:error', error);
    } finally {
      this.setState({uploading: false});
    }
  }

  async initScreen() {
    console.log('\n\n****INIT-SCREEN');
    this.setState({loading: true});

    const channel_id = this?.props?.route?.params?.channel_id;

    this.setState({
      channel_id: channel_id,
      chat_name: this?.props?.route?.params?.chat_name,
      chat_description: this?.props?.route?.params?.chat_description,
      chat_image: this?.props?.route?.params?.chat_image,
      isAdmin:
        this.props.userStore.role === 'Admin' ||
        this.props.userStore.role === 'Superadmin' ||
        this?.props?.route?.params?.canWrite,
    });

    const {messages, page, totalPages} =
      await this.props.userStore.getMessagesByChatId(channel_id);

    console.log('Mensajes: ', messages);
    console.log('\n\n***page: ', page);
    console.log('***totalPages: ', totalPages);
    console.log('\n\n\n');

    const final_messages = messages.map(message => {
      if (message.status === 'send') {
        const links = getLinksFromText(message.content);

        let sender;

        if (message?.system_sender) {
          sender = `${message.system_sender.firstName} ${message.system_sender.lastName}`;
        } else if (message?.user?.firstName) {
          sender = `${message.user.firstName}`;
        } else if (message?.userId?.firstName && message?.userId?.lastName) {
          sender = `${message.userId.firstName} ${message.userId.lastName}`;
        } else if (message?.userId?.email) {
          sender = message.userId.email;
        } else {
          sender = 'Andrea Mareghetti';
        }

        return {
          id: message.id,
          sender: sender,
          text: message.content,
          imageUrl: message.image?.url,
          links: links,
          timestamp: formatDateChat(message.timestamp),
          isOwnMessage: this.state.isAdmin,
          reactions: contarReacciones(message.messageReactions),
          your_reaction: message.messageReactions.find(
            reaction => reaction.email === this.props.userStore.email,
          ),
        };
      }
    });

    const {id} = await this.props.userStore.getChatByChannelId(channel_id);
    const chatId = id;

    let pinedMessageFinal = undefined;
    try {
      const {id, message} = await this.props.userStore.getPinnedMessageByChatId(
        channel_id,
      );

      if (message) {
        const links = getLinksFromText(message.content);
        pinedMessageFinal = {
          id: id,
          text: message.content,
          links: links,
          imageUrl: message.image?.url,
          timestamp: formatDateChat(message.timestamp),
        };
      }
    } catch (error) {
      console.log(
        '⚠️ ConversationScreen:initScreen:WARN: [No existe Pinned Message para este Canal]',
      );
    }

    this.setState({
      original_messages: final_messages,
      render_messages: final_messages,
      pinnedMessage: pinedMessageFinal,
      page: page,
      totalPages:
        totalPages === null || totalPages === undefined || page === totalPages
          ? 2
          : totalPages,
      chatId: chatId,
    });

    this.setState({loading: false});
  }

  /// SOCKET.IO
  connectSocket() {
    console.log('\n\n****CONECTAR');
    console.log(
      '🔵 ChatScreen en foco o primer montaje, conectando a Socket.IO...',
    );
    const token = this.props?.userStore?.access_token; // Reemplázalo con tu token real
    console.log('token: ', token);

    this.socket = io(SOCKET_URL, {
      transports: ['websocket'],
      extraHeaders: {
        Authorization: `Bearer ${token}`,
      },
    });

    this.socket.on('connect', () => {
      console.log('✅ Conectado a Socket.IO');
      //#region  messagedata
      const messageData = {
        chatId: this.state.chatId,
        channelId: this.state.channel_id,
      };
      this.socket.emit('joinChat', messageData);
      console.log('📤 Request to JoinChat Enviado:', messageData);
    });

    this.socket.on('chatJoined', data => {
      console.log('🟢 Chat Joined:', data);
    });

    this.socket.on('joinError', error => {
      console.error('❌ Error al unirse:', error);

      const {t} = this.context;

      Alert.alert(
        'Upps!!',
        '❌ ' + t('General.channel_error') + ' ' + error,
        [
          {
            text: t('General.accept'),
            onPress: () => this.props.navigation.goBack(),
          },
        ],
        {cancelable: false},
      );
    });

    // New Pin Message
    this.socket.on('newPinnedMessage', pinned => {
      console.log('📌 Nuevo Mensaje Fijado:', pinned);
      const {pinnedMessageId, message} = pinned;

      try {
        this.setState({loading: true});
        const pinnedMessage = {
          id: pinnedMessageId,
          text: message?.content,
          imageUrl: message?.image || message?.image?.url,
          timestamp: formatDateChat(message?.timestamp),
          isOwnMessage: true,
        };

        this.setState({pinnedMessage});
      } catch (error) {
        console.error('ConversationScreen:newPinnedMessage:error: ', error);

        const {t} = this.context;
        Alert.alert('Upps!', t('General.general_error'));
      } finally {
        this.setState({loading: false});
      }
    });

    // Delete Pin Message
    this.socket.on('pinnedMessageDeleted', res => {
      console.log('*** ON DELETE PINED!!!', res);
      this.setState({pinnedMessage: undefined});
    });

    // UPDATE
    this.socket.on('updatedMessage', data => {
      console.log('🟢 Chat Message updatedMessage:', data);
      const {updatedMessage} = data;

      try {
        const {original_messages, render_messages} = this.state;

        const index_render = render_messages.findIndex(
          msj => msj && msj.id === updatedMessage.id,
        );
        const index_original = original_messages.findIndex(
          msj => msj && msj.id === updatedMessage.id,
        );

        const msjRenderOriginal = render_messages[index_render];
        console.log('Message RENDER: to update index:', index_render);
        console.log('Message ORIGINAL: to update index:', index_original);

        this.setState({uploading: true});

        const {id, content, image, timestamp} = updatedMessage;
        const links = getLinksFromText(content);

        const newMessage = {
          ...msjRenderOriginal,
          id,
          sender: msjRenderOriginal.sender,
          text: content,
          imageUrl: image?.url,
          links,
          timestamp: formatDateChat(timestamp),
          isOwnMessage: true,
        };

        console.log(newMessage, 'TO UPDATE MESSAGE');

        // Crear copias del estado para no mutar directamente
        const updatedRenderMessages = [...render_messages];
        const updatedOriginalMessages = [...original_messages];

        // Reemplazar mensaje si existe
        if (index_render !== -1) {
          console.log('IntoSave - RENDER - UpdatedMessage: TO RENDER');
          updatedRenderMessages[index_render] = newMessage;
        }

        if (index_original !== -1) {
          console.log('IntoSave - ORIGINAL - UpdatedMessage: TO ORIGINAL');
          updatedOriginalMessages[index_original] = newMessage;
        }

        // Actualizar estado con mensajes modificados
        this.setState(
          {
            render_messages: updatedRenderMessages,
            original_messages: updatedOriginalMessages,
          },
          () => this.scrollToBottom(),
        );
      } catch (error) {
        console.error('ConversationScreen:socket.io:newMessage:error', error);
      } finally {
        this.setState({uploading: false});
      }
    });

    // REACTION - MESSAGE
    this.socket.on('messageReaction', data => {
      console.log('😋 Reaction Message:', data);

      try {
        const {messageReaction} = data;
        if (!data) throw new Error('No existe [messageReaction]');

        const {message} = messageReaction;
        if (!message) throw new Error('No existe [messageReaction.message]');

        const {id} = message;
        if (!id) throw new Error('No existe [messageReaction.message.id]');

        const {original_messages, render_messages} = this.state;

        const index_render = render_messages.findIndex(
          msj => msj && msj.id === id,
        );
        const index_original = original_messages.findIndex(
          msj => msj && msj.id === id,
        );

        // Crear copias del estado para no mutar directamente
        const updatedRenderMessages = [...render_messages];
        const updatedOriginalMessages = [...original_messages];

        const myReaction =
          data.messageReaction.email === this.props.userStore.email
            ? {
                id: data.messageReaction.id,
                email: data.messageReaction.email,
                reaction: data.messageReaction.reaction,
                reactedAt: data.messageReaction.reactedAt,
              }
            : undefined;

        // Reemplazar mensaje si existe
        if (index_render !== -1) {
          console.log('IntoSave - RENDER - UpdatedMessage: TO RENDER');
          const myMSJ = updatedRenderMessages[index_render];
          updatedRenderMessages[index_render] = {
            ...myMSJ,
            reactions: updateReactions(data, myMSJ.reactions),
            your_reaction: myReaction,
          };
        }

        if (index_original !== -1) {
          console.log('IntoSave - ORIGINAL - UpdatedMessage: TO ORIGINAL');
          const myMSJ = updatedOriginalMessages[index_original];
          updatedOriginalMessages[index_original] = {
            ...myMSJ,
            reactions: updateReactions(data, myMSJ.reactions),
            your_reaction: myReaction,
          };
        }

        // Actualizar estado con mensajes modificados
        this.setState(
          {
            render_messages: updatedRenderMessages,
            original_messages: updatedOriginalMessages,
          },
          () => this.scrollToBottom(),
        );
      } catch (error) {
        console.error(
          'ConversationScreen:socket.io:messageReaction:error',
          error,
        );
      }
    });

    // REACTION - MESSAGE
    this.socket.on('messageReactionDeleted', data => {
      console.log('😭 Delete Reaction Message:', data);

      try {
        const {original_messages, render_messages} = this.state;

        // Crear copias del estado para no mutar directamente
        const updatedRenderMessages = removeReactionById(data, render_messages);
        const updatedOriginalMessages = removeReactionById(
          data,
          original_messages,
        );

        console.log('updatedRenderMessages', updatedRenderMessages);
        console.log('updatedOriginalMessages', updatedOriginalMessages);

        // Actualizar estado con mensajes modificados
        this.setState(
          {
            render_messages: updatedRenderMessages,
            original_messages: updatedOriginalMessages,
          },
          () => this.scrollToBottom(),
        );
      } catch (error) {
        console.error(
          'ConversationScreen:socket.io:messageReactionDeleted:error',
          error,
        );
      }
    });

    // DELETE
    this.socket.on('deletedMessage', data => {
      console.log('🟢 Chat Message deletedMessage:', data);
    });

    // NEW
    this.socket.on('newMessage', async message => {
      console.log('💬 Nuevo Mensaje:', message);
      try {
        const {render_messages} = this.state;
        const similaries = render_messages.find(
          msj => msj && message && msj.id === message.id,
        );
        console.log('Messajes Similaries:', similaries);

        if (similaries === undefined) {
          console.log('IntoSaveMessage TO RENDER');
          this.setState({uploading: true});
          const {id, content, image, timestamp} = message;

          let sender;

          if (message?.system_sender) {
            sender = `${message.system_sender.firstName} ${message.system_sender.lastName}`;
          } else if (message?.user?.firstName) {
            sender = `${message.user.firstName}`;
          } else if (message?.userId?.firstName && message?.userId?.lastName) {
            sender = `${message.userId.firstName} ${message.userId.lastName}`;
          } else if (message?.userId?.email) {
            sender = message.userId.email;
          } else {
            sender = 'Andrea Mareghetti';
          }

          const links = getLinksFromText(content);
          const newMessage = {
            id: id,
            sender: sender,
            text: content,
            imageUrl: image?.url,
            links: links,
            timestamp: formatDateChat(timestamp),
            isOwnMessage: true,
            reactions: [],
            your_reaction: undefined,
          };
          console.log(newMessage, 'MESSAGE');

          this.setState(
            prevState => ({
              original_messages: [...prevState.original_messages, newMessage],
              render_messages: [...prevState.render_messages, newMessage],
            }),
            () => this.scrollToBottom(),
          );
        }
      } catch (error) {
        console.error('ConversationScreen:socket.oi:newMessage:error', error);
      } finally {
        this.setState({uploading: false});
      }
    });
  }
  disconnectSocket() {
    console.log('\n\n****DECONECTAR');
    if (this.socket) {
      console.log('🔴 ChatScreen perdió el foco, desconectando Socket.IO...');
      this.socket.disconnect();
      this.socket = null; // Limpiar la referencia del socket
    }

    this.setState({
      original_messages: [],
      render_messages: [],
      pinnedMessage: undefined,
      page: 1,
      totalPages: 2,
      chatId: undefined,
    });
  }

  toggleModal = messageId => {
    this.setState(prevState => ({
      optionsModalVisible: !prevState.optionsModalVisible,
    }));
    this.setState({selectedMSJOptionsID: messageId});
  };

  handlePinMessage = async () => {
    try {
      const {channel_id, selectedMSJOptionsID, original_messages} = this.state;
      this.toggleModal(undefined); // Cerrar modal después de fijar mensaje
      this.setState({loading: true});
      const setPinnedMessage =
        await this.props.userStore.setPinnedMessageByChatId(
          channel_id,
          selectedMSJOptionsID,
        );

      const {t} = this.context;
      Alert.alert(t('General.success'), t('General.msj_pin_ok'));
    } catch (error) {
      console.error('ConversationScreen:handlePinMessage:error', error);
    } finally {
      this.setState({loading: false});
    }
  };

  scrollToBottom = () => {
    if (this.scrollViewRef.current) {
      this.scrollViewRef.current.scrollToEnd({animated: true});
    }
  };

  // --- Enviar mensaje de texto
  handleSendMessage = async messageText => {
    try {
      this.setState({uploading: true});
      const {id, content, timestamp, userId} =
        await this.props.userStore.sendMessagesToChatIdByUserId(
          this.state.channel_id,
          messageText,
        );
    } catch (error) {
      console.error('ConversationScreen:handleSendMessage:error', error);
    } finally {
      this.setState({uploading: false});
    }
  };
  //// ------- NOOOOO

  // Preview imagen
  previewSendImage = async imageUri => {
    this.setState({previewImage: imageUri.uri, allObjToSend: imageUri}, () => {
      this.setState({showPREModal: true});
    });
  };

  // Preview archivo
  previewSendFile = async fileUri => {
    this.setState({previewImage: fileUri.uri, allObjToSend: fileUri}, () => {
      this.setState({showPREModal: true});
    });
  };

  // Enviar imagen
  handleSendImage = async () => {
    try {
      this.setState({uploading: true, showPREModal: false});
      const {id, content, timestamp, image, userId} =
        await this.props.userStore.sendMessagesToChatIdByUserId(
          this.state.channel_id,
          this.state.preTextImageOrFile,
          this.state.allObjToSend,
        );
    } catch (error) {
      console.error('ConversationScreen:handleSendImage:error', error);
    } finally {
      this.setState({uploading: false});

      this.setState({
        showPREModal: false,
        allObjToSend: undefined,
        previewImage: undefined,
        preTextImageOrFile: undefined,
      });
    }
  };
  ///// ------------

  async onSearchValue(text) {
    try {
      console.log('onSearchValue: ', text);
      const channel_id = this.state.channel_id;

      const {messages} = await this.props.userStore.getMessagesByChatId(
        channel_id,
        text != null && text,
      );

      console.log('Chats of channel [' + channel_id + ']', messages);
      const final_messages = messages.map(message => {
        if (message.status === 'send') {
          const links = getLinksFromText(message.content);

          let sender;

          if (message?.system_sender) {
            sender = `${message.system_sender.firstName} ${message.system_sender.lastName}`;
          } else if (message?.user?.firstName) {
            sender = `${message.user.firstName}`;
          } else if (message?.userId?.firstName && message?.userId?.lastName) {
            sender = `${message.userId.firstName} ${message.userId.lastName}`;
          } else if (message?.userId?.email) {
            sender = message.userId.email;
          } else {
            sender = 'Andrea Mareghetti';
          }

          return {
            id: message.id,
            sender: sender,
            text: message.content,
            imageUrl: message.image?.url,
            links: links,
            timestamp: formatDateChat(message.timestamp),
            isOwnMessage: this.state.isAdmin,
            reactions: contarReacciones(message.messageReactions),
            your_reaction: message.messageReactions.find(
              reaction => reaction.email === this.props.userStore.email,
            ),
          };
        }
      });
      // .reverse();

      // console.log('final_messages of [' + channel_id + ']', final_messages);

      this.setState({
        original_messages: final_messages,
        render_messages: final_messages,
      });
    } catch (error) {
      console.error('ConversationScreen:onSearchValue:error', error);
    }
  }

  handleOpenPinned = () => {
    this.actionSheetRef.current?.show();
  };

  esperando(value) {
    this.setState({loading: value});
  }

  async getMoreMessages() {
    console.log('*****   LAUNCH!!!!');
    console.log('page: ', this.state.page);
    console.log('totalPages: ', this.state.totalPages);

    if (this.state.page < this.state.totalPages && !this.state.isSearchOpen) {
      console.log('\n\n\n\n\nGET MORE!!!!');
      try {
        // this.setState({loading: true});
        const channel_id = this.state.channel_id;

        const {messages, page, totalPages} =
          await this.props.userStore.getMessagesByChatId(
            channel_id,
            undefined,
            this.state.page + 1,
          );

        console.log('page: ', page);
        console.log('totalPages: ', totalPages);
        console.log('Chats of channel [' + channel_id + ']', messages);

        const final_messages = messages.map(message => {
          if (message.status === 'send') {
            const links = getLinksFromText(message.content);

            let sender;

            if (message?.system_sender) {
              sender = `${message.system_sender.firstName} ${message.system_sender.lastName}`;
            } else if (message?.user?.firstName) {
              sender = `${message.user.firstName}`;
            } else if (
              message?.userId?.firstName &&
              message?.userId?.lastName
            ) {
              sender = `${message.userId.firstName} ${message.userId.lastName}`;
            } else if (message?.userId?.email) {
              sender = message.userId.email;
            } else {
              sender = 'Andrea Mareghetti';
            }

            return {
              id: message.id,
              sender: sender,
              text: message.content,
              imageUrl: message.image?.url,
              links: links,
              timestamp: formatDateChat(message.timestamp),
              isOwnMessage: this.state.isAdmin,
              reactions: contarReacciones(message.messageReactions),
              your_reaction: message.messageReactions.find(
                reaction => reaction.email === this.props.userStore.email,
              ),
            };
          }
        });

        this.setState({
          original_messages: final_messages.concat(
            this.state.original_messages,
          ),
          render_messages: final_messages.concat(this.state.render_messages),
          page: page,
          totalPages: totalPages,
        });
      } catch (error) {
        console.error('ConversationScreen:getMoreMessages:error: ', error);
      } finally {
        setTimeout(() => {
          this.setState({loading: false, isFetching: false}, () => {
            console.log('isFetching FALSE');
          });
        }, 500);
      }
    }
  }

  /// EDITAR - ELIMINAR
  showEditMessage() {
    const {channel_id, selectedMSJOptionsID, original_messages} = this.state;

    const msjToEdit = original_messages.filter(
      msj => msj && msj.id === selectedMSJOptionsID,
    )[0];

    this.setState(
      {
        msjToEdit,
        preTextToEdit: msjToEdit?.text,
      },
      () => {
        this.toggleModal(undefined);
        setTimeout(() => {
          this.setState({showEditModal: true});
        }, 300);
      },
    );
  }
  async sendEditMessage() {
    try {
      this.setState({loading: true});
      const {msjToEdit, preTextToEdit} = this.state;

      const toUpdate = this.props.userStore.updateMessageById(
        msjToEdit.id,
        preTextToEdit,
        undefined,
      );
    } catch (error) {
      console.error('ConversationScreen:showEditMessage:error: ', error);

      const {t} = this.context;
      Alert.alert(
        'Upps!!',
        '❌ ' + t('General.msj_update_error') + ' ' + error,
        [
          {
            text: t('General.accept'),
            onPress: () => this.props.navigation.goBack(),
          },
        ],
        {cancelable: false},
      );
    } finally {
      this.setState({
        loading: false,
        showEditModal: false,
        optionsModalVisible: false,
      });
    }
  }

  async handleDeleteMessage() {
    const {selectedMSJOptionsID} = this.state;
    console.log('🗑️ Chat Message to delete by ID:', selectedMSJOptionsID);

    const {t} = this.context;
    Alert.alert(
      t('General.want_delete'),
      t('General.accion_delete'),
      [
        {
          text: t('General.cancel'),
        },
        {
          text: t('General.delete'),
          onPress: async () => {
            try {
              const {original_messages, render_messages} = this.state;

              await this.props.userStore.deleteMessageById(
                selectedMSJOptionsID,
              );

              const index_render = render_messages.findIndex(
                msj => msj && msj.id === selectedMSJOptionsID,
              );
              const index_original = original_messages.findIndex(
                msj => msj && msj.id === selectedMSJOptionsID,
              );

              console.log('Message RENDER: to delete index:', index_render);
              console.log('Message ORIGINAL: to delete index:', index_original);

              this.setState({uploading: true, loading: true});

              // Clonar los arrays
              const updatedRenderMessages = [...render_messages];
              const updatedOriginalMessages = [...original_messages];

              // Eliminar si existe
              if (index_render !== -1) {
                console.log('🗑️ Eliminando de render_messages');
                updatedRenderMessages.splice(index_render, 1);
              }

              if (index_original !== -1) {
                console.log('🗑️ Eliminando de original_messages');
                updatedOriginalMessages.splice(index_original, 1);
              }

              // Actualizar estado con los arrays modificados
              this.setState(
                {
                  render_messages: updatedRenderMessages,
                  original_messages: updatedOriginalMessages,
                },
                () => this.scrollToBottom(),
              );
            } catch (error) {
              console.error(
                'ConversationScreen:handleDeleteMessage:error',
                error,
              );
            } finally {
              this.setState({
                uploading: false,
                loading: false,
                optionsModalVisible: false,
              });
            }
          },
        },
      ],
      {cancelable: false},
    );
  }

  // ELIMINAR PINED
  abrirModalDeletePined = () => {
    this.actionSheetRef.current?.hide();
    setTimeout(() => {
      this.setState({modalVisibleDeletePined: true}, () => {
        console.log('Open abrirModalDeletePined');
      });
    }, 500);
  };

  cerrarModalDeletePined = () => {
    this.setState({modalVisibleDeletePined: false});
  };

  handleEliminarDeletePined = () => {
    try {
      this.setState({loading: true});
      console.log('Quitar Pinned Message');
      const {chatId, pinnedMessage} = this.state;

      console.log('this.socket: ', this.socket);

      const messageData = {
        chatId: chatId,
        pinnedMessageId: pinnedMessage.id,
      };

      console.log('To DELETE: ', messageData);

      this.socket.emit('deletePinnedMessage', messageData);

      this.actionSheetRef.current?.hide();
    } catch (error) {
      console.error(
        'ConversationScreen:handleEliminarDeletePined:error: ',
        error,
      );
    } finally {
      this.setState({loading: false});
      this.cerrarModalDeletePined();
    }
  };

  async handleSendReaction(value) {
    try {
      const toSend = {
        chatId: this.state.chatId,
        messageId: value.message_id,
        reaction: value.emoji,
      };
      console.log('handleSendReaction: ', toSend);

      const response = await this.props.userStore.sendReaction(toSend);
      console.log('**RES: handleSendReaction: ', response);
    } catch (error) {
      console.error('ConversationScreen:handleSendReaction:error: ', error);
    }
  }

  async handleDeleteReaction(value) {
    try {
      const toSend = {
        chatId: this.state.chatId,
        messageId: value.message_id,
        reaction: value.emoji,
      };
      console.log('handleDeleteReaction: ', toSend);

      const response = await this.props.userStore.sendReaction(toSend);
      console.log('**RES: handleDeleteReaction: ', response);
    } catch (error) {
      console.error('ConversationScreen:handleDeleteReaction:error: ', error);
    }
  }

  render() {
    const {t} = this.context;
    const {
      isAdmin,
      chat_name,
      chat_image,
      channel_id,
      chat_description,
      original_messages,
      render_messages,
      pinnedMessage,
      loading,
      isSearchOpen,
      previewImage,
      chatId,
      modalVisibleDeletePined,
    } = this.state;

    // console.log('chat_name: ', chat_name);
    // console.log('chat_image: ', chat_image);
    // console.log('channel_id: ', channel_id);
    // console.log('chatId: ', chatId);
    // console.log('render_messages: ', render_messages);

    // console.log('isSearchOpen: ', isSearchOpen);
    // console.log('pinnedMessage: ', pinnedMessage);

    // console.log('modalVisibleDeletePined: ', modalVisibleDeletePined);

    const obtenerExtension = url => {
      const partes = url.split('.');
      if (partes.length > 1) {
        const posibleExtension = partes.pop()?.split('?')[0];
        return posibleExtension?.toLowerCase();
      }
      return undefined;
    };

    // console.log('previewImage: ', previewImage);
    const extension = obtenerExtension(previewImage || '') || '';
    // console.log('Extencion: ', extension);

    const isImage = ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(extension);
    const isVideo = ['mp4', 'mov', 'webm'].includes(extension);
    const isAudio = ['mp3', 'wav', 'ogg', 'aac'].includes(extension);

    return (
      <>
        <KeyboardAvoidingView
          style={styles.container}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          // keyboardVerticalOffset={Platform.OS === 'ios' ? 15 : 0} // Ajuste para iOS
        >
          <SafeAreaView style={styles.container_header}>
            {/* HEADER */}
            <View style={{flex: 1}}>
              <HeaderConversation
                chat_name={chat_name}
                icon_chat={chat_image?.url}
                // numOfMembers="58k"
                onPress={() => {
                  this.props.navigation.navigate('Conversation', {
                    screen: 'InfoChat', // El nombre del screen dentro del Stack
                    params: {
                      channel_id: channel_id,
                      chat_name: chat_name,
                      chat_description: chat_description,
                      chat_image: chat_image?.url,
                      chats_list: original_messages,
                      isAdmin: isAdmin,
                    },
                  });
                }}
                goBack={() => {
                  this.props.navigation.goBack();
                }}
                value={this.state.searchValue}
                onChangeText={this.onSearchValue}
                onShowBar={showBar => {
                  this.setState({isSearchOpen: showBar});

                  if (showBar === false) {
                    this.setState({page: 1});
                  }
                }}
              />
            </View>

            {/* BODY */}
            <View
              style={[
                styles.body_chat,
                isSearchOpen ? {flex: windowHeight < 600 ? 2.2 : 4} : {},
              ]}>
              <LinearGradient
                colors={['#1B5C221A', '#34A3538A']}
                locations={[0.1, 0.54]}
                style={styles.gradient}>
                <View style={styles.content}>
                  {/* Pinned Message */}
                  {pinnedMessage && (
                    <View
                      style={{
                        flex: wp('0.7%'),
                      }}>
                      <PinnedMessage
                        title={pinnedMessage.text}
                        subtitle={pinnedMessage.timestamp}
                        imageSource={pinnedMessage.imageUrl}
                        onPress={this.handleOpenPinned}
                      />
                    </View>
                  )}

                  {/* Messagges */}
                  <View
                    style={{
                      flex: windowHeight < 600 ? 12 : 18,
                    }}>
                    {render_messages.length > 0 && (
                      <ScrollView
                        ref={this.scrollViewRef}
                        onContentSizeChange={(width, height) => {
                          if (
                            !this.state.hasScrolled &&
                            !this.state.isFetching
                          ) {
                            this.scrollToBottom(); // Solo cuando abre el chat o no hay scroll previo
                            this.setState({hasScrolled: true});
                          }
                        }}
                        onScroll={({nativeEvent}) => {
                          const {contentOffset} = nativeEvent;

                          // Ejecutar solo cuando se llega al tope exacto
                          if (contentOffset.y <= 0 && !this.state.isFetching) {
                            this.setState({isFetching: true}, async () => {
                              await this.getMoreMessages();
                              this.setState({isFetching: false});
                            });
                          }
                        }}
                        scrollEventThrottle={16} // mejor frecuencia para scroll fluido
                        onLayout={() => {
                          // Al montar el componente, vamos al fondo
                          this.scrollToBottom();
                        }}>
                        {this.state.isFetching && (
                          <View
                            style={[
                              styles.messageContainer,
                              {
                                justifyContent: 'center',
                                alignItems: 'center',
                                backgroundColor: 'white',
                              },
                            ]}>
                            <ActivityIndicator />
                          </View>
                        )}

                        {render_messages.map(item => {
                          if (item && item.id) {
                            return (
                              <ChatMessage
                                key={item.id}
                                message={item}
                                onPressOption={() => {
                                  this.toggleModal(item.id);
                                }}
                                onSendReaction={this.handleSendReaction}
                                onDeleteReaction={this.handleDeleteReaction}
                                isMine={
                                  item.sender ===
                                    `${this.props.userStore.firstName} ${this.props.userStore.lastName}` ||
                                  item.sender ===
                                    `${this.props.userStore.firstName}` ||
                                  item.sender === this.props.userStore.email ||
                                  this.props.userStore.role === 'Admin' ||
                                  this.props.userStore.role === 'Superadmin'
                                }
                                canReact={
                                  this.props.userStore.role != 'Superadmin'
                                }
                              />
                            );
                          }
                        })}

                        {this.state.uploading && (
                          <View
                            style={[
                              styles.messageContainer,
                              {
                                justifyContent: 'center',
                                alignItems: 'center',
                                backgroundColor: 'white',
                              },
                            ]}>
                            <ActivityIndicator />
                          </View>
                        )}
                      </ScrollView>
                    )}
                  </View>

                  {/* BOX TEXT INPUT */}
                  <View
                    style={[
                      {
                        flex: 2.5,
                        backgroundColor: 'white',
                        alignItems: 'center',
                        // justifyContent: 'center',
                        zIndex: 15000,
                      },

                      !isAdmin && {
                        justifyContent: 'center',
                      },
                    ]}>
                    {isAdmin ? (
                      <InputMessage
                        setLoading={this.esperando}
                        onSendMessage={this.handleSendMessage}
                        onSendImage={this.previewSendImage}
                        onSendFile={this.previewSendFile}
                      />
                    ) : (
                      <>
                        <Text style={{color: '#A3ACB3', fontSize: wp('4%')}}>
                          No puedes enviar mensajes en este chat
                        </Text>
                      </>
                    )}
                  </View>
                </View>
              </LinearGradient>
            </View>
          </SafeAreaView>

          {/* Modal OPTIONS */}
          {this.state.optionsModalVisible && (
            <SmallModal
              visible={this.state.optionsModalVisible}
              onClose={this.toggleModal}
              onPinMessage={this.handlePinMessage}
              onEditMessage={this.showEditMessage}
              onDeleteMessage={this.handleDeleteMessage}
            />
          )}

          {/* ACTION SHEET PINNED */}
          <ActionSheet ref={this.actionSheetRef} gestureEnabled>
            <View style={[{paddingVertical: 20, alignItems: 'center'}]}>
              <ChatMessage
                hasBorder
                message={{...pinnedMessage, isOwnMessage: true}}
                onPressOption={this.abrirModalDeletePined}
                noReactions={true}
                isMine={
                  pinnedMessage &&
                  (pinnedMessage.sender ===
                    `${this.props.userStore.firstName} ${this.props.userStore.lastName}` ||
                    pinnedMessage.sender ===
                      `${this.props.userStore.firstName}` ||
                    pinnedMessage.sender === this.props.userStore.email ||
                    this.props.userStore.role === 'Admin' ||
                    this.props.userStore.role === 'Superadmin')
                }
              />
            </View>
          </ActionSheet>

          <SafeAreaView style={{backgroundColor: 'white'}} />
          <Loading active={loading} text={t('General.loading')} />
        </KeyboardAvoidingView>

        {/* Eliminar PINED */}
        {modalVisibleDeletePined && (
          <Modal
            animationType="slide"
            visible={modalVisibleDeletePined}
            transparent={true}
            onRequestClose={this.cerrarModalDeletePined}>
            <View style={styles.overlayDeletePined}>
              <View style={styles.modalViewDeletePined}>
                <Text style={styles.modalTextDeletePined}>
                  {t('General.sure_delete')}
                </Text>

                <TouchableOpacity
                  style={styles.buttonEliminarDeletePined}
                  onPress={this.handleEliminarDeletePined}>
                  <Text style={styles.textEliminarDeletePined}>
                    {t('General.delete')}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.buttonCancelarDeletePined}
                  onPress={this.cerrarModalDeletePined}>
                  <Text style={styles.textCancelarDeletePined}>
                    {t('General.cancel')}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>
        )}

        {/* PRE - IMG_TEXT */}
        {this.state.showPREModal && (
          <Modal
            animationType="slide"
            visible={this.state.showPREModal}
            transparent={false}
            onRequestClose={() => {
              this.setState({
                showPREModal: false,
                allObjToSend: undefined,
                previewImage: undefined,
                preTextImageOrFile: undefined,
              });
            }}>
            <KeyboardAvoidingView
              style={{flex: 1}}
              behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
              <ScrollView
                contentContainerStyle={{
                  flexGrow: 1,
                  justifyContent: 'flex-start',
                  padding: 20,
                }}
                keyboardShouldPersistTaps="handled">
                {/* PRE - Imagen */}
                <View style={{alignItems: 'center', marginBottom: 20}}>
                  {isImage && previewImage && (
                    <Image
                      source={{uri: previewImage}}
                      style={{
                        width: '100%',
                        height: 200,
                        resizeMode: 'contain',
                        borderRadius: 10,
                        backgroundColor: '#eee',
                      }}
                    />
                  )}

                  {/* Video */}
                  {isVideo && previewImage && (
                    <VideoPlayer videoUrl={previewImage} />
                  )}

                  {/* Audio */}
                  {isAudio && previewImage && (
                    <ChatAudioPlayer audioUrl={previewImage} />
                  )}
                </View>

                {/* PRE - TextInput */}
                <TextInput
                  style={{
                    height: 150,
                    borderColor: '#ccc',
                    borderWidth: 1,
                    borderRadius: 10,
                    padding: 10,
                    color: '#000',
                    textAlignVertical: 'top',
                    backgroundColor: '#f9f9f9',
                  }}
                  placeholder={t('Form.type_a_message')}
                  placeholderTextColor="gray"
                  multiline
                  value={this.state.preTextImageOrFile}
                  onChangeText={value => {
                    this.setState({preTextImageOrFile: value});
                  }}
                />

                {/* PRE - Botón */}
                <View style={{marginTop: 20}}>
                  <MaxxButton title="Enviar" onPress={this.handleSendImage} />

                  <MaxxButton
                    style={[{marginTop: 15}]}
                    mode="outlined"
                    title={t('General.cancel')}
                    onPress={() => {
                      this.setState(
                        {
                          showPREModal: false,
                          allObjToSend: undefined,
                          previewImage: undefined,
                          preTextImageOrFile: undefined,
                        },
                        () => {
                          this.setState({showPREModal: false});
                        },
                      );
                    }}
                  />
                </View>
              </ScrollView>
            </KeyboardAvoidingView>
          </Modal>
        )}

        {/* EDITAR */}
        {this.state.showEditModal && (
          <Modal
            animationType="slide"
            visible={this.state.showEditModal}
            transparent={false}
            onRequestClose={() => {
              this.setState({
                showEditModal: false,
                msjToEdit: undefined,
                preTextToEdit: undefined,
              });
            }}>
            <KeyboardAvoidingView
              style={{flex: 1}}
              behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
              <ScrollView
                contentContainerStyle={{
                  flexGrow: 1,
                  justifyContent: 'flex-start',
                  padding: 20,
                }}
                keyboardShouldPersistTaps="handled">
                {/* Imagen */}
                {this.state.msjToEdit?.imageUrl && (
                  <View style={{alignItems: 'center', marginBottom: 20}}>
                    <Image
                      source={{uri: this.state.msjToEdit.imageUrl}}
                      style={{
                        width: '100%',
                        height: 200,
                        resizeMode: 'contain',
                        borderRadius: 10,
                        backgroundColor: '#eee',
                      }}
                    />
                  </View>
                )}

                {/* TextInput */}
                <TextInput
                  style={{
                    height: 150,
                    borderColor: '#ccc',
                    borderWidth: 1,
                    borderRadius: 10,
                    padding: 10,
                    color: '#000',
                    textAlignVertical: 'top',
                    backgroundColor: '#f9f9f9',
                  }}
                  placeholder={t('Form.type_a_message')}
                  placeholderTextColor="gray"
                  value={this.state.preTextToEdit}
                  multiline
                  onChangeText={value => this.setState({preTextToEdit: value})}
                />

                {/* Botón */}
                <View style={{marginTop: 20}}>
                  <MaxxButton title="Enviar" onPress={this.sendEditMessage} />

                  <MaxxButton
                    style={[{marginTop: 15}]}
                    mode="outlined"
                    title={t('General.cancel')}
                    onPress={() => {
                      this.setState({showEditModal: false});
                    }}
                  />
                </View>
              </ScrollView>
            </KeyboardAvoidingView>
          </Modal>
        )}
      </>
    );
  }
}

export default inject('userStore')(observer(ConversationScreen));

const styles = StyleSheet.create({
  buttonCancelarDeletePined: {
    backgroundColor: 'gray',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 10,
  },
  textCancelarDeletePined: {
    color: 'white',
    fontWeight: 'bold',
  },
  containerDeletePined: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  overlayDeletePined: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalViewDeletePined: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    alignItems: 'center',
    elevation: 5,
  },
  modalTextDeletePined: {
    marginBottom: 15,
    fontSize: 16,
    textAlign: 'center',
  },
  buttonEliminarDeletePined: {
    backgroundColor: 'red',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  textEliminarDeletePined: {
    color: 'white',
    fontWeight: 'bold',
  },
  inputPreview: {
    flex: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 16,
    backgroundColor: '#f0f0f0',
    borderRadius: 20,
    marginHorizontal: 5,
    minHeight: 50,
  },
  imagePreview: {
    width: wp('90%'),
    height: wp('90%'),
    borderRadius: 8,
    marginVertical: 20,
  },
  messageContainer: {
    width: '80%',
    paddingVertical: 10,
    paddingHorizontal: 10,
    marginVertical: 5,
    borderRadius: 10,
    borderRadius: 10,
    alignSelf: 'center',
  },
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  container_header: {
    flex: 1,
    backgroundColor: '#F8F8F8',
  },
  body_chat: {
    flex: windowHeight < 600 ? 7 : 8,
  },
  gradient: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
});
