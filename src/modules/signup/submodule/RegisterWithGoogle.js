import React from 'react';
import {View, StyleSheet, Image, TouchableOpacity, Text} from 'react-native';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import {texts} from '../../../themes/styles';

// CONSTANTES
const GOOGLE_IMAGE = require('../../../assets/icons/google.png');

export default function RegisterWithGoogle({
  setLoading = () => {},
  style = {},
  text = 'Regístrate con Google',
}) {
  const signIn = () => {
    console.log('GOOGLE REGISTER');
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
