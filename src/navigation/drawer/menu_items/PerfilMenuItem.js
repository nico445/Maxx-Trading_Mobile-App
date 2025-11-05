import React from 'react';
import {View, Text, Image, StyleSheet} from 'react-native';
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from 'react-native-responsive-screen';
import {colors, texts} from '../../../themes/styles';

/// CONSTANTES
const SIZE_IMG = wp('12%');

export default function PerfilMenuItem({
  firstName = '',
  lastName = '',
  email = '',
}) {
  let imageName = ':)';
  if (typeof firstName === 'string' && typeof lastName === 'string') {
    imageName = `${firstName[0] ? firstName[0].toUpperCase() : ':'}${
      lastName[0] ? lastName[0].toUpperCase() : ')'
    }`;
  }

  return (
    <View style={[styles.container]}>
      <View style={[{flex: 1, justifyContent: 'center', alignItems: 'center'}]}>
        <View style={[styles.image, {backgroundColor: colors.primary}]}>
          <Text style={[texts.subtitle, {color: 'white'}]}>{imageName}</Text>
        </View>
      </View>
      <View
        style={[
          {flex: 3, justifyContent: 'space-evenly', paddingLeft: wp('2%')},
        ]}>
        <Text style={styles.text}>{`${firstName || 'Hola!'} ${
          lastName || ''
        }`}</Text>
        <Text style={styles.text}>{email}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#EDE9E6',
    paddingVertical: wp('4%'),
    paddingHorizontal: wp('4%'),
    marginTop: wp('5%'),
  },
  image: {
    width: SIZE_IMG,
    height: SIZE_IMG,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: SIZE_IMG / 2,
  },
  text: {color: '#011627', fontFamily: 'PlusJakartaSans-Regular'},
});
