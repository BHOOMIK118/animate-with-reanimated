import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
  withDelay,
} from 'react-native-reanimated';
import { SPRINGS } from '@/src/theme/springs';

const CARDS = [
  { color: '#7C3AED', label: 'A', offset: 0 },
  { color: '#06B6D4', label: 'B', offset: 1 },
  { color: '#F59E0B', label: 'C', offset: 2 },
];

const StackCard = React.memo(
  ({ color, label, offset }: { color: string; label: string; offset: number }) => {
    const translateY = useSharedValue(offset * 10);
    const scale = useSharedValue(1 - offset * 0.06);
    const opacity = useSharedValue(1 - offset * 0.2);

    useEffect(() => {
      const delay = 800;
      translateY.value = withDelay(
        delay,
        withRepeat(
          withSequence(
            withTiming(-(60 + offset * 10), { duration: 400 }),
            withDelay(300, withSpring(offset * 10, SPRINGS.elastic)),
          ),
          -1,
          false,
        ),
      );
    }, []);

    const style = useAnimatedStyle(() => ({
      transform: [{ translateY: translateY.value }, { scale: scale.value }],
      opacity: opacity.value,
    }));

    return (
      <Animated.View
        style={[
          {
            position: 'absolute',
            width: 80,
            height: 100,
            backgroundColor: color,
            borderRadius: 16,
            alignItems: 'center',
            justifyContent: 'center',
            shadowColor: color,
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.4,
            shadowRadius: 12,
            elevation: 8 - offset * 2,
          },
          style,
        ]}
      >
        <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 20 }}>{label}</Text>
      </Animated.View>
    );
  },
);
StackCard.displayName = 'StackCard';

export const StackedCardsDemo = React.memo(() => (
  <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#0A0A12' }}>
    <View style={{ width: 80, height: 130, alignItems: 'center' }}>
      {[...CARDS].reverse().map((c) => (
        <StackCard key={c.label} {...c} />
      ))}
    </View>
  </View>
));
StackedCardsDemo.displayName = 'StackedCardsDemo';

export default StackedCardsDemo;
