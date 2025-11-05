import React from 'react';
import {TouchableOpacity, View, StyleSheet, Image} from 'react-native';
import {widthPercentageToDP as wp} from 'react-native-responsive-screen';

/// CONSTANTES
const CHECK_ICON = require('../../assets/icons/check.png');

interface CheckboxProps {
  value: boolean;
  onValueChange: (newValue: boolean) => void;
}

const Checkbox: React.FC<CheckboxProps> = ({
  value = false,
  onValueChange = () => {},
}) => {
  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => onValueChange(!value)}>
      <View
        style={[
          styles.circle,
          value ? {...styles.selected} : styles.unselected,
        ]}>
        {value ? (
          <Image
            source={CHECK_ICON}
            style={{width: wp('3%'), height: wp('3%')}}
            tintColor={'white'}
          />
        ) : null}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 10,
  },
  circle: {
    height: wp('6%'),
    width: wp('6%'),
    borderRadius: 2,
  },
  selected: {
    backgroundColor: '#4280EF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  unselected: {
    backgroundColor: 'white',
    borderColor: 'gray',
    borderWidth: 1,
  },
});

export default Checkbox;
