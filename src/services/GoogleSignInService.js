import {
  GoogleSignin,
  statusCodes,
} from '@react-native-google-signin/google-signin';


class GoogleSignInService {
  constructor() {
    GoogleSignin.configure({
      webClientId: `${process.env.GOOGLE_OAUTH}`,
    });
  }

  getUserData() {
    return new Promise(async (resolve, reject) => {
      try {
        console.log(`${process.env.GOOGLE_OAUTH}`);
        await GoogleSignin.hasPlayServices();
        console.log('Heere-1');

        const userInfo = await GoogleSignin.signIn();
        console.log('Heere-2', userInfo);

        GoogleSignin.signOut()
          .then(() => {
            resolve(userInfo);
          })
          .catch(error => {
            reject(
              'GoogleSignInService [Error closing conection: ' + error + ']',
            );
          });
      } catch (error) {
        if (error.code === statusCodes.SIGN_IN_CANCELLED) {
          reject('GoogleSignInService [Sign in cancelled]');
        } else if (error.code === statusCodes.IN_PROGRESS) {
          reject('GoogleSignInService [Sign in in progress]');
        } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
          reject('GoogleSignInService [Play services not available]');
        } else {
          reject('GoogleSignInService [' + error + ']');
        }
      }
    });
  }
}

export default GoogleSignInService;
