import * as React from 'react';
import {
  View,
  Text,
  Dimensions,
  StyleSheet,
  StatusBar,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useAnimatedScrollHandler,
} from 'react-native-reanimated';
import { Image } from 'expo-image';
import BottomSheet, { BottomSheetScrollView } from '@gorhom/bottom-sheet';

const { width, height } = Dimensions.get('window');

// Item dimensions configuration
const ITEM_WIDTH = width;
const ITEM_HEIGHT = height * 0.75;

// Data setup
const images = [
  'https://static.zara.net/photos///2020/I/1/1/p/6543/610/091/2/w/2460/6543610091_1_1_1.jpg?ts=1606727905128',
  'https://static.zara.net/photos///2020/I/1/1/p/6543/610/091/2/w/2460/6543610091_2_1_1.jpg?ts=1606727908993',
  'https://static.zara.net/photos///2020/I/1/1/p/6543/610/091/2/w/2460/6543610091_2_2_1.jpg?ts=1606727889015',
  'https://static.zara.net/photos///2020/I/1/1/p/6543/610/091/2/w/2460/6543610091_2_3_1.jpg?ts=1606727896369',
  'https://static.zara.net/photos///2020/I/1/1/p/6543/610/091/2/w/2460/6543610091_2_4_1.jpg?ts=1606727898445',
];

const product = {
  title: 'SOFT LEATHER LOAFERS',
  description: [
    'Leather loafers available in various colours.',
    'Soft design.',
    'Penny strap at the vamp.',
    'Flexible sole.',
  ],
  price: '29.99£',
};

// Pagination metrics
const DOT_SIZE = 8;
const DOT_SPACING = 8;
const DOT_INDICATOR_SIZE = DOT_SIZE + DOT_SPACING;

export default function ZaraCarousel() {
  const scrollY = useSharedValue(0);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  const indicatorStyle = useAnimatedStyle(() => {
    const translateY = (scrollY.value / ITEM_HEIGHT) * DOT_INDICATOR_SIZE;
    return {
      transform: [{ translateY }],
    };
  });

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      
      {/* Wrap FlatList in view with hidden overflow to maintain aspect ratio */}
      <View style={styles.carouselContainer}>
        <Animated.FlatList
          data={images}
          keyExtractor={(_, index) => index.toString()}
          snapToInterval={ITEM_HEIGHT}
          decelerationRate="fast"
          showsVerticalScrollIndicator={false}
          bounces={false}
          onScroll={scrollHandler}
          scrollEventThrottle={16}
          renderItem={({ item }) => {
            return (
              <View style={styles.imageWrapper}>
                <Image
                  source={{ uri: item }}
                  style={styles.image}
                  contentFit="cover"
                />
              </View>
            );
          }}
        />
        
        {/* Custom Pagination Overlay */}
        <View style={styles.pagination}>
          {images.map((_, index) => (
            <View key={index} style={styles.dot} />
          ))}
          
          {/* Animated Indicator Circle that moves over the dots */}
          <Animated.View style={[styles.dotIndicator, indicatorStyle]} />
        </View>
      </View>

      {/* Bottom Sheet Implementation */}
      <BottomSheet
        index={0}
        snapPoints={[height - ITEM_HEIGHT, height]}
        backgroundStyle={styles.bottomSheetBg}
        handleIndicatorStyle={styles.bottomSheetHandle}
      >
        <BottomSheetScrollView
          contentContainerStyle={styles.bottomSheetContent}
        >
          <Text style={styles.price}>{product.price}</Text>
          <View style={styles.titleContainer}>
            <Text style={styles.title}>{product.title}</Text>
          </View>
          
          <View style={styles.descriptionContainer}>
            {product.description.map((text, index) => (
              <Text key={index} style={styles.descriptionText}>
                {text}
              </Text>
            ))}
          </View>
        </BottomSheetScrollView>
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  carouselContainer: {
    height: ITEM_HEIGHT,
    overflow: 'hidden',
    position: 'relative',
  },
  imageWrapper: {
    width: ITEM_WIDTH,
    height: ITEM_HEIGHT,
  },
  image: {
    width: ITEM_WIDTH,
    height: ITEM_HEIGHT,
  },
  pagination: {
    position: 'absolute',
    top: ITEM_HEIGHT / 2 - (images.length * DOT_INDICATOR_SIZE) / 2,
    left: 20,
  },
  dot: {
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: DOT_SIZE / 2,
    backgroundColor: '#E2E8F0',
    marginBottom: DOT_SPACING,
  },
  dotIndicator: {
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: DOT_SIZE / 2,
    borderWidth: 1.5,
    borderColor: '#0F172A',
    position: 'absolute',
    top: 0,
    left: 0,
  },
  bottomSheetBg: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  bottomSheetHandle: {
    backgroundColor: '#CBD5E1',
    width: 40,
  },
  bottomSheetContent: {
    padding: 24,
    paddingBottom: 40,
  },
  price: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
  },
  titleContainer: {
    marginVertical: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.5,
  },
  descriptionContainer: {
    marginTop: 8,
  },
  descriptionText: {
    marginBottom: 8,
    lineHeight: 22,
    fontSize: 14,
    color: '#475569',
    fontWeight: '500',
  },
});
