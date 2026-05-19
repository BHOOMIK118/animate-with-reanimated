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
import { rubberBandEffect } from '@/src/utils/animation';

// ─────────────────────────────────────────────────────────────────────────────
// useElasticDrag
//
// Drives a draggable element with authentic iOS rubber-band resistance.
// All gesture callbacks are worklets — zero JS thread involvement.
// ─────────────────────────────────────────────────────────────────────────────

interface ElasticDragOptions {
  /** Called on gesture end with the final (pre-snap) x/y position. */
  onRelease?: (x: number, y: number) => void;
  /** If false, the element stays where it was dropped. Default: true */
  snapBack?: boolean;
  /**
   * Rubber-band limit in points.
   * Smaller = tighter feel.  Default: 120
   * (replaces the old linear `resistance` param — rubberBandEffect is non-linear)
   */
  rubberLimit?: number;
}

export interface ElasticDragReturn {
  gesture: PanGesture;
  animatedStyle: AnimatedStyle<ViewStyle>;
  x: SharedValue<number>;
  y: SharedValue<number>;
}

export function useElasticDrag(opts: ElasticDragOptions = {}): ElasticDragReturn {
  const { snapBack = true, rubberLimit = 120, onRelease } = opts;

  const x = useSharedValue(0);
  const y = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }, { translateY: y.value }],
  }));

  const gesture = Gesture.Pan()
    .onUpdate((e) => {
      'worklet';
      x.value = rubberBandEffect(e.translationX, rubberLimit);
      y.value = rubberBandEffect(e.translationY, rubberLimit);
    })
    .onEnd(() => {
      'worklet';
      if (onRelease) {
        runOnJS(onRelease)(x.value, y.value);
      }
      if (snapBack) {
        x.value = withSpring(0, SPRINGS.elastic);
        y.value = withSpring(0, SPRINGS.elastic);
      }
    });

  return { gesture, animatedStyle, x, y };
}
