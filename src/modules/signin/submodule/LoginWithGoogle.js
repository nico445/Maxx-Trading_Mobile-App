import {useTheme} from '@react-navigation/native';
import React, {useContext} from 'react';
import {
  View,
  StyleSheet,
  Image,
  TouchableOpacity,
  Text,
  Alert,
} from 'react-native';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import {texts} from '../../../themes/styles';
import GoogleSignInService from '../../../services/GoogleSignInService';

// CONSTANTES
const GOOGLE_IMAGE = require('../../../assets/icons/google.png');

export default function LoginWithGoogle({
  setLoading = () => {},
  style = {},
  text = 'Iniciar sesión con Google',
  onLoginGoogle = () => {},
}) {
  const signIn = async () => {
    try {
      console.log('GOOGLE LOGIN');

      const googleSignInService = new GoogleSignInService();
      console.log('Heere');

      const googleRes = await googleSignInService.getUserData();
      console.log('google_data: ', googleRes);

      console.log('google_id: ', googleRes?.data?.user?.id);

      onLoginGoogle(googleRes?.data?.user?.id);
    } catch (error) {
      console.error('HEEEEY: ', error);
    }
  };

  return (
    <TouchableOpacity style={[styles.button, style]} onPress={signIn}>
      <View style={styles.innerContainer}>
        <Image source={GOOGLE_IMAGE} style={styles.googleLogo} />
        <Text style={[texts.subtitle, {fontSize: wp('4%')}]}>{text}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: '#fff',
    padding: hp('1.5%'),
    borderRadius: 8,
    borderColor: '#ccc',
    borderWidth: 1,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  innerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  googleLogo: {
    width: 24,
    height: 24,
    marginRight: 8,
  },
});
