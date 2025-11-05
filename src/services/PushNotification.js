import messaging from '@react-native-firebase/messaging';
import notifee, {
  AndroidImportance,
  AuthorizationStatus,
} from '@notifee/react-native';
import {Platform} from 'react-native';
import StorageManager from '../storage';
import {ApiService} from './api_service';
import {colors} from '../themes/styles';
import { FIREBASE_DATABASE } from '@env';
class PushNotification {
  static async requestUserPermission() {
    const settings = await notifee.requestPermission();
    if (settings.authorizationStatus >= AuthorizationStatus.AUTHORIZED) {
      console.log('Notifee:Permission granted');
      await PushNotification.getFCMToken();
    } else {
      console.log('Notifee:User declined permissions');
    }
  }

  static async getFCMToken() {
    const storagedFCMToken = await StorageManager.get('fcmtoken');
    console.log(
      'PushNotification:getFCMToken:storagedFCMToken -> ',
      storagedFCMToken,
    );

    if (!storagedFCMToken) {
      try {
        await messaging().registerDeviceForRemoteMessages();
        const fcmtoken = await messaging().getToken();
        if (fcmtoken) {
          console.log('PushNotification:getFCMToken:NewToken -> ', fcmtoken);
          const result = await StorageManager.save('fcmtoken', fcmtoken);
          console.log('SaveSecureData:fcmtoken:', result);
        } else {
          console.warn(
            'PushNotification:getFCMToken:warn ',
            '[No se pudo generar un token usando messaging().getToken();]',
          );
        }
      } catch (error) {
        console.error('PushNotification:getFCMToken:error ', error);
      }
    }
  }

  static async onDisplayNotification(message) {
    try {
      const {notification} = message;

      // Create a channel (required for Android)
      const channelId = await notifee.createChannel({
        id: 'important',
        name: 'Important Notifications',
        importance: AndroidImportance.HIGH,
        // Usar el sonido por defecto del sistema
        sound: 'default',
      });

      // Display a notification
      await notifee.displayNotification({
        title: `${notification.title}`,
        subtitle: Platform.OS === 'android' ? 'Notificación' : '',
        body: `${notification.body}`,
        ios: {
          critical: true,
          sound: 'default', // Usa el sonido predeterminado de iOS
        },
        android: {
          channelId,
          smallIcon: 'ic_small_icon',

          // Set color of icon (Optional, defaults to white)
          color: colors.primary,
          largeIcon: require('../assets/logo/logo.png'),
          pressAction: {
            id: 'default',
          },
          sound: 'default',
        },
      });
    } catch (error) {
      console.warn('PushNotification:onDisplayNotification:warn: ', error);
    }
  }

  static async sendFirebaseToken(access_token) {
    console.log('FIREBASE URL: ', FIREBASE_DATABASE);
    if (!access_token) return;
    console.log('PushNotification:sendFirebaseToken:start');
    try {
      const fcmtoken = await StorageManager.get('fcmtoken');
      if (fcmtoken) {
        await ApiService.sendFCMToken(access_token, fcmtoken);
        console.log(
          'PushNotification:sendFirebaseToken: FCM_TOKEN - Enviado Correctamente!!!',
        );
      } else return;
    } catch (error) {
      console.error('PushNotifications:sendFirebaseToken:error: ', error);
    }
  }

  static async removeFirebaseToken(access_token) {
    if (!access_token) return;
    console.log('PushNotification:removeFirebaseToken:start');
    try {
      // const removeToken = await messaging().deleteToken();

      try {
        // const fcmtoken = await StorageManager.remove('fcmtoken');
        await ApiService.deleteFCMToken(access_token);
        console.log(
          'PushNotification:removeFirebaseToken: FCM_TOKEN - Eliminado Correctamente!!!',
        );
      } catch (error) {
        console.warn('No existe un valor para [fcmtoken]');
      }
    } catch (error) {
      console.error('PushNotifications:removeFirebaseToken:error: ', error);
    }
  }
}

export default PushNotification;
