import {
  Text,
  StyleSheet,
  View,
  SafeAreaView,
  Dimensions,
  ScrollView,
  Image,
  TouchableOpacity,
} from 'react-native';
import React, {Component} from 'react';
import HeaderHome from '../../navigation/headers/HeaderHome';
import Loading from '../../components/loading/loading';
import {inject, observer} from 'mobx-react';
import AppContext from '../../context/AppContext';
import ChatTab from '../../components/chat_tab/chat_tab';
import Banner from '../../components/banner/banner';
import {widthPercentageToDP} from 'react-native-responsive-screen';

/// CONSTANTES
const windowHeight = Dimensions.get('window').height;
const FAKE_AVATAR = require('../../assets/img/Avatar.png');

class HomeScreen extends Component {
  static contextType = AppContext;

  constructor(props) {
    super(props);
    this.state = {
      loading: false,
      original_channels: [],
      render_channels: [],
      searchText: undefined,
      allADS: [],
    };

    // Bindeo
    this.onSearch = this.onSearch.bind(this);
  }

  async componentDidMount() {
    try {
      this.setState({loading: true});
      const initUser = await this.props.userStore.initUser();
      if (initUser) {
        const ownChannels = await this.props.userStore.initChannelsUser();
        const allChannels = await this.props.userStore.getAllChannels();
        const allADS = await this.props.userStore.getAllAds();

        /// Vemos cuales nos pertenecen
        const updatedAllChannels = allChannels.map(channel => ({
          ...channel,
          own: ownChannels.some(own => own.id === channel.id),
        }));

        this.setState({
          original_channels: updatedAllChannels,
          render_channels: updatedAllChannels,
          allADS,
        });
      } else {
        /// Hubo un error al iniciar el usuario, se hace un logout
        await this.props.userStore.logout();
        const {setIsSessionActive} = this.context;
        setIsSessionActive(false);
      }
    } catch (error) {
      console.error('HomeScreen:DID-MOUNT:error: ', error);
    } finally {
      this.setState({loading: false});
    }
  }

  onSearch(text) {
    console.log('onSearch: ', text);
    const {original_channels} = this.state;

    const render_channels = original_channels.filter(channel =>
      channel.name.toLowerCase().includes(text.toLowerCase()),
    );

    this.setState({searchText: text, render_channels});
  }

  ordenarPorOwn(array) {
    return array.sort((a, b) => {
      return a.own === b.own ? 0 : a.own ? -1 : 1;
    });
  }

  render() {
    const {t} = this.context;
    const {loading, searchText, render_channels, allADS} = this.state;

    const channelsToShow = this.ordenarPorOwn(
      render_channels?.filter(i => i.status != 'deleted'),
    );

    return (
      <>
        <SafeAreaView style={{flex: 1}}>
          <View style={[{flex: windowHeight < 600 ? 2.5 : 1.8}]}>
            <HeaderHome
              navigation={this.props.navigation}
              value={searchText}
              onChangeText={this.onSearch}
            />
          </View>
          <View style={{flex: 20}}>
            {/* CANALAES admin@admin.com*/}
            <ScrollView>
              {/* BANNER */}
              {Array.isArray(allADS) && allADS.length > 0 && (
                <Banner navigation={this.props.navigation} ads={allADS} />
              )}
              {/*   {Array.isArray(allADS) && allADS.filter(ad => ad.status === "active").length > 0 && (
                <Banner navigation={this.props.navigation} ads={allADS.filter(ad => ad.status === "active")} />
              )} */}

              {/* CHATS REGISTRADOS */}
              {channelsToShow.filter(c => c.own).length > 0 && (
                <>
                  <Text style={styles.sectionTitle}>
                    {t('General.accessible_chats')}
                  </Text>
                  <View style={styles.separator} />
                  {channelsToShow
                    .filter(channel => channel.own)
                    .map(channel => (
                      <ChatTab
                        key={channel.id}
                        imageSource={channel.image.url}
                        title={channel.name}
                        subtitle={channel.description}
                        onPress={() =>
                          this.props.navigation.navigate('Conversation', {
                            screen: 'ConversationChat',
                            params: {
                              chat_name: channel.name,
                              chat_description: channel.description,
                              chat_image: channel.image,
                              channel_id: channel.id,
                              canWrite:
                                this.props.userStore.role === 'Publisher',
                            },
                          })
                        }
                      />
                    ))}
                </>
              )}

              {/* CHATS NO REGISTRADOS */}
              {channelsToShow.filter(c => !c.own).length > 0 && (
                <>
                  <Text style={styles.sectionTitle}>
                    {t('General.inaccessible_chats')}
                  </Text>
                  <View style={styles.separator} />
                  {channelsToShow
                    .filter(channel => !channel.own)
                    .map(channel => (
                      <ChatTab
                        key={channel.id}
                        imageSource={channel.image.url}
                        title={channel.name}
                        subtitle={channel.description}
                        onPress={() =>
                          this.props.navigation.navigate('WebViewStack', {
                            screen: 'Browser',
                            params: {
                              url: channel.link,
                            },
                          })
                        }
                      />
                    ))}
                </>
              )}

              {/* <ChatTab
                imageSource={FAKE_AVATAR}
                title="Codice Maxx"
                subtitle="Acede al paquete CODICE..."
                time="18:30"
                numberOfMessages="1"
                onPress={() =>
                  this.props.navigation.navigate('Conversation', {
                    chat_name: 'Codice Maxx',
                  })
                }
              />
              <ChatTab
                imageSource={FAKE_AVATAR}
                title="Codigo Selecto"
                subtitle="Ok, see you later"
                time="19:48"
                numberOfMessages="2"
                onPress={() =>
                  this.props.navigation.navigate('Conversation', {
                    chat_name: 'Codigo Selecto',
                  })
                }
              />
              <Banner />
              <ChatTab
                imageSource={FAKE_AVATAR}
                title="Cripto Commando"
                subtitle="You: i don't remember anything 😄 "
                time="17:42"
                numberOfMessages="7"
                onPress={() =>
                  this.props.navigation.navigate('Conversation', {
                    chat_name: 'Cripto Commando',
                  })
                }
              /> */}
            </ScrollView>
          </View>
        </SafeAreaView>
        <Loading active={loading} text={t('General.loading')} />
      </>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  counterText: {
    fontSize: 24,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 8,
    color: '#333',
  },
  separator: {
    height: 1,
    backgroundColor: '#ccc',
    marginHorizontal: 16,
    marginTop: 4,
  },
});

export default inject('userStore')(observer(HomeScreen));
