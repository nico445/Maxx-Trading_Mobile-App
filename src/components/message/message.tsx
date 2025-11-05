import React, {useState} from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  Pressable,
  TouchableOpacity,
} from 'react-native';
import {widthPercentageToDP as wp} from 'react-native-responsive-screen';

type MessageProps = {
  imageSource: string | number; // URL o ruta local de la imagen
  title: string;
  subtitle: string;
  onPress: () => void;
};

const Message: React.FC<MessageProps> = ({
  imageSource,
  title,
  subtitle,
  onPress,
}) => {
  return (
    <View style={[styles.shadowBox, styles.container]}>
      <View style={styles.left}>
        <Text>?</Text>
      </View>

      <TouchableOpacity onPress={onPress} style={styles.middle}>
        <Text style={styles.title}>Pinned Message #2</Text>
        <Text style={styles.subtitle}>Descripción del mensaje fijado</Text>
      </TouchableOpacity>

      <View style={styles.right}>
        <Text>?</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'white',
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
  middle: {flex: 10},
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

export default Message;
