import {
  Text,
  StyleSheet,
  View,
  SafeAreaView,
  Dimensions,
  ScrollView,
  Image,
  Button,
  TouchableOpacity,
  Switch,
  TextInput,
  Alert,
} from 'react-native';
import React, {Component} from 'react';
import {inject, observer} from 'mobx-react';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import {border, colors, texts} from '../../themes/styles';
import FormInput from '../../components/input/form_input';
import AppContext from '../../context/AppContext';
import MaxxButton from '../../components/button/maxx_button';
import Loading from '../../components/loading/loading';

/// CONSTANTES
const FAKE_IMAGE = require('../../assets/img/fake.png');
const SIZE_IMG = wp('18%');
const windowHeight = Dimensions.get('window').height;

class PerfilScreen extends Component {
  static contextType = AppContext;
  constructor(props) {
    super(props);
    this.state = {
      loading: false,
      isEnabled: false,
    };

    // Bindeo
    this.toggleSwitch = this.toggleSwitch.bind(this);
    this.desactivate = this.desactivate.bind(this);
  }

  toggleSwitch() {
    this.setState({isEnabled: !this.state.isEnabled});
  }

  async desactivate() {
    const {t} = this.context;

    Alert.alert(
      t('General.title_desactivate_account'),
      t('General.txt_desactivate_account'),
      [
        {
          text: t('General.cancel'),
        },
        {
          text: t('General.accept'),
          onPress: async () => {
            try {
              this.setState({loading: true});
              await this.props.userStore.desactivateAccount();

              const {setIsSessionActive} = this.context;
              await this.props.userStore.logout();
              setIsSessionActive(false);
            } catch (error) {
              console.error('PerfilScreen:Desactivate:error:', error);
              Alert.alert('Upps!', t('General.general_error'));
            } finally {
              this.setState({loading: false});
            }
          },
        },
      ],
      {cancelable: false},
    );
  }

  render() {
    const {t} = this.context;

    const {isEnabled, loading} = this.state;
    const firstName = this.props.userStore.firstName;
    const lastName = this.props.userStore.lastName;
    const email = this.props.userStore.email;
    const status = this.props.userStore.status;

    let imageName = ':)';
    if (typeof firstName === 'string' && typeof lastName === 'string') {
      imageName = `${firstName[0] ? firstName[0].toUpperCase() : ':'}${
        lastName[0] ? lastName[0].toUpperCase() : ')'
      }`;
    }

    return (
      <SafeAreaView style={{flex: 1}}>
        <ScrollView style={[styles.container, {paddingHorizontal: wp('10%')}]}>
          {/* IMAGE and INFO */}
          <View
            style={[
              {alignItems: 'center'},
              windowHeight < 600
                ? {marginTop: hp('4%')}
                : {marginTop: hp('6%')},
            ]}>
            <View style={[styles.image, {backgroundColor: colors.primary}]}>
              <Text style={[texts.title, {color: 'white'}]}>{imageName}</Text>
            </View>
            <Text numberOfLines={2} style={[texts.subtitle, styles.title]}>
              {firstName && lastName ? `${firstName} ${lastName}` : ''}
            </Text>
          </View>

          {/* DATOS */}
          {email && (
            <View style={{marginTop: hp('5%')}}>
              <View
                style={{
                  borderBottomWidth: 1,
                  borderBottomColor: '#E1E1E1',
                  paddingBottom: hp('2%'),
                }}>
                <Text style={{marginBottom: hp('2%'), color: '#838383'}}>
                  {t('Form.email')}
                </Text>
                <TextInput
                  value={email}
                  style={[texts.subtitle, styles.input_style]}
                />
              </View>
            </View>
          )}

          {this.props.userStore.role != 'Superadmin' && status && (
            <View style={{marginTop: hp('3%')}}>
              <View
                style={{
                  borderBottomWidth: 1,
                  borderBottomColor: '#E1E1E1',
                  paddingBottom: hp('2%'),
                }}>
                <Text style={{marginBottom: hp('2%'), color: '#838383'}}>
                  {t('General.status')}
                </Text>
                <TextInput
                  value={status}
                  style={[texts.subtitle, styles.input_style]}
                />
              </View>
            </View>
          )}

          {/* NOTIFICATIONS */}
          {/* <View style={[styles.container_notifications, {marginTop: hp('3%')}]}>
            <View style={{flex: 1}}>
              <Text>{t('General.notifications')}</Text>
            </View>

            <View style={{flex: 1, alignItems: 'flex-end'}}>
              <Switch
                trackColor={{false: colors.border, true: colors.primary}}
                thumbColor="#FFF"
                ios_backgroundColor={colors.border}
                onValueChange={this.toggleSwitch}
                value={isEnabled}
                style={styles.switch}
              />
            </View>
          </View> */}

          {/*<MaxxButton
            style={{marginTop: hp('5%')}}
            title={t('General.desactivate_account')}
            onPress={this.desactivate}
          />*/}
        </ScrollView>
        <Loading active={loading} />
      </SafeAreaView>
    );
  }
}

export default inject('userStore')(observer(PerfilScreen));

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  image: {
    width: SIZE_IMG,
    height: SIZE_IMG,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: SIZE_IMG / 2,
  },
  subtitle: {
    marginTop: wp('1%'),
    fontSize: wp('3.7%'),
    color: '#707991',
  },
  switch: {
    transform: [
      {scaleX: windowHeight < 600 ? 0.9 : 0.7},
      {scaleY: windowHeight < 600 ? 0.9 : 0.7},
    ],
  },
  title: {textAlign: 'center', marginTop: wp('2%'), fontSize: wp('5%')},
  subtitle: {textAlign: 'center', marginTop: wp('2%')},
  container_notifications: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    alignItems: 'center',
    paddingHorizontal: wp('4%'),
  },
  input_style: {
    flex: 5,
    fontSize: wp('4%'),
    paddingHorizontal: wp('2%'),
  },
});
