import React, {useContext} from 'react';
import HomeScreen from '../../modules/home/HomeScreen';
import {createDrawerNavigator} from '@react-navigation/drawer';
import {createStackNavigator} from '@react-navigation/stack';
import DrawerMenu from '../drawer/DrawerMenu';
import PerfilScreen from '../../modules/perfil/PerfilScreen';
import HeaderUnLogged from '../headers/HeaderUnLogged';
import AppContext from '../../context/AppContext';
import ConversationScreen from '../../modules/chat/ConversationScreen';
import InfoChatScreen from '../../modules/chat/InfoChatScreen';
import WebViewScreen from '../../modules/webview/WebViewScreen';

const Drawer = createDrawerNavigator();
const Stack = createStackNavigator();

// Stack Navigator para Home
const HomeStack = () => (
  <Stack.Navigator initialRouteName="HomeChats">
    <Stack.Screen
      name="HomeChats"
      component={HomeScreen}
      options={{headerShown: false}}
    />
  </Stack.Navigator>
);

// Stack Navigator para Perfil
const PerfilStack = () => {
  const {t} = useContext(AppContext);
  return (
    <Stack.Navigator initialRouteName="PerfilScreen">
      <Stack.Screen
        name="PerfilScreen"
        component={PerfilScreen}
        options={({navigation}) =>
          HeaderUnLogged({
            navigation,
            text: t('General.go_back'),
          })
        }
      />
    </Stack.Navigator>
  );
};

// Stack Navigator para Conversation
const ConversationStack = () => {
  const {t} = useContext(AppContext);
  return (
    <Stack.Navigator initialRouteName="ConversationChat">
      <Stack.Screen
        name="ConversationChat"
        component={ConversationScreen}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name="InfoChat"
        component={InfoChatScreen}
        options={({navigation}) =>
          HeaderUnLogged({
            navigation,
            text: t('General.go_back'),
            backgroundColor: '#F8F8F8',
          })
        }
      />
    </Stack.Navigator>
  );
};

// Stack Navigator para WebView
const WebViewStackConst = () => {
  const {t} = useContext(AppContext);
  return (
    <Stack.Navigator initialRouteName="Browser">
      <Stack.Screen
        name="Browser"
        component={WebViewScreen}
        options={({navigation}) =>
          HeaderUnLogged({
            navigation,
            text: 'Maxx:Trading',
          })
        }
      />
    </Stack.Navigator>
  );
};

export default function LoggedStack() {
  const {t} = useContext(AppContext);

  return (
    <Drawer.Navigator
      initialRouteName="Home"
      drawerContent={props => <DrawerMenu {...props} />}
      screenOptions={{headerShown: false}}>
      <Drawer.Screen name="Home" component={HomeStack} />
      <Drawer.Screen name="Perfil" component={PerfilStack} />
      <Drawer.Screen name="Conversation" component={ConversationStack} />
      <Drawer.Screen name="WebViewStack" component={WebViewStackConst} />
    </Drawer.Navigator>
  );
}
