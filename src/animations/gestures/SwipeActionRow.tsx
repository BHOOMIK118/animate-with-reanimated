import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import { Trash2, Mail, Archive, Bell } from 'lucide-react-native';
import { SPRINGS } from '@/src/theme/springs';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const THRESHOLD = -80;

const SwipeItem = React.memo(({ title, sender, time }: { title: string, sender: string, time: string }) => {
  const translateX = useSharedValue(0);
  const context = useSharedValue({ x: 0 });

  const gesture = React.useMemo(() => Gesture.Pan()
    .onBegin(() => {
      context.value = { x: translateX.value };
    })
    .onUpdate((event) => {
      'worklet';
      const newX = event.translationX + context.value.x;
      // Resistance when pulling right
      if (newX > 0) {
        translateX.value = newX * 0.2;
      } else {
        translateX.value = newX;
      }
    })
    .onEnd((event) => {
      'worklet';
      if (translateX.value < THRESHOLD) {
        translateX.value = withSpring(THRESHOLD, SPRINGS.snappy);
      } else {
        translateX.value = withSpring(0, SPRINGS.snappy);
      }
    }), [translateX, context]);

  const rStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const rIconStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      translateX.value,
      [THRESHOLD, THRESHOLD / 2],
      [1, 0],
      Extrapolation.CLAMP
    );
    const scale = interpolate(
      translateX.value,
      [THRESHOLD, THRESHOLD / 2],
      [1, 0.5],
      Extrapolation.CLAMP
    );

    return {
      opacity,
      transform: [{ scale }],
    };
  });

  return (
    <View style={styles.itemContainer}>
      {/* Background Actions */}
      <View style={styles.actionsContainer}>
        <Animated.View style={[styles.action, rIconStyle]}>
          <Trash2 color="white" size={24} />
        </Animated.View>
      </View>

      {/* Foreground Content */}
      <GestureDetector gesture={gesture}>
        <Animated.View style={[styles.content, rStyle]}>
          <View className="w-12 h-12 rounded-full bg-slate-800 items-center justify-center mr-4">
            <Mail color="#94A3B8" size={20} />
          </View>
          <View className="flex-1">
            <View className="flex-row justify-between items-center mb-1">
              <Text className="text-white font-bold text-base">{sender}</Text>
              <Text className="text-slate-500 text-xs">{time}</Text>
            </View>
            <Text className="text-slate-400 text-sm" numberOfLines={1}>{title}</Text>
          </View>
        </Animated.View>
      </GestureDetector>
    </View>
  );
});

SwipeItem.displayName = 'SwipeItem';

export const SwipeActionRow = React.memo(() => {
  return (
    <View className="flex-1 bg-[#0A0A12] py-8">
      <View className="px-6 mb-8">
        <Text className="text-white text-3xl font-black mb-2">Inbox</Text>
        <Text className="text-slate-500 font-medium">Swipe left on a message to delete</Text>
      </View>

      <SwipeItem
        sender="Alex Rivera"
        time="12:45 PM"
        title="Project update: The new animations are looking incredible!"
      />
      <SwipeItem
        sender="Design Weekly"
        time="10:30 AM"
        title="10 tips for better micro-interactions in mobile apps"
      />
      <SwipeItem
        sender="Sarah Chen"
        time="Yesterday"
        title="Re: Workshop invitation - would love to have you speak"
      />
      <SwipeItem
        sender="GitHub"
        time="Yesterday"
        title="[Success] Your build of 'AnimateRN' completed successfully"
      />
    </View>
  );
});

const styles = StyleSheet.create({
  itemContainer: {
    height: 80,
    width: '100%',
    justifyContent: 'center',
    marginBottom: 1,
  },
  content: {
    flex: 1,
    backgroundColor: '#16161E',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  actionsContainer: {
    position: 'absolute',
    right: 0,
    height: '100%',
    width: 80,
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
  },
  action: {
    width: 80,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  }
});

SwipeActionRow.displayName = 'SwipeActionRow';

export default SwipeActionRow;
