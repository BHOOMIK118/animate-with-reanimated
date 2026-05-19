import React, { useState } from 'react';
import { StyleSheet, View, Dimensions, Image } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  interpolate,
  interpolateColor,
  runOnJS,
  FadeIn,
  FadeOut,
  clamp,
  SharedValue,
} from 'react-native-reanimated';

// Mock Dataset
const IMAGES = [
  'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800',
  'https://images.unsplash.com/photo-1604871000636-074fa5117945?w=800',
  'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=800',
  'https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=800',
  'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=800',
  'https://images.unsplash.com/photo-1549490349-8643362247b5?w=800',
];

const { width } = Dimensions.get('window');
const SPACING = 12;
const ITEM_SIZE = width * 0.23;
const ITEM_TOTAL_SIZE = ITEM_SIZE + SPACING;

type CarouselItemProps = {
  imageUri: string;
  index: number;
  scrollX: SharedValue<number>;
};

const CarouselItem = ({ imageUri, index, scrollX }: CarouselItemProps) => {
  const animatedStyle = useAnimatedStyle(() => {
    // Structural Input limits mapping neighboring indexes
    const inputRange = [index - 1, index, index + 1];

    // Curve effect calculation via Y translation
    const translateY = interpolate(
      scrollX.value,
      inputRange,
      [ITEM_SIZE / 3, 0, ITEM_SIZE / 3]
    );

    // Fade border outline from transparent to white based on proximity focus
    const borderColor = interpolateColor(
      scrollX.value,
      inputRange,
      ['transparent', '#ffffff', 'transparent']
    );

    return {
      borderColor,
      transform: [{ translateY }],
    };
  });

  return (
    <Animated.View style={[styles.itemContainer, animatedStyle]}>
      <Image source={{ uri: imageUri }} style={styles.itemImage} />
    </Animated.View>
  );
};

export default function CircularSlider() {
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollX = useSharedValue(0);

  // High performance UI thread scroll frame handler operating at 60fps
  const onScroll = useAnimatedScrollHandler({
    onScroll: (event) => {
      // Convert raw pixel dimensions offset coordinates directly into index values
      const rawIndex = event.contentOffset.x / ITEM_TOTAL_SIZE;

      // Prevent negative indexes or bounding leaks during momentum spring animations
      const clampedIndex = clamp(rawIndex, 0, IMAGES.length - 1);
      scrollX.value = clampedIndex;

      const nextActiveIndex = Math.round(clampedIndex);
      if (activeIndex !== nextActiveIndex) {
        runOnJS(setActiveIndex)(nextActiveIndex);
      }
    },
  });

  return (
    <View style={styles.container}>
      {/* Morphing Cross-fade Backdrop System */}
      <View style={StyleSheet.absoluteFillObject}>
        <Animated.Image
          key={`bg-${activeIndex}`}
          source={{ uri: IMAGES[activeIndex] }}
          style={StyleSheet.absoluteFillObject}
          blurRadius={50}
          entering={FadeIn.duration(500)}
          exiting={FadeOut.duration(500)}
        />
        {/* Dark overlay backdrop layer tint context */}
        <View style={[StyleSheet.absoluteFillObject, styles.overlayTint]} />
      </View>

      {/* Curved Carousel FlatList Element */}
      <Animated.FlatList
        data={IMAGES}
        keyExtractor={(_, index) => index.toString()}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={ITEM_TOTAL_SIZE}
        decelerationRate="fast"
        scrollEventThrottle={16} // Target 1000ms / 60fps frame delta
        onScroll={onScroll}
        style={styles.flatListContainer}
        contentContainerStyle={styles.flatListContent}
        renderItem={({ item, index }) => (
          <CarouselItem imageUri={item} index={index} scrollX={scrollX} />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'flex-end',
  },
  overlayTint: {
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  flatListContainer: {
    flexGrow: 0,
    height: ITEM_SIZE * 2,
  },
  flatListContent: {
    alignItems: 'center',
    gap: SPACING,
    // Balanced horizontal centering spacing pad math calculations
    paddingHorizontal: (width - ITEM_SIZE) / 2,
  },
  itemContainer: {
    width: ITEM_SIZE,
    height: ITEM_SIZE,
    borderRadius: ITEM_SIZE / 2,
    borderWidth: 4,
    overflow: 'hidden',
    backgroundColor: '#1c1c1e',
  },
  itemImage: {
    flex: 1,
    resizeMode: 'cover',
  },
});
