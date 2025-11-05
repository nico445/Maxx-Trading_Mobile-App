import EncryptedStorage from 'react-native-encrypted-storage';
import * as Keychain from 'react-native-keychain';

export default class StorageManager {
  static saveUserSession(data) {
    return new Promise(async (resolve, reject) => {
      try {
        await EncryptedStorage.setItem('user_data', JSON.stringify(data));
        await EncryptedStorage.setItem('session_active', 'true');
        resolve(
          "Congrats! You've just stored 'user_data' and 'session_active' values!",
        );
      } catch (error) {
        console.error('StorageManager.js:saveUserSession:error', error);
        reject(error);
      }
    });
  }

  static getUserSession() {
    return new Promise(async (resolve, reject) => {
      try {
        const sessionData = await EncryptedStorage.getItem('user_data');
        if (sessionData) {
          // USER DATA
          let sessionObject = JSON.parse(sessionData);

          // SESSION ACTIVE
          const sessionActive = await EncryptedStorage.getItem(
            'session_active',
          );

          resolve({
            sessionActive: sessionActive ? true : false,
            sessionData: sessionObject,
          });
        } else
          resolve({
            sessionActive: false,
            sessionData: undefined,
          });
      } catch (error) {
        reject(error);
      }
    });
  }

  static removeUserSession() {
    return new Promise(async (resolve, reject) => {
      try {
        // USER DATA
        try {
          await EncryptedStorage.removeItem('user_data');
        } catch (error) {
          console.warn(
            'StorageManager.js:removeUserSession:warn: [No existe un valor para user_data]',
          );
        }

        // SESSION ACTIVE
        try {
          await EncryptedStorage.removeItem('session_active');
        } catch (error) {
          console.warn(
            'StorageManager.js:removeUserSession:warn: [No existe un valor para session_active]',
          );
        }

        // FCMTOKEN
        try {
          await EncryptedStorage.removeItem('fcmtoken');
        } catch (error) {
          console.warn(
            'StorageManager.js:removeUserSession:warn: [No existe un valor para fcmtoken]',
          );
        }

        resolve('StorageManager data removed successfully');
      } catch (error) {
        reject(error);
      }
    });
  }

  /// FUNCIONES UNIVERSALES
  static save(key, data) {
    return new Promise(async (resolve, reject) => {
      try {
        await EncryptedStorage.setItem(key, JSON.stringify(data));
        resolve(`Congrats! You've just stored '${key}' value!`);
      } catch (error) {
        console.error('StorageManager.js:save:error', error);
        reject(error);
      }
    });
  }

  static get(key) {
    return new Promise(async (resolve, reject) => {
      try {
        const item = await EncryptedStorage.getItem(key);
        if (item) resolve(JSON.parse(item));
        else resolve(undefined);
      } catch (error) {
        console.error('StorageManager.js:get:error', error);
        reject(error);
      }
    });
  }

  static remove(key) {
    return new Promise(async (resolve, reject) => {
      try {
        await EncryptedStorage.removeItem(key);
        resolve(`StorageManager removed ${key} successfully`);
      } catch (error) {
        reject(error);
      }
    });
  }
}
