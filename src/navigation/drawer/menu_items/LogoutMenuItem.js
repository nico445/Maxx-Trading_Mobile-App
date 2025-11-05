import {StyleSheet, Text, View, TouchableOpacity, Image} from 'react-native';
import React from 'react';
import {widthPercentageToDP as wp} from 'react-native-responsive-screen';

/// CONSTANTES
const LOGOUT_ICON = require('../../../assets/icons/logout.png');
const ICON_SIZE = wp('6%');

export default function LogoutMenuItem({
  onPress = () => {},
  text = 'Cerrar sesión',
}) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.container}>
      <View style={[{flex: 1, justifyContent: 'center', alignItems: 'center'}]}>
        <Image
          style={{
            width: ICON_SIZE,
            height: ICON_SIZE,
          }}
          source={LOGOUT_ICON}
        />
      </View>
      <View style={[{flex: 5, paddingLeft: wp('2%')}]}>
        <Text style={styles.text}>{text}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingVertical: wp('5%'),
    paddingHorizontal: wp('4%'),
  },
  text: {
    color: '#868686',
    fontWeight: '600',
    fontSize: wp('4.7%'),
  },
});
