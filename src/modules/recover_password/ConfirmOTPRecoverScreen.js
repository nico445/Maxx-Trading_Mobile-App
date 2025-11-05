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
import OTPInput from '../../components/input/OTPInput';
import {base, texts} from '../../themes/styles';
import AppContext from '../../context/AppContext';

export default class ConfirmOTPRecoverScreen extends Component {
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
            {t('ConfirmOTPRecoverScreen.title')}
          </Text>
          <Text style={[texts.subtitle, {marginTop: hp('4%')}]}>
            {t('ConfirmOTPRecoverScreen.subtitle')}
          </Text>

          {/* FORM */}
          <View style={[{marginTop: hp('7%'), paddingHorizontal: wp('8%')}]}>
            <OTPInput
              secureTextEntry={false}
              codeLength={4}
              codeInputFieldStyle={[texts.subtitle, styles.otp_input]}
            />
          </View>

          {/* BUTTONS */}
          <View style={styles.buttons_container}>
            <MaxxButton
              style={{width: '42%'}}
              title={t('General.continue')}
              onPress={() =>
                this.props.navigation.navigate('OTPRecoverPassword')
              }
            />
            <MaxxButton
              mode="outlined"
              style={{width: '42%'}}
              title={t('General.cancel')}
              onPress={() =>
                this.props.navigation.navigate('OTPRecoverPassword')
              }
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }
}

const styles = StyleSheet.create({
  otp_input: {
    backgroundColor: '#F5F5F5',
    borderColor: '#E3E3E3',
    width: wp('13%'),
    height: wp('13%'),
  },
  buttons_container: {
    marginTop: hp('9%'),
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
});
