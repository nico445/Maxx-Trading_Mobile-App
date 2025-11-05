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
  FlatList,
  Linking,
  Modal,
} from 'react-native';
import React, {Component} from 'react';
import {inject, observer} from 'mobx-react';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import {border, colors, texts} from '../../themes/styles';
import TabBar from '../../components/tab_bar/tab_bar';
import AppContext from '../../context/AppContext';
import {LinkPreview} from '@flyerhq/react-native-link-preview';
import FastImage from '@d11/react-native-fast-image';

/// CONSTANTES
const FAKE_IMAGE = require('../../assets/img/Avatar.png');
const SIZE_IMG = wp('18%');
const windowHeight = Dimensions.get('window').height;

class InfoChatScreen extends Component {
  static contextType = AppContext;

  constructor(props) {
    super(props);
    this.state = {
      isNotificationsEnabled: false,
      activeTab: 'members',

      channel_id: this?.props?.route?.params?.channel_id,
      chat_name: this?.props?.route?.params?.chat_name,
      chat_description: this?.props?.route?.params?.chat_description,
      chat_image: this?.props?.route?.params?.chat_image,
      chats_list: this?.props?.route?.params?.chats_list,

      isAdmin: this?.props?.route?.params?.isAdmin,

      usersIntoChannel: [],
      selectedImage: null,
      modalVisible: false,
    };

    // Bindeo
    this.toggleSwitch = this.toggleSwitch.bind(this);
  }

  async componentDidMount() {
    if (
      this?.props?.route?.params?.isAdmin &&
      this?.props?.route?.params?.channel_id
    ) {
      const usersIntoChannel = await this.props.userStore.getUsersByChannelId(
        this?.props?.route?.params?.channel_id,
      );

      this.setState({usersIntoChannel});
    }

    this.setState({
      channel_id: this?.props?.route?.params?.channel_id,
      chat_name: this?.props?.route?.params?.chat_name,
      chat_description: this?.props?.route?.params?.chat_description,
      chat_image: this?.props?.route?.params?.chat_image,
      chats_list: this?.props?.route?.params?.chats_list,

      isAdmin: this?.props?.route?.params?.isAdmin,
    });
  }

  handleTabChange = value => {
    this.setState({activeTab: value});
    console.log('Tab pulsado:', value);
  };

  toggleSwitch() {
    this.setState({isNotificationsEnabled: !this.state.isNotificationsEnabled});
  }

  removeDuplicates = items => {
    return [...new Set(items)];
  };

  openModal = image => {
    this.setState({selectedImage: image, modalVisible: true});
  };

  closeModal = () => {
    this.setState({modalVisible: false});
  };

  render() {
    const {t} = this.context;

    const {isNotificationsEnabled, chats_list, selectedImage, modalVisible} =
      this.state;
    const tabs = [
      this.state.isAdmin && {key: 'members', label: t('General.members')},
      {key: 'media', label: t('General.media')},
      {key: 'links', label: t('General.link')},
    ];

    const allLinks = this.removeDuplicates(
      chats_list.flatMap(msg => msg?.links),
    );
   

    const allImages = this.removeDuplicates(
      chats_list.map(msg => msg?.imageUrl).filter(msg => msg),
    );
   

    return (
      <SafeAreaView style={{flex: 1}}>
        <View style={[styles.container]}>
          {/* IMAGE and INFO */}
          <View style={[{flex: 4, alignItems: 'center'}]}>
            <Image
              source={
                typeof this.state.chat_image === 'string'
                  ? {uri: this.state.chat_image}
                  : this.state.chat_image
              }
              // source={FAKE_IMAGE}
              style={styles.image}
            />
            <Text numberOfLines={2} style={[texts.subtitle, styles.title]}>
              {this.state.chat_name}
            </Text>
            <Text numberOfLines={1} style={[styles.subtitle, styles.subtitle]}>
              {this.state.chat_description}
            </Text>
          </View>

          {/* NOTIFICATIONS */}
          {/* <View style={[{flex: 1.5}, styles.container_notifications]}>
            <View style={{flex: 1}}>
              <Text>{t('General.notifications')}</Text>
            </View>

            <View style={{flex: 1, alignItems: 'flex-end'}}>
              <Switch
                trackColor={{false: colors.border, true: colors.primary}}
                thumbColor="#FFF"
                ios_backgroundColor={colors.border}
                onValueChange={this.toggleSwitch}
                value={isNotificationsEnabled}
                style={styles.switch}
              />
            </View>
          </View> */}

          {/* OPTIONS */}
          <View style={[{flex: 1.7}, styles.container_options]}>
            <TabBar
              value={this.state.activeTab}
              onChange={this.handleTabChange}
              tabs={tabs}
            />
          </View>
        </View>

        <View style={{flex: windowHeight < 600 ? 1.15 : 2}}>
          {this.state.activeTab === 'members' ? (
            <View style={{flex: 1}}>
              <ScrollView>
                {this.state.usersIntoChannel.map(user => {
                  let imageName = ':)';
                  const firstName = user.user_firstName;
                  const lastName = user.user_lastName;
                  if (
                    typeof firstName === 'string' &&
                    typeof lastName === 'string'
                  ) {
                    imageName = `${
                      firstName[0] ? firstName[0].toUpperCase() : ':'
                    }${lastName[0] ? lastName[0].toUpperCase() : ')'}`;
                  }

                  return (
                    <View
                      key={user.user_id}
                      style={[
                        {
                          flexDirection: 'row',
                          alignItems: 'center',
                          padding: wp('5%'),
                        },
                        {
                          borderBottomColor: colors.border,
                          borderBottomWidth: 1,
                        },
                      ]}>
                      <View
                        style={[
                          styles.image_user,
                          {backgroundColor: colors.primary},
                        ]}>
                        <Text style={[texts.subtitle, {color: 'white'}]}>
                          {imageName}
                        </Text>
                      </View>

                      <Text style={[texts.subtitle, {marginLeft: wp('4%')}]}>
                        {`${firstName} ${lastName} ${
                          user.user_email === this.props.userStore.email &&
                          '(Tú)'
                        }`}
                      </Text>
                    </View>
                  );
                })}
              </ScrollView>
            </View>
          ) : this.state.activeTab === 'links' ? (
            <ScrollView>
              {allLinks?.map((link, index) => {
                return (
                  <TouchableOpacity
                    key={index}
                    style={{
                      paddingVertical: 10,
                      borderBottomColor: colors.border,
                      borderBottomWidth: 1,
                    }}
                    onPress={() => Linking.openURL(`${link}`)}>
                    <LinkPreview
                      text={link}
                      containerStyle={styles.linkPreviewContainer}
                      renderText={text => (
                        <Text style={{color: '#3290ECCC'}} numberOfLines={1}>
                          {text}
                        </Text>
                      )}
                    />
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          ) : (
            this.state.activeTab === 'media' && (
              <FlatList
                data={allImages}
                keyExtractor={(item, index) => index.toString()}
                numColumns={3} // Número de columnas en la cuadrícula
                renderItem={({item}) => (
                  <TouchableOpacity
                    onPress={() => this.openModal(item)}
                    style={styles.imageContainer}>
                    <FastImage
                      source={{uri: item, priority: FastImage.priority.high}}
                      style={styles.image_media}
                      resizeMode={FastImage.resizeMode.cover}
                    />
                  </TouchableOpacity>
                )}
              />
            )
          )}
        </View>
        {/* Modal de visualización de imagen */}
        <Modal
          visible={modalVisible}
          transparent={true}
          animationType="fade"
          onRequestClose={this.closeModal}>
          <TouchableOpacity
            style={styles.modalContainer}
            activeOpacity={1}
            onPress={this.closeModal}>
            <FastImage
              source={{uri: selectedImage}}
              style={styles.fullImage}
              resizeMode={FastImage.resizeMode.contain}
            />
          </TouchableOpacity>
        </Modal>
      </SafeAreaView>
    );
  }
}

export default inject('userStore')(observer(InfoChatScreen));

const styles = StyleSheet.create({
  linkPreviewContainer: {
    marginTop: 5,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#f0f0f0',
  },
  image_user: {
    width: SIZE_IMG - 25,
    height: SIZE_IMG - 25,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: SIZE_IMG / 2,
  },
  image: {
    width: SIZE_IMG,
    height: SIZE_IMG,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: SIZE_IMG / 2,
  },

  imageContainer: {
    flex: 1,
    margin: 4,
  },
  image_media: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 8,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullImage: {
    width: '90%',
    height: '90%',
    borderRadius: 10,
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
  container: {
    flex: 1,
    backgroundColor: '#F8F8F8',
    borderBottomColor: '#F0F0F0',
    borderBottomWidth: 1,
  },
  title: {textAlign: 'center', marginTop: wp('2%'), fontSize: wp('5%')},
  subtitle: {textAlign: 'center', marginTop: wp('2%')},
  container_notifications: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    alignItems: 'center',
    borderBottomColor: '#D9D9D9',
    borderBottomWidth: 1,
    paddingHorizontal: wp('4%'),
  },
  container_options: {
    paddingHorizontal: wp('5%'),
  },
});
