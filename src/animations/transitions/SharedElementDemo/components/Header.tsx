import {Pressable, StyleSheet} from 'react-native';
import React from 'react';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Animated, {FadeIn} from 'react-native-reanimated';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {SharedElementStackParamList} from '../navigator/SharedElementNavigator';
import {ChevronLeft, Heart} from 'lucide-react-native';

const Header = () => {
  const inset = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<SharedElementStackParamList>>();

  return (
    <Animated.View
      style={[styles.container, {top: inset.top}]}
      entering={FadeIn.delay(400)}>
      <Pressable
        style={styles.iconButton}
        onPress={() => {
          navigation.goBack();
        }}>
        <ChevronLeft size={26} color="#323232" />
      </Pressable>
      <Pressable
        style={styles.iconButton}
        onPress={() => {
          console.log('LIKE');
        }}>
        <Heart size={24} color="#323232" />
      </Pressable>
    </Animated.View>
  );
};

export default Header;

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 20,
    right: 20,
    zIndex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
  },
});
