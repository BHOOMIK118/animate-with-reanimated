import React, { useCallback } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, {
  // useSharedValue,
  // useAnimatedStyle,
  // withSpring,
} from 'react-native-reanimated';
import { useFavouritesStore } from '@/src/hooks/useFavourites';
import { Heart } from 'lucide-react-native';
// import { SPRINGS } from '@/src/theme/springs';

interface HeartButtonProps {
  metaId: string;
}

export const HeartButton = ({ metaId }: HeartButtonProps) => {
  const toggle = useFavouritesStore((s) => s.toggle);
  const isLiked = useFavouritesStore((s) => s.isLiked(metaId));
  // const scale = useSharedValue(1);

  // const animatedStyle = useAnimatedStyle(() => ({
  //   transform: [{ scale: scale.value }],
  // }), []);

  const handlePress = useCallback(() => {
    // scale.value = withSpring(1.4, SPRINGS.snappy, () => {
    //   scale.value = withSpring(1, SPRINGS.elastic);
    // });
    toggle(metaId);
  }, []);

  return (
    <Pressable onPress={handlePress} style={styles.btn} hitSlop={8}>
      <Animated.Text style={[styles.icon]}>
        <Heart fill={isLiked ? 'red' : 'gray'} color={isLiked ? 'red' : 'gray'} />
      </Animated.Text>
    </Pressable>
  );
}
HeartButton.displayName = 'HeartButton';

const styles = StyleSheet.create({
  btn: {
    padding: 4,
  },
  icon: {
    fontSize: 18,
  },
});
