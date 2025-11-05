import {Image, TouchableOpacity, Text} from 'react-native';
import React from 'react';
import {widthPercentageToDP as wp} from 'react-native-responsive-screen';

/// CONSTANTES
const ARROW_BACK = require('../../assets/icons/arrow_back.png');

export default HeaderUnLogged = ({
  navigation,
  text = 'Back',
  backgroundColor = '#FFF',
}) => ({
  headerTitle: '',
  headerLeft: () => (
    <TouchableOpacity
      onPress={() => navigation.goBack()}
      style={{
        marginHorizontal: wp('4%'),
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
      }}>
      <Image
        source={ARROW_BACK}
        style={{width: wp('2.5%'), height: wp('5%')}}
      />
      <Text
        style={{
          fontFamily: 'PlusJakartaSans-SemiBold',
          fontSize: wp('4.2%'),
          marginLeft: wp('5.5%'),
        }}>
        {text}
      </Text>
    </TouchableOpacity>
  ),
  headerStyle: {
    borderBottomWidth: 0,
    elevation: 0,
    backgroundColor: backgroundColor,
  },
  headerShadowVisible: false,
});
