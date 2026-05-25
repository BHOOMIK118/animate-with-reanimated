import React from 'react';
import { StyleSheet, Text, ViewStyle, TextStyle } from 'react-native';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, runOnJS } from 'react-native-reanimated';

interface TouchableButtonProps {
  inactive?: boolean;
  onPress?: () => void;
  text?: string;
  textStyle?: TextStyle;
  style?: ViewStyle;
}

export default function TouchableButton({ inactive, onPress, text, textStyle, style }: TouchableButtonProps) {
  // Use a SharedValue instead of useState to prevent JS thread rendering on press!
  const isPressed = useSharedValue(false);

  const tap = Gesture.Tap()
    .onBegin(() => {
      'worklet';
      if (!inactive) isPressed.value = true;
    })
    .onFinalize((e, success) => {
      'worklet';
      isPressed.value = false;
      if (success && !inactive && onPress) {
        runOnJS(onPress)();
      }
    });

  const animatedStyle = useAnimatedStyle(() => {
    // Determines which state to show based on logic: inactive ? 0.5 : (pushed ? 0.8 : 1)
    const targetOpacity = inactive ? 0.5 : (isPressed.value ? 0.8 : 1);
    const targetScale = isPressed.value && !inactive ? 0.95 : 1;
    
    return {
      opacity: withTiming(targetOpacity, { duration: 100 }),
      transform: [{ scale: withTiming(targetScale, { duration: 100 }) }]
    };
  });

  return (
    <GestureDetector gesture={tap}>
      <Animated.View style={[styles.container, style, animatedStyle]}>
        {text && <Text style={textStyle}>{text}</Text>}
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
  }
});
