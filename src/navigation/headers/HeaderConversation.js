import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Image,
  TextInput,
} from 'react-native';
import React, {useContext, useState} from 'react';
import {widthPercentageToDP as wp} from 'react-native-responsive-screen';
import {border, colors, texts} from '../../themes/styles';
import InputMessage from '../../components/input/input_message';
import AppContext from '../../context/AppContext';

/// CONSTANTES
const ICON_SIZE = wp('8%');
const GO_BACK_ICON = require('../../assets/icons/back_arrow.png');
const FAKE_AVATAR = require('../../assets/img/Avatar.png');
const OPTIONS_ICON = require('../../assets/icons/search.png');
const CANCEL_ICON = require('../../assets/icons/cancel.png');

export default function HeaderConversation({
  chat_name = 'Conversación',
  icon_chat = FAKE_AVATAR,
  numOfMembers = undefined,
  onPress = () => {},
  goBack = () => {},
  value = undefined,
  onChangeText = () => {},
  onShowBar = () => {},
}) {
  const [showBar, setShowBar] = useState(false);
  const {t} = useContext(AppContext);

  const showSearchBar = () => {
    if (showBar === true) {
      onChangeText(null);
    }
    setShowBar(!showBar);
    onShowBar(!showBar);
  };

  return (
    <View style={styles.container}>
      <View style={[{flexDirection: 'row', flex: 1}]}>
        <View style={styles.go_back_container}>
          <TouchableOpacity onPress={goBack}>
            <Image
              source={GO_BACK_ICON}
              style={{width: ICON_SIZE, height: ICON_SIZE}}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.info_container}>
          {showBar === false ? (
            <TouchableOpacity onPress={onPress} style={{flexDirection: 'row'}}>
              <Image
                source={
                  typeof icon_chat === 'string' ? {uri: icon_chat} : icon_chat
                }
                style={styles.image}
              />
              <View style={styles.textContainer}>
                <Text numberOfLines={1} style={[texts.subtitle, styles.title]}>
                  {chat_name}
                </Text>

                {numOfMembers && (
                  <Text numberOfLines={1} style={styles.subtitle}>
                    {numOfMembers} Members
                  </Text>
                )}
              </View>
            </TouchableOpacity>
          ) : (
            <View style={[styles.container_search]}>
              <TextInput
                autoFocus
                placeholder={t('General.search')}
                placeholderTextColor={'#707991'}
                style={[styles.input_search]}
                value={value}
                onChangeText={onChangeText}
              />
            </View>
          )}
        </View>

        <View style={styles.options_container}>
          <TouchableOpacity onPress={showSearchBar}>
            <Image
              source={showBar === false ? OPTIONS_ICON : CANCEL_ICON}
              style={{width: ICON_SIZE, height: ICON_SIZE}}
              tintColor={colors.secondary}
            />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F8F8',
    borderBottomColor: '#EDEDED',
    borderBottomWidth: 1,
  },
  go_back_container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  info_container: {
    flexDirection: 'row',
    flex: 4.5,
    alignItems: 'center',
    paddingHorizontal: wp('2%'),
  },
  options_container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: wp('13%'),
    height: wp('13%'),
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: wp('13%') / 2,
  },
  textContainer: {
    flex: 1,
    paddingLeft: wp('4%'),
    justifyContent: 'center',
  },
  title: {
    fontSize: wp('4.3%'),
  },
  subtitle: {
    marginTop: wp('1%'),
    fontSize: wp('3.7%'),
    color: '#707991',
  },
  container_search: {
    height: '50%',
    flex: 11,
    flexDirection: 'row',
    backgroundColor: '#EFEFEF',
    alignItems: 'center',
    borderRadius: 25,
    paddingHorizontal: 12,
    borderColor: '#CDCDCD',
    borderWidth: 1,
  },
  input_search: {
    color: 'black',
    fontFamily: 'PlusJakartaSans-Regular',
    fontSize: wp('4.5%'),
  },
});
