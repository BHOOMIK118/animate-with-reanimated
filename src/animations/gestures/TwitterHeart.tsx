import React, { useState } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { Heart } from 'lucide-react-native';
import { SPRINGS } from '@/src/theme/springs';

const AnimatedHeart = Animated.createAnimatedComponent(Heart);

export default function TwitterHeart() {
  const [liked, setLiked] = useState(false);
  const scale = useSharedValue(1);
  const ringScale = useSharedValue(0);
  const ringOpacity = useSharedValue(0);

  const toggleLike = () => {
    const nextLiked = !liked;
    setLiked(nextLiked);

    if (nextLiked) {
      // Heart Pop: Shrink -> Over-expand -> Settle
      scale.value = withSequence(
        withTiming(0.7, { duration: 100 }),
        withSpring(1.4, SPRINGS.snappy),
        withSpring(1, SPRINGS.snappy)
      );

      // Ring Burst: Scale out while fading
      ringScale.value = 0;
      ringOpacity.value = 1;
      ringScale.value = withTiming(2, { duration: 500 });
      ringOpacity.value = withTiming(0, { duration: 500 });
    } else {
      // Simple settle back
      scale.value = withSpring(1, SPRINGS.snappy);
    }
  };

  const heartStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: ringScale.value }],
    opacity: ringOpacity.value,
  }));

  return (
    <View style={styles.container}>
      <Pressable onPress={toggleLike} style={styles.button}>
        {/* Burst Ring */}
        <Animated.View style={[styles.ring, ringStyle]} />
        
        {/* Heart Icon */}
        <AnimatedHeart
          size={56}
          color={liked ? '#F43F5E' : '#4B5563'}
          fill={liked ? '#F43F5E' : 'transparent'}
          style={heartStyle}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0A0A12',
  },
  button: {
    width: 100,
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  ring: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#F43F5E',
  },
});
