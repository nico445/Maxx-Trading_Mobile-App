import {
  Text,
  StyleSheet,
  View,
  Image,
  SafeAreaView,
  TouchableOpacity,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import React, {Component} from 'react';
import {inject, observer} from 'mobx-react';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import ActionSheet from 'react-native-actions-sheet';
import MaxxButton from '../../components/button/maxx_button';
import FormInput from '../../components/input/form_input';
import LoginWithGoogle from './submodule/LoginWithGoogle';
import RegexValidator from '../../utils/regex';
import AppContext from '../../context/AppContext';
import Loading from '../../components/loading/loading';
import {base, colors, texts} from '../../themes/styles';
import StorageManager from '../../storage';
import {JwtService} from '../../services/jwt_service';

/// CONSTANTES
const EMAIL_ICON = require('../../assets/icons/email.png');
const EYE_ICON = require('../../assets/icons/eye.png');
const EYE_OFF_ICON = require('../../assets/icons/eye_off.png');
class LoginScreen extends Component {
  static contextType = AppContext;
  constructor(props) {
    super(props);
    this.state = {
      loading: false,
      email: undefined,
      password: undefined,
      errors: {},
      isPasswordVisible: false,
      isValidEmail: false,
    };

    // Referencias
    this.actionSheetBlockedRef = React.createRef();
    this.actionSheetNotExistRef = React.createRef();
    this.inputUserRef = React.createRef();
    this.inputPasswordRef = React.createRef();

    // Bindeo
    this.doLogin = this.doLogin.bind(this);
    this.nextStepByKeyboard = this.nextStepByKeyboard.bind(this);
    this.focusField = this.focusField.bind(this);
    this.validateForm = this.validateForm.bind(this);
    this.showMessageAlert = this.showMessageAlert.bind(this);
    this.openBlockedSheet = this.openBlockedSheet.bind(this);
    this.openNotExistSheet = this.openNotExistSheet.bind(this);
    this.doLoginGoogle = this.doLoginGoogle.bind(this);
  }

  focusField(campo) {
    if (campo === 'email' && this.inputUserRef.current) {
      this.inputUserRef.current.focus();
    } else if (campo === 'password' && this.inputPasswordRef.current) {
      this.inputPasswordRef.current.focus();
    }
  }

  validateForm() {
    const {email, password} = this.state;
    let localErrors = {};
    if (!email) localErrors.email = true;
    if (!password) localErrors.password = true;

    const firstErrorKey = Object.keys(localErrors)[0];
    if (firstErrorKey) {
      this.focusField(firstErrorKey);
    }

    this.setState({errors: localErrors});
    return Object.keys(localErrors).length === 0;
  }

  async doLogin() {
    try {
      if (this.validateForm()) {
        const {setIsSessionActive} = this.context;
        this.setState({loading: true});

        const {email, password} = this.state;
        let errors = {};

        // Validación de email
        if (!RegexValidator.validarEmail(email)) {
          errors.email = `El formato de email "${email}" no es válido.`;
        } else {
          // SE CONSUME LA API.
          const login = await this.props.userStore.login(email, password);

          if (login) {
            // Guardamos la sesion y vemos que tipo de user es... ?
            setIsSessionActive(true);
          } else {
            // Aqui hacer diferentes cosas con el 'message'
            this.openNotExistSheet();
          }

          // if (email === 'cliente@gmail.com' && password === '1perritoO@') {
          //   this.openBlockedSheet();
          // } else if (email === 'zamo@gmail.com' && password === '1perritoO@') {
          //   console.log('GOTO HOME');
          //   setIsSessionActive(true);
          //   await StorageManager.saveUserSession({name: 'zamo'});
          // } else {
          //   this.openNotExistSheet();
          // }
        }

        this.setState({errors});
      }
    } catch (error) {
      console.error('LoginScreen.js:doLogin:error', error);
      this.showMessageAlert(
        'Upps!',
        'Ocurrió un error, intentalo mas tarde.' + error,
      );
    } finally {
      this.setState({loading: false});
    }
  }

  async doLoginGoogle(idGoogle) {
    try {
      const {setIsSessionActive} = this.context;
      this.setState({loading: true});
      if (idGoogle) {
        // SE CONSUME LA API.
        const login = await this.props.userStore.loginGoogle(idGoogle);

        if (login) {
          // Guardamos la sesion y vemos que tipo de user es... ?
          setIsSessionActive(true);
        } else {
          // Aqui hacer diferentes cosas con el 'message'
          this.openNotExistSheet();
        }
      }
    } catch (error) {
      console.error('LoginScreen.js:doLoginGoogle:error', error);
      this.showMessageAlert(
        'Upps!',
        'Ocurrió un error, intentalo mas tarde.' + error,
      );
    } finally {
      this.setState({loading: false});
    }
  }

  nextStepByKeyboard() {
    if (this.inputPasswordRef && this.inputPasswordRef.current) {
      this.inputPasswordRef.current.focus();
    }
  }

  showMessageAlert(title, message) {
    const {t} = this.context;

    Alert.alert(
      title,
      message,
      [
        {
          text: t('General.accept'),
          onPress: () => console.log('Aceptar presionado'),
        },
      ],
      {cancelable: false},
    );
  }

  openBlockedSheet() {
    this.actionSheetBlockedRef.current?.setModalVisible(true);
  }

  openNotExistSheet() {
    this.actionSheetNotExistRef.current?.setModalVisible(true);
  }

  render() {
    const {t} = this.context;
    const {isPasswordVisible, errors, loading, email, password} = this.state;
    return (
      <>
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
              {t('LoginScreen.title')}
            </Text>
            <Text style={[texts.subtitle, {marginTop: hp('2%')}]}>
              {t('LoginScreen.subtitle')}
            </Text>

            {/* FORM */}
            <View style={[{marginTop: hp('6%')}]}>
              <FormInput
                customRef={this.inputUserRef}
                returnKeyType="next"
                autoCapitalize="none"
                keyboardType="email-address"
                hint={t('Form.email')}
                placeholder="miemail@gmail.com"
                icon={
                  <View style={[styles.icon_container]}>
                    <Image
                      style={{width: wp('6%'), height: wp('6%')}}
                      source={EMAIL_ICON}
                      tintColor={colors.primary}
                    />
                  </View>
                }
                value={email}
                onChangeText={value => this.setState({email: value})}
                error={errors.email ? t('Errors.complete_field') : false}
                onSubmitEditing={this.nextStepByKeyboard}
              />

              <FormInput
                customRef={this.inputPasswordRef}
                style={{marginTop: wp('4%')}}
                secureTextEntry={!isPasswordVisible}
                autoCapitalize="none"
                autoComplete="off"
                hint={t('Form.password')}
                placeholder={isPasswordVisible ? 'secure password' : '********'}
                icon={
                  <View style={[styles.icon_container]}>
                    <TouchableOpacity
                      onPress={() =>
                        this.setState({
                          isPasswordVisible: !isPasswordVisible,
                        })
                      }>
                      <Image
                        style={{width: wp('6%'), height: wp('6%')}}
                        source={isPasswordVisible ? EYE_ICON : EYE_OFF_ICON}
                        tintColor={colors.primary}
                      />
                    </TouchableOpacity>
                  </View>
                }
                value={password}
                onChangeText={value => this.setState({password: value})}
                error={errors.password ? t('Errors.complete_field') : false}
              />

              {/* <TouchableOpacity
                onPress={() =>
                  this.props.navigation.navigate('RecoverPassword')
                }>
                <Text style={[texts.subtitle, styles.olvido_pass_txt]}>
                  {t('LoginScreen.forgot_password')}
                </Text>
              </TouchableOpacity> */}
            </View>

            {/* MAXXBUTTON */}
            <MaxxButton
              style={{marginTop: hp('5%')}}
              title={t('General.sign_in')}
              onPress={this.doLogin}
            />

            {/* INICIO DE SESSION CON GOOGLE */}
            {/* <LoginWithGoogle
              style={{marginTop: wp('10%'), marginBottom: wp('10%')}}
              text={t('Google.sign_in')}
              onLoginGoogle={this.doLoginGoogle}
            /> */}
          </ScrollView>

          {/* ActionSheet para cuenta bloqueada */}
          <ActionSheet ref={this.actionSheetBlockedRef}>
            <View style={{padding: 20, alignItems: 'center'}}>
              <Text style={styles.title_danger}>
                {t('Errors.blocked_account.title')}
              </Text>
              <Text style={styles.text_danger}>
                {t('Errors.blocked_account.description')}
              </Text>

              <MaxxButton
                style={{marginTop: hp('5%'), paddingHorizontal: wp('5%')}}
                title={t('General.ok')}
                onPress={() =>
                  this.actionSheetBlockedRef.current?.setModalVisible(false)
                }
              />
            </View>
          </ActionSheet>

          {/* ActionSheet para cuenta no existe */}
          <ActionSheet ref={this.actionSheetNotExistRef}>
            <View style={{padding: 20, alignItems: 'center'}}>
              <Text style={styles.title_warn}>
                {t('Errors.not_exist_account.title')}
              </Text>
              <Text style={styles.text_warn}>
                {t('Errors.not_exist_account.description')}
              </Text>
              <MaxxButton
                style={{marginTop: hp('5%'), paddingHorizontal: wp('5%')}}
                title={t('General.ok')}
                onPress={() =>
                  this.actionSheetNotExistRef.current?.setModalVisible(false)
                }
              />
            </View>
          </ActionSheet>
        </SafeAreaView>
        <Loading active={loading} text={t('General.loading')} />
      </>
    );
  }
}

export default inject('userStore')(observer(LoginScreen));

const styles = StyleSheet.create({
  icon_container: {flex: 1, justifyContent: 'center', alignItems: 'center'},
  olvido_pass_txt: {
    marginTop: hp('2%'),
    color: colors.secondary,
    fontSize: wp('4%'),
    textAlign: 'right',
  },
  title_danger: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FF0000',
  },
  text_danger: {
    fontSize: 16,
    color: '#555',
    marginTop: 10,
    textAlign: 'center',
  },
  title_warn: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FF8C00',
  },
  text_warn: {
    fontSize: 16,
    color: '#555',
    marginTop: 10,
    textAlign: 'center',
  },
});
