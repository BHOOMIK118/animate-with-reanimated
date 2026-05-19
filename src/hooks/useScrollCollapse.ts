import {
  useSharedValue,
  useAnimatedStyle,
  useAnimatedScrollHandler,
  interpolate,
  Extrapolation,
  useDerivedValue,
  type DerivedValue,
  type SharedValue,
  type AnimatedStyle,
} from 'react-native-reanimated';
import type { ViewStyle, TextStyle } from 'react-native';

export interface ScrollCollapseOptions {
  /** Fully-expanded header height in points. Default: 200 */
  maxHeight?: number;
  /** Collapsed (sticky) header height in points. Default: 60 */
  minHeight?: number;
}

export interface ScrollCollapseReturn {
  scrollY: SharedValue<number>;
  scrollHandler: ReturnType<typeof useAnimatedScrollHandler>;
  /** Animate the header container with this style. */
  headerStyle: AnimatedStyle<ViewStyle>;
  /** Apply to the small / condensed title that fades in on collapse. */
  titleStyle: AnimatedStyle<TextStyle>;
  /** 0 → 1 progress of the collapse — use for any extra derived animations. */
  collapseProgress: DerivedValue<number>;
}

export function useScrollCollapse(
  maxHeight = 200,
  minHeight = 60,
): ScrollCollapseReturn {
  const scrollY = useSharedValue(0);
  const collapseDistance = maxHeight - minHeight;

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (e) => {
      'worklet';
      scrollY.value = e.contentOffset.y;
    },
  });

  // 0 = fully expanded, 1 = fully collapsed
  const collapseProgress = useDerivedValue(() => {
    'worklet';
    return interpolate(scrollY.value, [0, collapseDistance], [0, 1], Extrapolation.CLAMP);
  });

  // Large header: shrinks in height, large title fades out
  const headerStyle = useAnimatedStyle(() => ({
    height: interpolate(
      scrollY.value,
      [0, collapseDistance],
      [maxHeight, minHeight],
      Extrapolation.CLAMP,
    ),
    opacity: interpolate(
      scrollY.value,
      [0, collapseDistance / 2],
      [1, 0],
      Extrapolation.CLAMP,
    ),
  }));

  // Small title: fades in as large title disappears
  const titleStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      scrollY.value,
      [collapseDistance / 2, collapseDistance],
      [0, 1],
      Extrapolation.CLAMP,
    ),
    transform: [
      {
        translateY: interpolate(
          scrollY.value,
          [collapseDistance / 2, collapseDistance],
          [8, 0],
          Extrapolation.CLAMP,
        ),
      },
    ],
  }));

  return { scrollY, scrollHandler, headerStyle, titleStyle, collapseProgress };
}
