import React, {useState} from 'react';
import {View, Text, Image, StyleSheet, Pressable} from 'react-native';
import {widthPercentageToDP as wp} from 'react-native-responsive-screen';
import {texts} from '../../themes/styles';
import RenderHtml from 'react-native-render-html';

type ChatTabProps = {
  imageSource: string | number; // URL o ruta local de la imagen
  title: string;
  subtitle: string;
  time: string;
  numberOfMessages: string;
  onPress: () => void;
};

const ChatTab: React.FC<ChatTabProps> = ({
  imageSource,
  title,
  subtitle,
  time,
  numberOfMessages,
  onPress,
}) => {
  const [isPressed, setIsPressed] = useState(false);

  return (
    <Pressable
      style={[styles.container, isPressed && styles.containerPressed]}
      onPress={onPress}
      onPressIn={() => setIsPressed(true)}
      onPressOut={() => setIsPressed(false)}>
      <Image
        source={
          typeof imageSource === 'string' ? {uri: imageSource} : imageSource
        }
        style={styles.image}
      />
      <View style={styles.textContainer}>
        <View style={{flex: 5}}>
          <Text numberOfLines={1} style={[texts.subtitle, styles.title]}>
            {title}
          </Text>
          <Text numberOfLines={1} style={styles.subtitle}>
            {subtitle}
          </Text>

          {/* <RenderHtml contentWidth={wp('100%')} source={{html: subtitle}} /> */}
        </View>
        <View style={styles.container_info}>
          {time && <Text style={styles.time}>{time}</Text>}

          {numberOfMessages && (
            <View style={styles.circleContainer}>
              <Text style={styles.circleText}>{numberOfMessages}</Text>
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: wp('5%'),
    paddingVertical: wp('4%'),
  },
  containerPressed: {
    backgroundColor: '#F5F5F5',
  },
  container_info: {flex: 1, justifyContent: 'center', alignItems: 'center'},
  time: {
    color: '#707991',
    fontFamily: 'PlusJakartaSans-Light',
    fontSize: wp('3.5%'),
  },
  circleContainer: {
    marginTop: wp('1%'),
    width: wp('5%'),
    height: wp('5%'),
    borderRadius: wp('5%') / 2,
    backgroundColor: '#19541F',
    justifyContent: 'center',
    alignItems: 'center',
  },
  circleText: {
    color: '#fff',
    fontSize: wp('3.5%'),
  },
  image: {
    width: wp('13%'),
    height: wp('13%'),
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: wp('12%') / 2,
  },
  textContainer: {
    flex: 1,
    flexDirection: 'row',
    paddingLeft: wp('4%'),
    justifyContent: 'center',
  },
  title: {
    fontSize: wp('4.3%'),
    fontWeight: 'bold',
  },
  subtitle: {
    marginTop: wp('1%'),
    fontSize: wp('3.7%'),
    color: '#707991',
  },
});

export default ChatTab;
