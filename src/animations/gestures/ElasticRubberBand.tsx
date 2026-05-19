import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { SPRINGS } from '@/src/theme/springs';
import { Mail } from 'lucide-react-native';

const THRESHOLD = 150;

export default function ElasticRubberBand() {
  const translateX = useSharedValue(0);
  const active = useSharedValue(false);

  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      // Only pull to the right
      if (event.translationX > 0) {
        translateX.value = event.translationX;
        
        // Trigger haptic feedback when crossing threshold
        if (translateX.value >= THRESHOLD && !active.value) {
          active.value = true;
          runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Heavy);
        } else if (translateX.value < THRESHOLD && active.value) {
          active.value = false;
        }
      }
    })
    .onEnd(() => {
      active.value = false;
      translateX.value = withSpring(0, SPRINGS.elastic);
    });

  const animatedStyle = useAnimatedStyle(() => {
    const x = translateX.value;
    // Calculate stretch factor (non-linear)
    // As we pull further, the stretch increases but squishes more to maintain volume illusion
    const stretch = Math.min(x / THRESHOLD, 2);
    
    return {
      transform: [
        { translateX: x },
        { scaleX: 1 + stretch * 0.5 },
        { scaleY: 1 - stretch * 0.2 },
      ],
      backgroundColor: x >= THRESHOLD ? '#10B981' : '#3B82F6',
    };
  });

  const iconStyle = useAnimatedStyle(() => ({
    opacity: translateX.value / THRESHOLD,
    transform: [{ scale: Math.min(translateX.value / THRESHOLD, 1.2) }],
  }));

  return (
    <View style={styles.container}>
      <View style={styles.track}>
        <Text style={styles.hint}>Swipe to Send</Text>
        
        <GestureDetector gesture={panGesture}>
          <Animated.View style={[styles.box, animatedStyle]}>
            <Animated.View style={iconStyle}>
              <Mail color="white" size={28} />
            </Animated.View>
          </Animated.View>
        </GestureDetector>
      </View>
    </View>
  );
}

// Helper for Haptics on UI thread
import { runOnJS } from 'react-native-reanimated';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0A0A12',
    padding: 20,
  },
  track: {
    width: '100%',
    height: 80,
    backgroundColor: '#1E1E28',
    borderRadius: 20,
    justifyContent: 'center',
    padding: 10,
    position: 'relative',
    borderWidth: 1,
    borderColor: '#313142',
  },
  box: {
    width: 60,
    height: 60,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  },
  hint: {
    position: 'absolute',
    right: 20,
    color: '#4B5563',
    fontSize: 16,
    fontWeight: '600',
  },
});
