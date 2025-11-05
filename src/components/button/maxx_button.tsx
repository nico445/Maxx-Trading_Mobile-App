import React, {FC, ReactNode} from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
  View,
} from 'react-native';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import {colors, texts} from '../../themes/styles';

const defaultHeight = wp('13%');
const defaultText = 'Press me!';

type MaxxButtonProps = {
  title?: string;
  onPress?: () => void;
  style?: ViewStyle;
  icon?: ReactNode;
  mode?: 'normal' | 'outlined'; // Nueva propiedad
};

const MaxxButton: FC<MaxxButtonProps> = ({
  title = defaultText,
  onPress = () => {},
  style = {height: defaultHeight},
  icon = <></>,
  mode = 'normal', // Valor predeterminado
}) => {
  const {height, width} = style;

  return (
    <TouchableOpacity
      style={[
        styles.button,
        {
          backgroundColor: mode === 'normal' ? colors.primary : 'transparent', // Fondo basado en el modo
          borderWidth: mode === 'outlined' ? 1 : 0, // Borde para outlined
          borderColor: mode === 'outlined' ? colors.primary : 'transparent', // Color del borde
        },
        {height, width},
        style,
      ]}
      onPress={onPress}>
      <View style={styles.text_container}>
        <Text
          style={[
            texts.subtitle,
            {
              color: mode === 'normal' ? 'white' : colors.primary, // Color del texto basado en el modo
              fontSize: wp('4%'),
            },
          ]}>
          {title}
        </Text>
        {icon}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: defaultHeight,
    borderRadius: defaultHeight / 5,
    overflow: 'hidden',
  },
  text_container: {
    flexDirection: 'row',
  },
});

export default MaxxButton;
