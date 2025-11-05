import FastImage from '@d11/react-native-fast-image';
import React, {useState} from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  Pressable,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import {
  widthPercentageToDP,
  widthPercentageToDP as wp,
} from 'react-native-responsive-screen';
import {colors} from '../../themes/styles';
import RenderHtml from 'react-native-render-html';

// Constantes
const AUDIO_ICON = require('../../assets/icons/audio.png');
const VIDEO_ICON = require('../../assets/icons/video.png');

type PinnedMessageProps = {
  imageSource: string; // URL o ruta local de la imagen
  title: string;
  subtitle: string;
  onPress: () => void;
};

const PinnedMessage: React.FC<PinnedMessageProps> = ({
  imageSource,
  title,
  subtitle,
  onPress,
}) => {
  const [loading, setLoading] = useState(true);

  // console.log('PinnedMessage:imageSource: ', imageSource);

  const obtenerExtension = (url: string): string | undefined => {
    const partes = url.split('.');
    if (partes.length > 1) {
      const posibleExtension = partes.pop()?.split('?')[0];
      return posibleExtension?.toLowerCase();
    }
    return undefined;
  };

  const extension = obtenerExtension(imageSource || '') || '';
  const isVideo = ['mp4', 'mov', 'webm'].includes(extension);
  const isAudio = ['mp3', 'wav', 'ogg', 'aac'].includes(extension);

  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.shadowBox, styles.container]}>
      {imageSource && (
        <View style={styles.left}>
          {loading && (
            <ActivityIndicator
              size="large"
              color="#34A853"
              style={styles.loader}
            />
          )}
          <FastImage
            source={
              isAudio
                ? AUDIO_ICON
                : isVideo
                ? VIDEO_ICON
                : {uri: imageSource, priority: FastImage.priority.high}
            }
            style={styles.image}
            resizeMode={FastImage.resizeMode.cover}
            onLoad={() => setLoading(false)}
            onError={() => setLoading(false)}
            tintColor={isAudio || isVideo ? colors.secondary : undefined}
          />
        </View>
      )}

      <View style={styles.middle}>
        {title && title != 'undefined' && (
          <RenderHtml
            contentWidth={widthPercentageToDP('100%')}
            source={{html: title}}
          />
        )}
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>

      <View style={styles.right}>
        <FastImage
          source={require('../../assets/icons/right.png')}
          style={styles.image}
          resizeMode={FastImage.resizeMode.cover}
          onLoad={() => setLoading(false)}
          onError={() => setLoading(false)}
          tintColor={isAudio || isVideo ? colors.secondary : undefined}
        />
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  image: {
    alignSelf: 'center',
    width: 30,
    height: 30,
  },
  loader: {
    position: 'absolute',
    zIndex: 1,
  },
  container: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'white',
    paddingHorizontal: wp('2%'),
  },
  shadowBox: {
    backgroundColor: 'white',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  left: {
    flex: 1.2,
    justifyContent: 'center',
  },
  middle: {flex: 10, justifyContent: 'center', paddingLeft: 15},
  title: {
    color: '#19541F',
    fontFamily: 'PlusJakartaSans-SemiBold',
    fontSize: wp('3.5%'),
  },
  subtitle: {
    color: '#19541F',
    fontFamily: 'PlusJakartaSans-Light',
    fontSize: wp('3%'),
  },
  right: {
    flex: 1,
    justifyContent: 'center',
  },
});

export default PinnedMessage;
