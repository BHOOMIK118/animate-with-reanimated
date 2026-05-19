import React, { useState } from 'react';
import { View, Text, StyleSheet, Dimensions, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  interpolate,
  Extrapolation,
  runOnJS,
} from 'react-native-reanimated';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import { SPRINGS } from '@/src/theme/springs';
import { snapPoint, rubberBandEffect } from '@/src/utils/animation';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

const SNAP_POINTS = [
  SCREEN_HEIGHT,       // closed
  SCREEN_HEIGHT * 0.5, // half
  SCREEN_HEIGHT * 0.1, // full open
];

export function ElasticBottomSheet() {
  const [snapIndex, setSnapIndex] = useState(0);
  
  // Sheet position. Starts closed (bottom of screen).
  const translateY = useSharedValue(SNAP_POINTS[0]);
  const startY = useSharedValue(0);

  const gesture = Gesture.Pan()
    .onBegin(() => {
      'worklet';
      startY.value = translateY.value;
    })
    .onUpdate((e) => {
      'worklet';
      const dest = startY.value + e.translationY;
      const minSnap = SNAP_POINTS[2]; // Highest point (full open)

      if (dest < minSnap) {
        // Apply rubber-band resistance when pulling above the full-open point
        translateY.value = minSnap + rubberBandEffect(dest - minSnap, 150);
      } else {
        translateY.value = dest;
      }
    })
    .onEnd((e) => {
      'worklet';
      const dest = snapPoint(translateY.value, e.velocityY, SNAP_POINTS);
      translateY.value = withSpring(dest, SPRINGS.snappy);
      runOnJS(setSnapIndex)(SNAP_POINTS.indexOf(dest));
    });

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const backdropStyle = useAnimatedStyle(() => {
    // Interpolate opacity from 0 (closed) to 0.5 (full open)
    const opacity = interpolate(
      translateY.value,
      [SNAP_POINTS[0], SNAP_POINTS[2]],
      [0, 0.5],
      Extrapolation.CLAMP
    );
    
    // Disable pointer events when closed so the button underneath is clickable
    const pointerEvents = translateY.value > SNAP_POINTS[0] - 10 ? 'none' : 'auto';

    return {
      opacity,
      pointerEvents: pointerEvents as any,
    };
  });

  const openSheet = () => {
    translateY.value = withSpring(SNAP_POINTS[1], SPRINGS.snappy);
    setSnapIndex(1);
  };

  const closeSheet = () => {
    translateY.value = withSpring(SNAP_POINTS[0], SPRINGS.snappy);
    setSnapIndex(0);
  };

  return (
    <View style={styles.container}>
      {/* Background content */}
      <View style={styles.backgroundContent}>
        <Text style={styles.title}>Custom Bottom Sheet</Text>
        <Text style={styles.subtitle}>Built from scratch using Reanimated</Text>
        <Pressable style={styles.button} onPress={openSheet}>
          <Text style={styles.buttonText}>Open Sheet</Text>
        </Pressable>
      </View>

      {/* Backdrop */}
      <Animated.View style={[styles.backdrop, backdropStyle]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={closeSheet} />
      </Animated.View>

      {/* Bottom Sheet */}
      <GestureDetector gesture={gesture}>
        <Animated.View style={[styles.sheet, sheetStyle]}>
          <View style={styles.handleContainer}>
            <View style={styles.handle} />
          </View>
          
          <View style={styles.sheetContent}>
            <Text style={styles.sheetTitle}>Snap Index: {snapIndex}</Text>
            <Text style={styles.sheetText}>
              Drag to snap between Full, Half, and Closed states. 
              Pulling above the Full open state creates authentic iOS rubber-band resistance.
            </Text>
          </View>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

ElasticBottomSheet.displayName = 'ElasticBottomSheet';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A12',
  },
  backgroundContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    color: '#FFF',
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    color: '#94A3B8',
    fontSize: 16,
    marginBottom: 32,
    textAlign: 'center',
  },
  button: {
    backgroundColor: '#6366F1',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
  },
  buttonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000',
    zIndex: 10,
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: SCREEN_HEIGHT,
    backgroundColor: '#1E1E28',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 20,
    zIndex: 20,
  },
  handleContainer: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  sheetContent: {
    padding: 24,
  },
  sheetTitle: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
  },
  sheetText: {
    color: '#94A3B8',
    fontSize: 16,
    lineHeight: 24,
  },
});

export default ElasticBottomSheet;
