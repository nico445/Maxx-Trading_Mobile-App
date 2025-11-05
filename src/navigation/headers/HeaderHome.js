import {StyleSheet, View, Image, TouchableOpacity} from 'react-native';
import React, {useContext} from 'react';
import {widthPercentageToDP as wp} from 'react-native-responsive-screen';
import {TextInput} from 'react-native-gesture-handler';
import AppContext from '../../context/AppContext';

/// CONSTANTES
const MENU_ICON = require('../../assets/icons/menu_icon.png');
const SEARCH_ICON = require('../../assets/icons/search.png');
const MENU_ICON_SIZE = wp('8.5%');
const SEARCH_ICON_SIZE = wp('8%');

export default function HeaderHome({
  navigation,
  value = undefined,
  onChangeText = () => {},
}) {
  const {t} = useContext(AppContext);

  return (
    <View style={[styles.container]}>
      <View style={[styles.container_menu_btn]}>
        <TouchableOpacity onPress={navigation.toggleDrawer}>
          <Image
            style={{width: MENU_ICON_SIZE, height: MENU_ICON_SIZE}}
            source={MENU_ICON}
          />
        </TouchableOpacity>
      </View>
      <View style={[styles.container_search]}>
        <View style={[{flexDirection: 'row', justifyContent: 'center'}]}>
          <View style={[{flex: 1, justifyContent: 'center'}]}>
            <Image
              style={{width: SEARCH_ICON_SIZE, height: SEARCH_ICON_SIZE}}
              source={SEARCH_ICON}
            />
          </View>
          <View style={[{flex: 7, justifyContent: 'center'}]}>
            <TextInput
              placeholder={t('General.search')}
              placeholderTextColor={'#707991'}
              style={[styles.input_search]}
              value={value}
              onChangeText={onChangeText}
            />
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingHorizontal: wp('5%'),
  },
  container_menu_btn: {
    flex: 2,
    justifyContent: 'center',
  },
  container_search: {
    flex: 11,
    flexDirection: 'row',
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    marginVertical: wp('2%'),
    borderRadius: 25,
    paddingHorizontal: 12,
    borderColor: '#EDEDED',
    borderWidth: 1,
  },
  input_search: {
    color: 'black',
    fontFamily: 'PlusJakartaSans-Regular',
    fontSize: wp('4.5%'),
    height:45
  },
});
