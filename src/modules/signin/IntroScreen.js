import {
  Text,
  StyleSheet,
  Image,
  SafeAreaView,
} from 'react-native';
import React, {Component} from 'react';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import MaxxButton from '../../components/button/maxx_button';
import {base, colors, texts} from '../../themes/styles';
import AppContext from '../../context/AppContext';

/// CONSTANTES
const BG_IMAGE = require('../../assets/img/image_7.png');

export default class IntroScreen extends Component {
  static contextType = AppContext;

  render() {
    const {t} = this.context;
    return (
      <SafeAreaView style={[base.screen]}>
        <Image
          source={BG_IMAGE}
          style={styles.bg_image}
          resizeMode="stretch"
          tintColor={colors.primary}
        />
        <Text style={[texts.title, {marginTop: hp('15%')}]}>
          {t('IntroScreen.title')}
        </Text>
        <Text style={[texts.subtitle, {marginTop: hp('2%')}]}>
          {t('IntroScreen.subtitle')}
        </Text>
        <MaxxButton
          style={{marginTop: hp('35%')}}
          title={t('General.get_into')}
          onPress={() => this.props.navigation.navigate('Login')}
        />
        {/* <View style={{flexDirection: 'row', marginTop: wp('6%')}}>
          <Text style={[texts.subtitle, {fontSize: wp('4%')}]}>
            {t('IntroScreen.new_client')}
          </Text>
          <TouchableOpacity
            onPress={() => this.props.navigation.navigate('Register')}>
            <Text
              style={[
                texts.subtitle,
                {color: colors.primary, marginLeft: 7, fontSize: wp('4%')},
              ]}>
              {t('IntroScreen.create_account')}
            </Text>
          </TouchableOpacity>
        </View> */}
      </SafeAreaView>
    );
  }
}

const styles = StyleSheet.create({
  bg_image: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.27,
    paddingLeft: wp('12%'),
    marginTop: hp('5%'),
  },
});
