import {types, flow} from 'mobx-state-tree';
import {ApiService} from '../services/api_service';
import {JwtService} from '../services/jwt_service';
import StorageManager from '../storage';
import PushNotification from '../services/PushNotification';

// Definir el modelo Channel
const Channel = types.model('Channel', {
  id: types.maybeNull(types.number),
  name: types.maybeNull(types.string),
  description: types.maybeNull(types.string),
  image: types.maybeNull(types.string),
  status: types.maybeNull(types.string),
  link: types.maybeNull(types.string),
});

// HERE - Definir el UserStore
export const UserStore = types
  .model('UserStore', {
    id: types.maybeNull(types.number),
    userId: types.maybeNull(types.number),

    firstName: types.maybeNull(types.string),
    lastName: types.maybeNull(types.string),
    status: types.maybeNull(types.string),

    email: types.maybe(types.string),

    channelsIds: types.array(types.number), // Ahora es un array de IDs
    channels: types.array(Channel), // Ahora es un array del modelo Channel

    role: types.maybeNull(types.string),

    access_token: types.maybeNull(types.string),

    hasLogin: false,
  })
  .actions(self => ({
    resetStore: flow(function* () {
      self.id = undefined;
      self.userId = undefined;

      self.firstName = undefined;
      self.lastName = undefined;
      self.status = undefined;

      self.email = undefined;

      self.channelsIds = undefined;
      self.channels = [];

      self.role = undefined;

      self.access_token = undefined;

      self.hasLogin = false;
    }),

    loginGoogle: flow(function* (idGoogle) {
      try {
        console.log('UserStore:loginGoogle:Start');
        const result = yield ApiService.loginGoogle(idGoogle);

        const {token} = result;
        if (token) {
          const decoded_token = JwtService.decodeJwt(token);
          console.log('UserStore:loginGoogle:token: ', token);
          console.log('UserStore:loginGoogle:decoded_token: ', decoded_token);

          // {"channels": [1], "email": 0, "iat": 1742671271, "id": 1, "role": "User", "userId": 1}
          self.id = decoded_token.id;
          self.userId = decoded_token.userId;

          console.log('HEREEE: ', decoded_token.email);
          console.log(
            'HEREEE: ',
            decoded_token.email != 0 ? decoded_token.email : undefined,
          );
          self.email =
            decoded_token.email != 0 ? decoded_token.email : undefined;
          console.log('HEREEE: ', self.email);

          self.channelsIds = Array.isArray(decoded_token.channels)
            ? decoded_token.channels
            : [];
          self.role = decoded_token.role;
          self.access_token = token;
          self.hasLogin = true;

          yield StorageManager.saveUserSession({
            ...decoded_token,
            channels: Array.isArray(decoded_token.channels)
              ? decoded_token.channels
              : [],
            access_token: token,
            idGoogle: idGoogle,
            email: decoded_token.email,
          });

          /// Buscamos la info extra del User
          try {
            const userData = yield ApiService.getUserData(
              decoded_token.id,
              self.access_token,
            );
            console.log('UserStore:loginGoogle:userData: ', userData);
            if (
              userData &&
              userData.firstName &&
              userData.lastName &&
              userData.status
            ) {
              self.firstName = userData.firstName;
              self.lastName = userData.lastName;
              self.status = userData.status;
            } else throw new Error('No existe info');
          } catch (error) {
            console.error(
              'No existe info extra para el user con ID: ',
              decoded_token.id,
            );
          }

          yield PushNotification.sendFirebaseToken(self.access_token);

          return true;
        } else {
          self.resetStore();
          return false;
        }
      } catch (error) {
        self.resetStore();
        console.error('UserStore:loginGoogle:error:', error);
        throw error;
      }
    }),

    login: flow(function* (email, password) {
      try {
        console.log('UserStore:login:Start');
        const result = yield ApiService.login(email, password);
        const {token} = result;
        if (token) {
          const decoded_token = JwtService.decodeJwt(token);
          console.log('UserStore:login:token: ', token);
          console.log('UserStore:login:decoded_token: ', decoded_token);

          // {"userId":1,"id":1,"email":"publisher_zamo@gmail.com","channels":[1],"role":"Publisher","iat":1742321806} ad
          self.id =
            decoded_token.role !== 'Superadmin' ? decoded_token.id : null;

          self.userId = decoded_token.userId;
          self.email = decoded_token.email;
          self.channelsIds = Array.isArray(decoded_token.channels)
            ? decoded_token.channels
            : [];
          self.role = decoded_token.role;
          self.access_token = token;
          self.hasLogin = true;

          yield StorageManager.saveUserSession({
            ...decoded_token,
            channels: Array.isArray(decoded_token.channels)
              ? decoded_token.channels
              : [],
            access_token: token,
            password: password,
          });

          /// Buscamos la info extra del User
          try {
            if (decoded_token.role == 'Superadmin') {
              self.firstName = 'Andrea';
              self.lastName = 'Mareghetti';
              self.status = true;
            } else {
              const userData = yield ApiService.getUserData(
                decoded_token.id,
                self.access_token,
              );
              console.log('UserStore:login:userData: ', userData);
              if (
                userData &&
                userData.firstName &&
                userData.lastName &&
                userData.status
              ) {
                self.firstName = userData.firstName;
                self.lastName = userData.lastName;
                self.status = userData.status;
              } else throw new Error('No existe info');
            }
          } catch (error) {
            console.error(
              'No existe info extra para el user con ID: ',
              decoded_token.id,
            );
          }

          yield PushNotification.sendFirebaseToken(self.access_token);

          return true;
        } else {
          self.resetStore();
          return false;
        }
      } catch (error) {
        self.resetStore();
        console.error('UserStore:login:error:', error);
        throw error;
      }
    }),

    logout: flow(function* () {
      try {
        console.log('UserStore:logout:Start');
        yield PushNotification.removeFirebaseToken(self.access_token);
        yield StorageManager.removeUserSession();
        self.resetStore();
        return true;
      } catch (error) {
        console.error('UserStore:login:error:', error);
        throw error;
      }
    }),

    initUser: flow(function* () {
      try {
        console.log('UserStore:initUser:Start');
        if (self.hasLogin === false) {
          const asyncData = yield StorageManager.getUserSession();
          const {sessionData} = asyncData;

          const {email, password, idGoogle} = sessionData;
          console.log('UserStore:initUser:sessionData', sessionData);

          if (email && password) {
            return yield self.login(email, password);
          } else if (idGoogle) {
            return yield self.loginGoogle(idGoogle);
          } else {
            throw new Error('No data to login');
          }
        } else return true;
      } catch (error) {
        console.error('UserStore:initUser:error:', error);
        throw error;
      }
    }),

    initChannelsUser: flow(function* () {
      try {
        console.log('UserStore:initChannelsUser:Start');
        if (self.channels.length > 0) {
          /// Ya existen en el store los canales.
          return self.channels;
        } else if (self.channelsIds.length == 0) {
          /// No existen y va a revisar en el AsyncStorage
          const asyncData = yield StorageManager.getUserSession();
          const {sessionData} = asyncData;

          if (sessionData.channels.length > 0) {
            const {channels} = sessionData;
            const channelsObj = yield Promise.all(
              channels.map(async channelId => {
                try {
                  const channelData = await ApiService.getChannelById(
                    channelId,
                    self.access_token,
                  );
                  return Channel.create({
                    id: channelData.id,
                    name: channelData.name,
                    description: channelData.description,
                    image: channelData.image?.url || '',
                    status: channelData.status,
                    link: channelData.link,
                  });
                } catch (error) {
                  console.log(
                    'No existen canales cargados y va a revisar en el AsyncStorage y si hay array de sessionData.channels',
                  );
                  console.error(
                    'UserStore:initChannelsUser:getChannelById:error',
                    error,
                  );
                }
              }),
            );

            self.channels = channelsObj;
            return self.channels;
          } else {
            return [];
          }
        } else if (self.channelsIds.length > 0) {
          /// Solo existen los Ids y va a cargarlos.
          let channelsObj = yield Promise.all(
            self.channelsIds.map(async channelId => {
              try {
                const channelData = await ApiService.getChannelById(
                  channelId,
                  self.access_token,
                );
                return Channel.create({
                  id: channelData.id,
                  name: channelData.name,
                  description: channelData.description,
                  image: channelData.image?.url || '',
                  status: channelData.status,
                  link: channelData.link,
                });
              } catch (error) {
                console.error(
                  `Solo existen los Ids y va a cargar el canal ${channelId}:`,
                  error,
                );
              }
            }),
          );
          channelsObj = channelsObj.filter(
            chann => chann != undefined && chann != null,
          );

          if (Array.isArray(channelsObj) && channelsObj.length > 0)
            self.channels = channelsObj;
          return self.channels;
        } else {
          return [];
        }
      } catch (error) {
        console.error('UserStore:initChannelsUser:error:', error);
        return [];
      }
    }),

    getAllChannels: flow(function* () {
      try {
        console.log('UserStore:getAllChannels:Start');

        return yield ApiService.getAllChannels(self.access_token);
      } catch (error) {
        console.error('UserStore:getAllChannels:error:', error);
        throw error;
      }
    }),

    getUsersByChannelId: flow(function* (id) {
      try {
        console.log('UserStore:getUsersByChannelId:Start');

        return yield ApiService.getUsersByChannelId(id, self.access_token);
      } catch (error) {
        console.error('UserStore:getUsersByChannelId:error:', error);
        throw error;
      }
    }),

    getMessagesByChatId: flow(function* (
      chatId,
      search = undefined,
      page = undefined,
    ) {
      try {
        console.log('UserStore:getMessagesByChatId:Start');

        return yield ApiService.getMessagesByChatId(
          chatId,
          self.access_token,
          search,
          page,
        );
      } catch (error) {
        console.error('UserStore:getMessagesByChatId:error:', error);
        throw error;
      }
    }),

    sendMessagesToChatIdByUserId: flow(function* (
      chatId,
      msj = undefined,
      mediaOBJ = undefined,
    ) {
      try {
        console.log('UserStore:sendMessagesToChatIdByUserId:Start');

        return yield ApiService.sendMessagesToChatIdByUserId(
          chatId,
          self.userId,
          self.access_token,
          msj,
          mediaOBJ,
        );
      } catch (error) {
        console.error('UserStore:sendMessagesToChatIdByUserId:error:', error);
        throw error;
      }
    }),

    setPinnedMessageByChatId: flow(function* (chatId, messageId) {
      try {
        console.log('UserStore:setPinnedMessageByChatId:Start');

        return yield ApiService.setPinnedMessageByChatId(
          chatId,
          messageId,
          self.access_token,
        );
      } catch (error) {
        console.error('UserStore:setPinnedMessageByChatId:error:', error);
        throw error;
      }
    }),

    getPinnedMessageByChatId: flow(function* (chatId) {
      try {
        console.log('UserStore:getPinnedMessageByChatId:Start');
        const pinned = yield ApiService.getPinnedMessageByChatId(
          chatId,
          self.access_token,
        );

        return pinned;
      } catch (error) {
        console.error('UserStore:getPinnedMessageByChatId:error:', error);
        throw error;
      }
    }),

    getChatByChannelId: flow(function* (channelId) {
      try {
        console.log('UserStore:getChatByChannelId:Start');
        const chatID = yield ApiService.getChatByChannelId(
          channelId,
          self.access_token,
        );

        console.log('***HERE: ', chatID);

        return chatID;
      } catch (error) {
        console.error('UserStore:getChatByChannelId:error:', error);
        throw error;
      }
    }),

    getAllAds: flow(function* () {
      try {
        console.log('UserStore:getAllAds:Start');
        const {ads} = yield ApiService.getAllAds(self.access_token);

        return ads;
      } catch (error) {
        console.error('UserStore:getAllAds:error:', error);
        return [];
      }
    }),

    updateMessageById: flow(function* (id, content, image) {
      try {
        console.log('UserStore:updateMessageById:Start');
        const {error, message} = yield ApiService.updateMessageById(
          self.access_token,
          id,
          content,
          image,
        );

        if (error) {
          throw new Error(`Error al actualizar el mensaje: [${message}]`);
        } else {
          return true;
        }
      } catch (error) {
        console.error('UserStore:updateMessageById:error:', error);
        throw error;
      }
    }),

    deleteMessageById: flow(function* (id) {
      try {
        console.log('UserStore:deleteMessageById:Start');
        const {error, message} = yield ApiService.deleteMessageById(
          self.access_token,
          id,
        );

        if (error) {
          throw new Error(`Error al eliminar el mensaje: [${message}]`);
        } else {
          return true;
        }
      } catch (error) {
        console.error('UserStore:deleteMessageById:error:', error);
        throw error;
      }
    }),

    desactivateAccount: flow(function* () {
      try {
        console.log('UserStore:desactivateAccount:Start');
        const {error, message} = yield ApiService.desactivateAccount(
          self.access_token,
        );

        if (error) {
          throw new Error(`Error al eliminar el mensaje: [${message}]`);
        } else {
          return true;
        }
      } catch (error) {
        console.error('UserStore:desactivateAccount:error:', error);
        throw error;
      }
    }),

    sendReaction: flow(function* ({chatId, messageId, reaction}) {
      try {
        console.log('UserStore:sendReaction:Start');
        const {error, message} = yield ApiService.sendReaction(
          self.access_token,
          {
            chatId,
            messageId,
            reaction,
          },
        );

        if (error) {
          throw new Error(`Error al enviar la reaccion: [${message}]`);
        } else {
          return true;
        }
      } catch (error) {
        console.error('UserStore:sendReaction:error:', error);
        throw error;
      }
    }),
    viewAdd: flow(function* (adId) {
      try {
        console.log('UserStore:viewAd:Start');
        const data = yield ApiService.viewAdd(adId, self.access_token);
        return data;
      } catch (error) {
        console.error('UserStore:viewAd:error:', error);
        throw error;
      }
    }),
    clickAdd: flow(function* (adId) {
      try {
        console.log('UserStore:viewAd:Start');
        const data = yield ApiService.clickAdd(adId, self.access_token);
        return data;
      } catch (error) {
        console.error('UserStore:viewAd:error:', error);
        throw error;
      }
    }),
  }));
