import React from 'react';
import {StyleSheet, StatusBar} from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Overlay from './Overlay';
import Drawer from './Drawer';
import Header from './Header';

type Props = {
  children: React.ReactNode;
};

const DrawerLayout = ({children}: Props) => {
  const active = useSharedValue(false);
  const progress = useDerivedValue(() => {
    return withTiming(active.value ? 1 : 0);
  });

  const animatedStyle = useAnimatedStyle(() => {
    const rotateY = interpolate(
      progress.value,
      [0, 1],
      [0, -15],
      Extrapolation.CLAMP,
    );
    return {
      transform: [
        {scale: active.value ? withTiming(0.8) : withTiming(1)},
        {translateX: active.value ? withSpring(240) : withTiming(0)},
        {rotateY: `${rotateY}deg`},
      ] as any,
      borderRadius: active.value ? withTiming(28) : withTiming(0),
    };
  });

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#252d3a" />
      <Animated.View style={[styles.container, animatedStyle]}>
        <Header active={active} />
        {children}
        <Overlay active={active} />
      </Animated.View>
      <Drawer active={active} />
    </>
  );
};

export default DrawerLayout;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1d2733',
    overflow: 'hidden',
    zIndex: 1,
    position: 'relative',
  },
});
