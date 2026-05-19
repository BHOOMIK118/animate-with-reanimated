import React from 'react';
import { View, Text, Pressable } from 'react-native';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring, 
  withRepeat, 
  withSequence 
} from 'react-native-reanimated';

export function BeginnerDemo() {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
    };
  });

  const handlePress = () => {
    scale.value = withSequence(
      withSpring(1.2),
      withSpring(1)
    );
  };

  return (
    <View className="flex-1 items-center justify-center bg-slate-900">
      <Animated.View 
        style={animatedStyle}
        className="h-32 w-32 bg-blue-500 rounded-3xl items-center justify-center shadow-xl shadow-blue-500/50"
      >
        <Pressable onPress={handlePress}>
          <Text className="text-white font-bold text-lg">Press Me</Text>
        </Pressable>
      </Animated.View>
      <Text className="text-slate-400 mt-8 font-medium">
        Reanimated + NativeWind Test
      </Text>
    </View>
  );
}
