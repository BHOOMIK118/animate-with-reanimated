import { useMemo } from 'react';
import {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  runOnJS,
  type SharedValue,
  type AnimatedStyle,
} from 'react-native-reanimated';
import { Gesture, type PanGesture } from 'react-native-gesture-handler';
import { type ViewStyle } from 'react-native';
import { SPRINGS } from '@/src/theme/springs';
import { snapPoint, rubberBandEffect } from '@/src/utils/animation';

// ─────────────────────────────────────────────────────────────────────────────
// useSnapCarousel
//
// Horizontal carousel with velocity-aware snap-point selection.
// A fling velocity drives the snap target — slow drags also work correctly.
// ─────────────────────────────────────────────────────────────────────────────

export interface SnapCarouselOptions {
  itemWidth: number;
  itemCount: number;
  /** Gap between items in points. Default: 0 */
  gap?: number;
  /** Direction of the carousel. Default: 'horizontal' */
  direction?: 'horizontal' | 'vertical';
  /** Called (on JS thread) after each snap settles. */
  onSnap?: (index: number) => void;
}

export interface SnapCarouselReturn {
  activeIndex: SharedValue<number>;
  translateX: SharedValue<number>;
  translateY: SharedValue<number>;
  gesture: PanGesture;
  animatedStyle: AnimatedStyle<ViewStyle>;
}

export function useSnapCarousel(opts: SnapCarouselOptions): SnapCarouselReturn {
  const { itemWidth, itemCount, gap = 0, direction = 'horizontal', onSnap } = opts;

  const activeIndex = useSharedValue(0);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  // Captured at gesture start so we can drag relative to current position.
  const startOffset = useSharedValue(0);

  const snapPoints = useMemo(
    () => Array.from({ length: itemCount }, (_, i) => -(i * (itemWidth + gap))),
    [itemCount, itemWidth, gap]
  );

  const animatedStyle = direction === 'horizontal'
    ? useAnimatedStyle(() => ({ transform: [{ translateX: translateX.value }] }))
    : useAnimatedStyle(() => ({ transform: [{ translateY: translateY.value }] }));

  const gesture = Gesture.Pan()
    .onBegin(() => {
      'worklet';
      startOffset.value = direction === 'horizontal' ? translateX.value : translateY.value;
    })
    .onUpdate((e) => {
      'worklet';
      const minVal = -((itemCount - 1) * (itemWidth + gap));
      const maxVal = 0;

      if (direction === 'horizontal') {
        const raw = startOffset.value + e.translationX;
        if (raw > maxVal || raw < minVal) {
          translateX.value = raw > maxVal
            ? maxVal + rubberBandEffect(raw - maxVal, 80)
            : minVal + rubberBandEffect(raw - minVal, 80);
        } else {
          translateX.value = raw;
        }
      } else {
        const raw = startOffset.value + e.translationY;
        if (raw > maxVal || raw < minVal) {
          translateY.value = raw > maxVal
            ? maxVal + rubberBandEffect(raw - maxVal, 80)
            : minVal + rubberBandEffect(raw - minVal, 80);
        } else {
          translateY.value = raw;
        }
      }
    })
    .onEnd((e) => {
      'worklet';
      const current = direction === 'horizontal' ? translateX.value : translateY.value;
      const velocity = direction === 'horizontal' ? e.velocityX : e.velocityY;
      
      const dest = snapPoint(current, velocity, snapPoints);
      
      if (direction === 'horizontal') {
        translateX.value = withSpring(dest, SPRINGS.snappy);
      } else {
        translateY.value = withSpring(dest, SPRINGS.snappy);
      }

      const newIndex = Math.max(0, Math.min(
        Math.round(-dest / (itemWidth + gap)),
        itemCount - 1
      ));
      activeIndex.value = newIndex;
      if (onSnap) runOnJS(onSnap)(newIndex);
    });

  return { activeIndex, translateX, translateY, gesture, animatedStyle };
}
