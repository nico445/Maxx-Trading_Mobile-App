import {
  Text,
  StyleSheet,
  View,
  SafeAreaView,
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
import {base, texts} from '../../themes/styles';
import AppContext from '../../context/AppContext';

export default class RecoverPasswordScreen extends Component {
  static contextType = AppContext;
  render() {
    const {t} = this.context;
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
            {t('RecoverPasswordScreen.title')}
          </Text>
          <Text style={[texts.subtitle, {marginTop: hp('4%')}]}>
            {t('RecoverPasswordScreen.subtitle')}
          </Text>

          {/* FORM */}
          <View style={[{marginTop: hp('12%')}]}>
            <FormInput
              inputMode="email"
              hint={t('Form.email')}
              placeholder={t('Form.type_your_email_here')}
            />
          </View>

          {/* MAXXBUTTON */}
          <MaxxButton
            style={{marginTop: hp('5%')}}
            title={t('General.continue')}
            onPress={() => this.props.navigation.navigate('OTPRecoverPassword')}
          />
        </ScrollView>
      </SafeAreaView>
    );
  }
}

const styles = StyleSheet.create({});
