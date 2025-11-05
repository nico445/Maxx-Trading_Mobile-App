import {StyleSheet, Text, View, TouchableOpacity} from 'react-native';
import React from 'react';
import {widthPercentageToDP as wp} from 'react-native-responsive-screen';

export default function GeneralMenuItem({
  icon = undefined,
  text = 'Menu item',
  onPress = () => {},
}) {
  return (
    <View style={styles.container}>
      <TouchableOpacity style={{flexDirection: 'row'}} onPress={onPress}>
        {icon && (
          <View
            style={[{flex: 1, justifyContent: 'center', alignItems: 'center'}]}>
            {icon}
          </View>
        )}
        <View style={[{flex: 5, paddingLeft: wp('2%')}]}>
          <Text style={styles.text}>{text}</Text>
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderBottomWidth: 1,
    borderBottomColor: '#EDE9E6',
    paddingVertical: wp('8%'),
    paddingHorizontal: wp('4%'),
  },
  text: {
    color: '#868686',
    fontWeight: '600',
    fontSize: wp('4.7%'),
  },
});
