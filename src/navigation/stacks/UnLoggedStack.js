import React, {useContext} from 'react';
import {createStackNavigator} from '@react-navigation/stack';
import IntroScreen from '../../modules/signin/IntroScreen';
import LoginScreen from '../../modules/signin/LoginScreen';
import RecoverPasswordScreen from '../../modules/recover_password/RecoverPasswordScreen';
import RegisterScreen from '../../modules/signup/RegisterScreen';
import HeaderUnLogged from '../headers/HeaderUnLogged';
import ConfirmOTPRecoverScreen from '../../modules/recover_password/ConfirmOTPRecoverScreen';
import AppContext from '../../context/AppContext';

const Stack = createStackNavigator();
export default function UnLoggedStack() {
  const {t} = useContext(AppContext);

  return (
    <>
      <Stack.Navigator
        initialRouteName="Intro"
        screenOptions={({route, navigation}) =>
          HeaderUnLogged({navigation, text: t('General.go_back')})
        }>
        <Stack.Screen
          name="Intro"
          component={IntroScreen}
          options={{headerShown: false}}
        />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen
          name="RecoverPassword"
          component={RecoverPasswordScreen}
        />
        <Stack.Screen
          name="OTPRecoverPassword"
          component={ConfirmOTPRecoverScreen}
        />
      </Stack.Navigator>
    </>
  );
}
