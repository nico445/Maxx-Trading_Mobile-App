import React, {useContext, useRef, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Linking,
  Image,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import {LinkPreview} from '@flyerhq/react-native-link-preview';
import {
  widthPercentageToDP,
  widthPercentageToDP as wp,
} from 'react-native-responsive-screen';
import {colors} from '../../themes/styles';
import RenderHtml from 'react-native-render-html';
import {Audio} from 'expo-av';
import {useVideoPlayer, VideoView} from 'expo-video';
import ChatAudioPlayer from '../chat_audio_player/chat_audio_player';
import ActionSheet, {ActionSheetRef} from 'react-native-actions-sheet';
import AppContext from '../../context/AppContext';

const EYE_ICON = require('../../assets/icons/eye.png');
const OPTIONS_ICON = require('../../assets/icons/more_options.png');
const ADD_REACTION_ICON = require('../../assets/icons/add_reaction.png');

interface Reaction {
  id: number;
  emoji: string;
  count: number;
}

interface ChatMessageProps {
  onPressOption: () => void;
  onSendReaction: (reaction?: any) => void;
  onDeleteReaction: (reaction?: any) => void;
  hasBorder: boolean;
  noReactions: boolean;
  isMine: boolean;
  canReact: boolean;
  message: {
    id: string;
    text?: string;
    imageUrl?: string;
    fileUrl?: string;
    fileName?: string;
    links?: string[];
    sender: string;
    viewers: string;
    timestamp: string;
    isOwnMessage: boolean;
    reactions?: Reaction[];
    your_reaction?: {
      id: number;
      email: string;
      reaction: string;
      reactedAt: string;
    };
  };
}

const ChatMessage: React.FC<ChatMessageProps> = ({
  message,
  onPressOption,
  onSendReaction,
  onDeleteReaction,
  hasBorder = false,
  noReactions = false,
  canReact = true,
  isMine = false,
}) => {
  const [loading, setLoading] = useState(true);
  const actionSheetRef = useRef<ActionSheetRef>(null);

  const {t} = useContext(AppContext);

  const emojiOptions = [
    '😀',
    '😂',
    '😍',
    '😎',
    '😭',
    '😡',
    '👍',
    '👎',
    '❤️',
    '🔥',
    '💯',
    '🎉',
    '👏',
    '😅',
    '😮',
    '🙌',
    '🤔',
    '😴',
    '🤯',
    '😬',
    '😇',
    '😈',
    '💩',
    '👀',
    '😢',
    '🥳',
    '😤',
    '😳',
    '😐',
    '😆',
    '🫡',
    '🫣',
    '🫠',
    '🫶',
    '🤌',
    '🤝',
    '🤷‍♂️',
    '🤷‍♀️',
  ];

  const obtenerExtension = (url: string): string | undefined => {
    const partes = url.split('.');
    if (partes.length > 1) {
      const posibleExtension = partes.pop()?.split('?')[0];
      return posibleExtension?.toLowerCase();
    }
    return undefined;
  };

  const extension = obtenerExtension(message.imageUrl || '') || '';
  const isImage = ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(extension);
  const isVideo = ['mp4', 'mov', 'webm'].includes(extension);
  const isAudio = ['mp3', 'wav', 'ogg', 'aac'].includes(extension);

  const videoPlayer = useVideoPlayer(message.imageUrl || '', player => {
    player.loop = true;
  });

  const handleAddReaction = () => {
    actionSheetRef.current?.show();
  };

  const handleEmojiSelect = (emoji: string) => {
    actionSheetRef.current?.hide();
    console.log('Emoji seleccionado:', emoji);
    // Aquí puedes emitir evento o llamar prop para actualizar reacciones
    onSendReaction({message_id: message.id, emoji});
  };

  const handleRemoveReaction = () => {
    console.log('Reacción eliminada:', message.your_reaction?.reaction);
    actionSheetRef.current?.hide();
    // Aquí puedes emitir un callback al padre para eliminar la reacción
    onDeleteReaction({
      message_id: message.id,
      emoji: message.your_reaction?.reaction,
    });
  };

  return (
    <View style={[styles.messageContainer]}>
      <View
        style={[
          hasBorder && {
            borderColor: colors.border,
            borderWidth: 1,
          },
          styles.messageContainer,
          message.isOwnMessage ? styles.ownMessage : styles.receivedMessage,
          {width: '100%'},
        ]}>
        {/* Nombre */}
        <View style={{flexDirection: 'row', width: '100%'}}>
          {message.sender && (
            <Text numberOfLines={1} style={[{flex: 1}, styles.senderName]}>
              {message.sender}
            </Text>
          )}
          {message.isOwnMessage && isMine && (
            <View style={{flex: 1, alignItems: 'flex-end'}}>
              <TouchableOpacity onPress={onPressOption}>
                <Image
                  source={OPTIONS_ICON}
                  style={{width: wp('6%'), height: wp('6%')}}
                />
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Texto HTML */}
        {message.text && message.text !== 'undefined' && (
          <RenderHtml
            contentWidth={widthPercentageToDP('100%')}
            source={{html: message.text}}
          />
        )}

        {/* Imagen */}
        {isImage && message.imageUrl && (
          <>
            {loading && (
              <ActivityIndicator
                size="large"
                color="#34A853"
                style={styles.loader}
              />
            )}
            <FastImage
              source={{
                uri: message.imageUrl,
                priority: FastImage.priority.high,
              }}
              style={styles.image}
              resizeMode={FastImage.resizeMode.cover}
              onLoad={() => setLoading(false)}
              onError={() => setLoading(false)}
            />
          </>
        )}

        {/* Video */}
        {isVideo && message.imageUrl && (
          <View style={styles.videoContainer}>
            <VideoView
              player={videoPlayer}
              style={styles.video}
              allowsFullscreen
              allowsPictureInPicture
            />
          </View>
        )}

        {/* Audio */}
        {isAudio && message.imageUrl && (
          <ChatAudioPlayer audioUrl={message.imageUrl} />
        )}

        {/* Archivo adjunto */}
        {message.fileUrl && (
          <TouchableOpacity
            onPress={() => Linking.openURL(`${message.fileUrl}`)}
            style={styles.fileContainer}>
            <Text style={styles.fileText}>📎 {message.fileName}</Text>
          </TouchableOpacity>
        )}

        {/* Links */}
        {message?.links &&
          message?.links.length > 0 &&
          message?.links.map(link => (
            <TouchableOpacity key={link} onPress={() => Linking.openURL(link)}>
              <LinkPreview
                text={link}
                containerStyle={styles.linkPreviewContainer}
                renderText={text => (
                  <Text style={{color: '#3290ECCC'}} numberOfLines={1}>
                    {text}
                  </Text>
                )}
              />
            </TouchableOpacity>
          ))}

        {/* Timestamp */}
        <View
          style={[
            styles.constainer_timestamp,
            {flexDirection: 'row', marginTop: wp('2%')},
          ]}>
          {message.viewers && (
            <View
              style={{
                flexDirection: 'row',
                borderRightColor: colors.border,
                borderRightWidth: 1,
                marginRight: 5,
                paddingRight: 5,
                alignItems: 'center',
              }}>
              <Image
                source={EYE_ICON}
                tintColor={'#A1AAB3'}
                style={{width: wp('4%'), height: wp('4%'), marginRight: 5}}
              />
              <Text style={styles.timestamp}>{message.viewers}</Text>
            </View>
          )}
          {message.timestamp && (
            <Text style={styles.timestamp}>{message.timestamp}</Text>
          )}
        </View>
      </View>

      {/* Reacciones */}
      {noReactions === false && (
        <View style={{flexDirection: 'row'}}>
          <View style={{flex: 6, justifyContent: 'center'}}>
            {message.reactions && message.reactions.length > 0 && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.reactionsContainer}>
                {message.reactions.map((reaction, index) => {
                  const isYours =
                    message.your_reaction?.reaction === reaction.emoji;

                  return (
                    <View
                      key={index}
                      style={[
                        styles.reactionItem,
                        isYours && {backgroundColor: '#D1E8FF'},
                      ]}>
                      <Text style={styles.reactionEmoji}>{reaction.emoji}</Text>
                      <Text style={styles.reactionCount}>{reaction.count}</Text>
                    </View>
                  );
                })}
              </ScrollView>
            )}
          </View>

          {canReact && (
            <View
              style={{
                flex: 1,
                justifyContent: 'center',
                paddingHorizontal: 10,
              }}>
              <TouchableOpacity
                onPress={handleAddReaction}
                style={[styles.addReactionButton, {paddingVertical: 3}]}>
                <Image
                  style={{width: wp('5%'), height: wp('5%')}}
                  source={ADD_REACTION_ICON}
                  tintColor="#007AFF"
                />
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}

      {/* ActionSheet de reacciones */}
      <ActionSheet ref={actionSheetRef} containerStyle={{padding: 20}}>
        <View style={{marginBottom: 10}}>
          {message.your_reaction ? (
            <View style={{marginBottom: 15}}>
              <Text style={{fontWeight: 'bold', marginBottom: 8}}>
                {t('General.current_reaction')}
              </Text>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  backgroundColor: '#D1E8FF',
                  borderRadius: 10,
                  padding: 10,
                }}>
                <Text style={{fontSize: 24}}>
                  {message.your_reaction.reaction}
                </Text>
                <TouchableOpacity onPress={handleRemoveReaction}>
                  <Text style={{color: '#FF3B30', fontWeight: '600'}}>
                    {t('General.remove_reaction')}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <Text style={{fontWeight: 'bold', marginBottom: 10}}>
              {t('General.select_reaction')}
            </Text>
          )}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {emojiOptions.map((emoji, index) => (
            <TouchableOpacity
              key={index}
              onPress={() => handleEmojiSelect(emoji)}
              style={{
                padding: 10,
                borderRadius: 8,
                marginRight: 8,
                backgroundColor: '#f1f1f1',
              }}>
              <Text style={{fontSize: 24}}>{emoji}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </ActionSheet>
    </View>
  );
};

const styles = StyleSheet.create({
  loader: {},
  messageContainer: {
    width: '80%',
    paddingVertical: 10,
    paddingHorizontal: 10,
    marginVertical: 5,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    alignSelf: 'center',
  },
  ownMessage: {
    backgroundColor: '#fff',
    borderBottomLeftRadius: 10,
  },
  receivedMessage: {
    backgroundColor: '#fff',
    borderBottomRightRadius: 10,
  },
  senderName: {
    fontSize: wp('4.2%'),
    fontWeight: 'bold',
    color: colors.primary,
  },
  image: {
    alignSelf: 'center',
    width: wp('70%'),
    height: wp('60%'),
    borderRadius: 8,
    marginTop: wp('3%'),
  },
  videoContainer: {
    alignItems: 'center',
    marginTop: wp('3%'),
  },
  video: {
    width: wp('70%'),
    height: wp('50%'),
    borderRadius: 10,
    backgroundColor: 'black',
  },
  fileContainer: {
    marginTop: wp('3%'),
    padding: 5,
    backgroundColor: '#e0e0e0',
    borderRadius: 5,
  },
  fileText: {
    fontSize: 14,
    color: '#007AFF',
  },
  linkPreviewContainer: {
    marginTop: 5,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#f0f0f0',
  },
  constainer_timestamp: {
    alignSelf: 'flex-end',
  },
  timestamp: {
    fontSize: wp('3.5%'),
    color: '#A1AAB3',
  },
  reactionsContainer: {
    flexDirection: 'row',
    paddingVertical: 6,
    paddingHorizontal: 10,
    gap: 10,
  },
  reactionItem: {
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    backgroundColor: '#f1f1f1',
    borderRadius: 15,
    flexDirection: 'row',
  },
  reactionEmoji: {
    fontSize: wp('4.5%'),
    marginRight: 4,
  },
  reactionCount: {
    fontSize: wp('3.5%'),
    color: '#555',
  },
  addReactionButton: {
    backgroundColor: '#e0e0e0',
    borderRadius: 15,
    paddingHorizontal: 10,
    justifyContent: 'center',
  },
});

export default ChatMessage;
