import {
  Text,
  TextInputProps,
  View,
  TextInput,
  Image,
  StyleSheet,
} from 'react-native';
import React from 'react';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import {texts} from '../../themes/styles';

/// CONSTANTES
const ERROR_ICON = require('../../assets/icons/error.png');

interface FormInputProps extends TextInputProps {
  customRef: any;
  hint: string;
  style: object;
  icon: React.ReactNode;
  error: string;
}

const FormInput: React.FC<FormInputProps> = ({
  customRef = null,
  hint = 'Form Input',
  placeholder = 'My placeholder',
  icon = undefined,
  style = {},
  error,
  ...textInputProps
}) => {
  return (
    <View style={[style]}>
      <Text style={[texts.subtitle, {fontSize: wp('4%')}]}>{hint}</Text>

      <View style={[styles.input_container]}>
        <TextInput
          ref={customRef}
          style={[texts.subtitle, styles.input_style]}
          placeholderTextColor="#B1B1B1"
          placeholder={placeholder}
          {...textInputProps}
        />
        {error ? (
          <View style={[styles.icon_container]}>
            <Image source={ERROR_ICON} tintColor="red" />
          </View>
        ) : (
          icon
        )}
      </View>

      {error && (
        <Text style={{color: '#AA0000'}}>
          {typeof error === 'string' ? error : 'Completa este campo.'}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  input_container: {
    flexDirection: 'row',
    marginTop: wp('4%'),
    borderWidth: 1,
    borderColor: '#E1E1E1',
    minHeight: wp('13%'),
    borderRadius: wp('13%') / 5,
    backgroundColor: '#F5F5F5',
  },
  input_style: {
    flex: 5,
    fontSize: wp('4%'),
    paddingHorizontal: wp('2%'),
  },
  icon_container: {flex: 1, justifyContent: 'center', alignItems: 'center'},
});

export default FormInput;
