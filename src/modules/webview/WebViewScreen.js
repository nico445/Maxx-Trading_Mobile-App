import React, {Component} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Alert,
  SafeAreaView,
  Image,
} from 'react-native';
import {WebView} from 'react-native-webview';
import Loading from '../../components/loading/loading';
import AppContext from '../../context/AppContext';
import {widthPercentageToDP as wp} from 'react-native-responsive-screen';

/// CONSTANTES
const BACK = require('../../assets/icons/back_arrow.png');
const FORWARD = require('../../assets/icons/forward_arrow.png');
const REFRESH = require('../../assets/icons/refresh.png');

class WebViewScreen extends Component {
  static contextType = AppContext;
  constructor(props) {
    super(props);
    this.state = {
      url: undefined,
      canGoBack: false,
      canGoForward: false,
      loading: true,
    };
    this.webViewRef = React.createRef();
  }

  componentDidMount() {
    this.focusListener = this.props.navigation.addListener('focus', () => {
      const url = this.props?.route?.params?.url;
      this.setState({url, loading: true});
    });

    this.blurListener = this.props.navigation.addListener('blur', () => {
      this.setState({url: undefined});
    });
  }

  componentWillUnmount() {
    if (this.focusListener) {
      this.focusListener();
    }
    if (this.blurListener) {
      this.blurListener();
    }
  }

  handleNavigationStateChange = navState => {
    this.setState({
      canGoBack: navState.canGoBack,
      canGoForward: navState.canGoForward,
      loading: navState.loading,
    });
  };

  goBack = () => {
    if (this.webViewRef.current && this.state.canGoBack) {
      this.webViewRef.current.goBack();
    }
  };

  goForward = () => {
    if (this.webViewRef.current && this.state.canGoForward) {
      this.webViewRef.current.goForward();
    }
  };

  reload = () => {
    if (this.webViewRef.current) {
      this.webViewRef.current.reload();
      this.setState({loading: true});
    }
  };

  handleLoadError = () => {
    const {t} = this.context;

    Alert.alert(
      'Upps!',
      t('General.general_error'),
      [{text: 'Aceptar', onPress: () => this.props.navigation.goBack()}],
      {cancelable: false},
    );
  };

  render() {
    const {t} = this.context;
    const {url, loading} = this.state;
    // console.log('url', url);

    return (
      <View style={styles.container}>
        {loading && (
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="large" color={'#000'} />
          </View>
          //   <Loading active={loading} text={t('General.loading')} />
        )}
        {url ? (
          <WebView
            ref={this.webViewRef}
            source={{uri: url}}
            style={styles.webview}
            onLoadStart={() => this.setState({loading: true})}
            onLoadEnd={() => this.setState({loading: false})}
            onNavigationStateChange={this.handleNavigationStateChange}
            onError={this.handleLoadError}
          />
        ) : (
          <View>
            <Text style={styles.errorText}>No hay URL disponible</Text>
          </View>
        )}
        {url && (
          <SafeAreaView style={styles.safeArea}>
            <View style={styles.controls}>
              <TouchableOpacity
                onPress={this.goBack}
                disabled={!this.state.canGoBack}
                style={[
                  styles.button,
                  !this.state.canGoBack && styles.disabledButton,
                ]}>
                <Image
                  source={BACK}
                  style={{width: wp('5%'), height: wp('5%')}}
                  tintColor="white"
                />
              </TouchableOpacity>
              <TouchableOpacity onPress={this.reload} style={styles.button}>
                <Image
                  source={REFRESH}
                  style={{width: wp('5%'), height: wp('5%')}}
                  tintColor="white"
                />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={this.goForward}
                disabled={!this.state.canGoForward}
                style={[
                  styles.button,
                  !this.state.canGoForward && styles.disabledButton,
                ]}>
                <Image
                  source={FORWARD}
                  style={{width: wp('5%'), height: wp('5%')}}
                  tintColor="white"
                />
              </TouchableOpacity>
            </View>
          </SafeAreaView>
        )}
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  webview: {
    flex: 1,
  },
  safeArea: {
    backgroundColor: '#f1f1f1',
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 10,
    backgroundColor: '#f1f1f1',
  },
  button: {
    padding: 10,
    backgroundColor: '#007AFF',
    borderRadius: 5,
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
  },
  loaderContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    zIndex: 1,
  },
  errorText: {
    fontSize: 16,
    color: 'red',
  },
});

export default WebViewScreen;
