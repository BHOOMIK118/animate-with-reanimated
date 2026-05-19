import React, { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withDelay,
  Easing,
} from 'react-native-reanimated';

const DOT_COLORS = ['#7C3AED', '#06B6D4', '#F59E0B'];

const Dot = React.memo(({ color, delay }: { color: string; delay: number }) => {
  const scale = useSharedValue(0.4);
  const opacity = useSharedValue(0.3);

  useEffect(() => {
    const cfg = { duration: 700, easing: Easing.inOut(Easing.ease) };
    scale.value = withDelay(delay, withRepeat(withTiming(1.2, cfg), -1, true));
    opacity.value = withDelay(delay, withRepeat(withTiming(1, cfg), -1, true));
  }, []);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        {
          width: 16,
          height: 16,
          borderRadius: 8,
          backgroundColor: color,
          marginHorizontal: 5,
        },
        style,
      ]}
    />
  );
});
Dot.displayName = 'Dot';

export const PulseLoaderDemo = React.memo(() => (
  <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#0A0A12' }}>
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      {DOT_COLORS.map((c, i) => (
        <Dot key={c} color={c} delay={i * 160} />
      ))}
    </View>
  </View>
));
PulseLoaderDemo.displayName = 'PulseLoaderDemo';

export default PulseLoaderDemo;
