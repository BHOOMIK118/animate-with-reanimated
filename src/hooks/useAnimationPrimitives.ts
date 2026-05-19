import { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { SPRINGS } from '../theme/animations';

export const useElasticDrag = () => {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
      ],
    };
  });

  const reset = () => {
    translateX.value = withSpring(0, SPRINGS.elastic);
    translateY.value = withSpring(0, SPRINGS.elastic);
  };

  return {
    translateX,
    translateY,
    animatedStyle,
    reset,
  };
};

export const useScalePress = () => {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
    };
  });

  const onPressIn = () => {
    scale.value = withSpring(0.95, SPRINGS.snappy);
  };

  const onPressOut = () => {
    scale.value = withSpring(1, SPRINGS.elastic);
  };

  return {
    scale,
    animatedStyle,
    onPressIn,
    onPressOut,
  };
};
