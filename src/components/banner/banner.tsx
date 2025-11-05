import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  ImageBackground,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import {heightPercentageToDP} from 'react-native-responsive-screen';
import {inject, observer} from 'mobx-react';

const {width} = Dimensions.get('window');

type AdImage = {
  url: string;
  publicId: string;
};

type AD = {
  id: number;
  title: string;
  description: string;
  image: AdImage;
  redirectUrl: string;
  startDateTime: string;
  endDateTime: string;
  views: number;
  clicks: number;
  createdAt: string;
  updatedAt: string;
  status: string;
};

type Props = {
  ads: AD[];
  navigation: any;
  userStore?: any;
};

const Banner: React.FC<Props> = ({navigation, ads, userStore}) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % ads.length);
    }, 15000);

    return () => clearInterval(interval);
  }, [ads.length]);

  const currentAd = ads[currentIndex];

  const handlePress = async () => {
    try {
      await userStore?.viewAdd(currentAd.id);
    } catch (e) {
      console.warn('No se pudo registrar la vista', e);
    }
    try {
      await userStore?.clickAdd(currentAd.id);
    } catch (e) {
      console.warn('No se pudo registrar el click', e);
    }

    navigation.navigate('WebViewStack', {
      screen: 'Browser',
      params: { url: currentAd.redirectUrl },
    });
  };

  return (
    <TouchableOpacity onPress={handlePress} activeOpacity={0.9}>
      <ImageBackground
        source={{uri: currentAd.image.url}}
        style={styles.banner}>
        <View style={styles.overlay} />
        <Text style={styles.title}>{currentAd.title}</Text>
      </ImageBackground>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  banner: {
    width: width,
    height: heightPercentageToDP('15%'),
    justifyContent: 'flex-end',
    padding: 16,
    position: 'relative',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  title: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
    zIndex: 1,
  },
});

export default inject('userStore')(observer(Banner));
