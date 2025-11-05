import React from 'react';
import {View, TouchableOpacity, Text, StyleSheet} from 'react-native';
import {border, colors, texts} from '../../themes/styles';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';

interface TabBarProps {
  value: string;
  onChange: (value: string) => void;
  tabs: {key: string; label: string}[];
}

const TabBar: React.FC<TabBarProps> = ({value, onChange, tabs}) => {
  return (
    <View style={[styles.container]}>
      {tabs.map(tab => (
        <TouchableOpacity
          key={tab.key}
          onPress={() => onChange(tab.key)}
          style={[styles.tab]}>
          <Text
            style={[styles.tabText, value === tab.key && styles.activeTabText]}>
            {tab.label}
          </Text>
          <View
            style={[
              {height: 5, borderTopLeftRadius: 5, borderTopRightRadius: 5},
              value === tab.key && styles.activeTab,
            ]}
          />
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
  },
  tab: {
    height: '100%',
    justifyContent: 'flex-end',
    paddingHorizontal: wp('2%'),
    marginRight: wp('4%'),
  },
  activeTab: {
    backgroundColor: colors.primary,
  },
  tabText: {
    color: '#838383',
    fontSize: wp('3.8%'),
    marginBottom: wp('2%'),
  },
  activeTabText: {
    color: colors.primary,
    fontWeight: 'bold',
    fontSize: wp('4%'),
  },
});

export default TabBar;
