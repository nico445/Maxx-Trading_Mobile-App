import {
  Text,
  StyleSheet,
  View,
  Image,
  SafeAreaView,
  TouchableOpacity,
  Platform,
  ScrollView,
} from 'react-native';
import React, {Component} from 'react';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import MaxxButton from '../../components/button/maxx_button';
import FormInput from '../../components/input/form_input';
import RegisterWithGoogle from './submodule/RegisterWithGoogle';
import Checkbox from '../../components/checkbox/checkbox';
import {base, colors, texts} from '../../themes/styles';
import AppContext from '../../context/AppContext';

/// CONSTANTES
const EMAIL_ICON = require('../../assets/icons/email.png');
const EYE_ICON = require('../../assets/icons/eye.png');
const EYE_OFF_ICON = require('../../assets/icons/eye_off.png');

export default class RegisterScreen extends Component {
  static contextType = AppContext;
  constructor(props) {
    super(props);
    this.state = {
      isPasswordVisible: false,
      isValidEmail: false,
      isCheckBoxAcepted: false,
    };
  }

  // // Validación de contraseña
  // else if (!RegexValidator.validarPassword(password)) {
  //   errors.password =
  //     'La contraseña no es válida. Asegúrate de cumplir los criterios.';
  //   console.log(
  //     'La contraseña no es válida. Asegúrate de cumplir los criterios.',
  //   );
  // }

  render() {
    const {t} = this.context;
    const {isPasswordVisible, isCheckBoxAcepted} = this.state;
    return (
      <SafeAreaView style={[base.screen]}>
        <ScrollView
          automaticallyAdjustContentInsets
          automaticallyAdjustKeyboardInsets>
          <Text
            style={[
              texts.title,
              Platform.OS === 'ios'
                ? {marginTop: hp('4%')}
                : {marginTop: hp('1%')},
            ]}>
            {t('RegisterScreen.title')}
          </Text>
          <Text style={[texts.subtitle, {marginTop: hp('2%')}]}>
            {t('RegisterScreen.subtitle')}
          </Text>

          {/* FORM */}
          <View style={[{marginTop: hp('6%')}]}>
            <FormInput
              hint={t('Form.name')}
              placeholder={t('Form.type_your_name_here')}
            />

            <FormInput
              style={{marginTop: wp('4%')}}
              inputMode="email"
              hint={t('Form.email')}
              placeholder="miemail@gmail.com"
            />

            <FormInput
              style={{marginTop: wp('4%')}}
              secureTextEntry={!isPasswordVisible}
              hint={t('Form.password')}
              placeholder={isPasswordVisible ? 'secure password' : '********'}
              icon={
                <View style={[styles.icon_container]}>
                  <TouchableOpacity
                    onPress={() =>
                      this.setState({isPasswordVisible: !isPasswordVisible})
                    }>
                    <Image
                      style={{width: wp('6%'), height: wp('6%')}}
                      source={isPasswordVisible ? EYE_ICON : EYE_OFF_ICON}
                      tintColor={colors.primary}
                    />
                  </TouchableOpacity>
                </View>
              }
            />

            <View style={{flexDirection: 'row', marginTop: wp('7%')}}>
              <Checkbox
                value={isCheckBoxAcepted}
                onValueChange={() =>
                  this.setState({isCheckBoxAcepted: !isCheckBoxAcepted})
                }
              />
              <Text
                numberOfLines={2}
                style={[
                  texts.subtitle,
                  {
                    justifyContent: 'center',
                    alignContent: 'center',
                    paddingHorizontal: 10,
                    width: '90%',
                  },
                ]}>
                {t('RegisterScreen.accept_terms_and_conditions')}
              </Text>
            </View>
          </View>

          {/* MAXXBUTTON */}
          <MaxxButton
            style={{marginTop: hp('5%')}}
            title={t('General.sign_up')}
            onPress={() => console.log('REGISTER!!!!')}
          />

          {/* INICIO DE SESSION CON GOOGLE */}
          <RegisterWithGoogle
            text={t('Google.sign_up')}
            style={{marginTop: wp('10%'), marginBottom: wp('10%')}}
          />
        </ScrollView>
      </SafeAreaView>
    );
  }
}

const styles = StyleSheet.create({
  icon_container: {flex: 1, justifyContent: 'center', alignItems: 'center'},
});
