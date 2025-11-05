// Style
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';

export const colors = {
  background: '#FFF',
  primary: '#19541F',
  secondary: '#7C987F',
  notification: '#19541F',
  border: '#E3E3E3',
  black_1: '#2C2C2C',
};
export const base = {
  screen: {
    marginHorizontal: wp('4%'),
    flex: 1,
  },
};
export const texts = {
  title: {
    color: colors.primary,
    fontSize: wp('9%'),
    fontFamily: 'PlusJakartaSans-Bold',
  },
  subtitle: {
    color: colors.black_1,
    fontSize: wp('4.5%'),
    fontFamily: 'PlusJakartaSans-SemiBold',
  },
};
export const border = {
  test: {
    borderColor: 'black',
    borderWidth: 1,
  },
};
