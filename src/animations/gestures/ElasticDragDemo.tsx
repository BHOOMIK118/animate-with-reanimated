import React, { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSpring,
  withDelay,
  withSequence,
} from 'react-native-reanimated';
import { SPRINGS } from '@/src/theme/springs';
import { GestureDetector } from 'react-native-gesture-handler';
import { useElasticDrag } from '@/src/hooks/useElasticDrag';

export const ElasticDragDemo = React.memo(() => {
  const { gesture, animatedStyle } = useElasticDrag({ rubberLimit: 1000, snapBack: true });

  // Glow pulse to signal interactivity
  const glow = useSharedValue(0.4);
  useEffect(() => {
    glow.value = withRepeat(withSequence(
      withSpring(1, SPRINGS.slow),
      withDelay(400, withSpring(0.4, SPRINGS.slow)),
    ), -1, false);
  }, []);

  const glowStyle = useAnimatedStyle(() => ({
    shadowOpacity: glow.value,
  }));

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#0A0A12' }}>
      <GestureDetector gesture={gesture}>
        <Animated.View style={[
          {
            width: 90,
            height: 90,
            backgroundColor: '#06B6D4',
            borderRadius: 24,
            shadowColor: '#06B6D4',
            shadowOffset: { width: 0, height: 8 },
            shadowRadius: 20,
            elevation: 12,
          },
          animatedStyle,
          glowStyle,
        ]} />
      </GestureDetector>
    </View>
  );
});
ElasticDragDemo.displayName = 'ElasticDragDemo';

export default ElasticDragDemo;
