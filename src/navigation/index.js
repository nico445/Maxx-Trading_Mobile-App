import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import LoggedStack from './stacks/LoggedStack';
import UnLoggedStack from './stacks/UnLoggedStack';
import {MaxxLightTheme} from '../themes/MaxxTheme';

export default function AppNavigator({hasSession = false}) {
  return (
    <NavigationContainer theme={MaxxLightTheme}>
      {!hasSession ? <UnLoggedStack /> : <LoggedStack />}
    </NavigationContainer>
  );
}
