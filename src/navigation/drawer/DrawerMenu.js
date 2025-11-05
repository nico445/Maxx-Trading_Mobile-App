import React, {useContext, useState} from 'react';
import {inject, observer} from 'mobx-react';
import {SafeAreaView, View, Image} from 'react-native';
import {widthPercentageToDP as wp} from 'react-native-responsive-screen';
import PerfilMenuItem from './menu_items/PerfilMenuItem';
import GeneralMenuItem from './menu_items/GeneralMenuItem';
import LogoutMenuItem from './menu_items/LogoutMenuItem';
import AppContext from '../../context/AppContext';
import StorageManager from '../../storage';
import Loading from '../../components/loading/loading';

/// CONSTANTES
const DANI_VILLAREAL =
  'https://images-wixmp-ed30a86b8c4ca887773594c2.wixmp.com/f/810c551e-5c20-4efc-82e6-1d7998926216/dg93sq9-8de8ddcb-537c-4188-a450-857cdffd81ea.jpg/v1/fill/w_1280,h_1346,q_75,strp/dany_villarreal___the_warning___5_by_mscampbell_dg93sq9-fullview.jpg?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1cm46YXBwOjdlMGQxODg5ODIyNjQzNzNhNWYwZDQxNWVhMGQyNmUwIiwiaXNzIjoidXJuOmFwcDo3ZTBkMTg4OTgyMjY0MzczYTVmMGQ0MTVlYTBkMjZlMCIsIm9iaiI6W1t7ImhlaWdodCI6Ijw9MTM0NiIsInBhdGgiOiJcL2ZcLzgxMGM1NTFlLTVjMjAtNGVmYy04MmU2LTFkNzk5ODkyNjIxNlwvZGc5M3NxOS04ZGU4ZGRjYi01MzdjLTQxODgtYTQ1MC04NTdjZGZmZDgxZWEuanBnIiwid2lkdGgiOiI8PTEyODAifV1dLCJhdWQiOlsidXJuOnNlcnZpY2U6aW1hZ2Uub3BlcmF0aW9ucyJdfQ.e2jIaDyxBw6_AKjQxBZrjzA2BrsaqCSoAl8euMhNF2Y';
const CHAT_ICON = require('../../assets/icons/message_circle.png');
const USER_ICON = require('../../assets/icons/user.png');

DrawerMenu = ({navigation, userStore}) => {
  const {t, setIsSessionActive} = useContext(AppContext);
  const [loading, setLoading] = useState(false);

  const doLogout = async () => {
    try {
      setLoading(true);
      console.log('CERRAR SESSION');

      await userStore.logout();
      setIsSessionActive(false);
    } catch (error) {
      console.error('LOGOUT:error: ', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{height: '100%'}}>
      <View style={{flex: 1}}>
        <SafeAreaView>
          {/* PERFIL ITEM */}
          <PerfilMenuItem
            firstName={userStore.firstName}
            lastName={userStore.lastName}
            email={userStore.email}
          />

          {/* CHATS */}
          <GeneralMenuItem
            icon={
              <Image
                style={{
                  width: wp('6%'),
                  height: wp('6%'),
                }}
                source={CHAT_ICON}
              />
            }
            text={t('General.chats')}
            onPress={navigation.toggleDrawer}
          />

          {/* PERFIL */}
          <GeneralMenuItem
            icon={
              <Image
                style={{
                  width: wp('6%'),
                  height: wp('6%'),
                }}
                source={USER_ICON}
              />
            }
            text={t('General.profile')}
            onPress={() => navigation.navigate('Perfil')}
          />
        </SafeAreaView>
      </View>
      <View style={{flex: 1, justifyContent: 'flex-end'}}>
        <SafeAreaView>
          {/* CERRAR SESSION */}
          <LogoutMenuItem text={t('General.sign_out')} onPress={doLogout} />
        </SafeAreaView>
      </View>

      <Loading active={loading} />
    </View>
  );
};

export default inject('userStore')(observer(DrawerMenu));
