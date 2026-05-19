import {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  type AnimatedStyle,
} from 'react-native-reanimated';
import { type ViewStyle } from 'react-native';
import { SPRINGS } from '@/src/theme/springs';

// ─────────────────────────────────────────────────────────────────────────────
// useScalePress
//
// Drives a press-in / press-out scale animation entirely on the UI thread.
// Use with Pressable's onPressIn / onPressOut props.
// ─────────────────────────────────────────────────────────────────────────────

export interface ScalePressOptions {
  /** Scale factor when pressed. Default: 0.95 */
  pressedScale?: number;
}

export interface ScalePressReturn {
  animatedStyle: AnimatedStyle<ViewStyle>;
  onPressIn: () => void;
  onPressOut: () => void;
}

export function useScalePress(opts: ScalePressOptions = {}): ScalePressReturn {
  const { pressedScale = 0.95 } = opts;
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const onPressIn = () => {
    scale.value = withSpring(pressedScale, SPRINGS.snappy);
  };

  const onPressOut = () => {
    scale.value = withSpring(1, SPRINGS.elastic);
  };

  return { animatedStyle, onPressIn, onPressOut };
}
