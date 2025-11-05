import {DefaultTheme} from '@react-navigation/native';
import {colors} from './styles';

export const MaxxLightTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.background,
    primary: colors.primary,
    secondary: colors.secondary,
    text: colors.black_1,
    notification: colors.notification,
    border: colors.border,
    black_1: colors.black_1,
  },
};
