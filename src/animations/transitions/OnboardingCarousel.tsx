import React, { useRef } from 'react';
import { StyleSheet, Text, View, useWindowDimensions, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedScrollHandler,
  useAnimatedRef,
  useAnimatedStyle,
  interpolate,
  Extrapolation,
  withSpring,
  withTiming,
  useAnimatedReaction,
  runOnJS,
  SharedValue,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

// ─── Constants & Data ────────────────────────────────────────────────────────
const BACKGROUND_COLOR = '#FCF9F2'; // Vintage premium warm ivory
const ACCENT_COLOR = '#EF8E52'; // Vibrant sunset orange
const TEXT_COLOR = '#1A1D26'; // Deep charcoal

interface SlideItem {
  id: string;
  image: string;
  title: string;
  text: string;
}

const SLIDES: SlideItem[] = [
  {
    id: '1',
    image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800',
    title: 'Precision Threading',
    text: 'Leverage complete declarative visual states built strictly with Reanimated worklets on the native UI thread.',
  },
  {
    id: '2',
    image: 'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?w=800',
    title: 'Fluid Interactions',
    text: 'Every gesture and dynamic movement responds instantly with zero JS-bridge overhead for a native-grade feel.',
  },
  {
    id: '3',
    image: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800',
    title: 'Stunning Visuals',
    text: 'Personalise your visual showcases with curated layout transitions and gorgeous spring simulations.',
  },
];

// ─── Custom Morphing Button Component ─────────────────────────────────────────
type CustomButtonProps = {
  flatListRef: any;
  flatListIndex: SharedValue<number>;
  dataLength: number;
};

const CustomButton = ({ flatListRef, flatListIndex, dataLength }: CustomButtonProps) => {
  const navigation = useNavigation();

  const buttonAnimationStyle = useAnimatedStyle(() => {
    const isLast = flatListIndex.value === dataLength - 1;
    return {
      width: isLast ? withSpring(150, { damping: 15 }) : withSpring(64, { damping: 15 }),
      height: 64,
    };
  });

  const arrowAnimationStyle = useAnimatedStyle(() => {
    const isLast = flatListIndex.value === dataLength - 1;
    return {
      opacity: isLast ? withTiming(0, { duration: 150 }) : withTiming(1, { duration: 150 }),
      transform: [
        {
          translateX: isLast ? withTiming(100, { duration: 200 }) : withTiming(0, { duration: 200 }),
        },
      ],
    };
  });

  const textAnimationStyle = useAnimatedStyle(() => {
    const isLast = flatListIndex.value === dataLength - 1;
    return {
      opacity: isLast ? withTiming(1, { duration: 200 }) : withTiming(0, { duration: 150 }),
      transform: [
        {
          translateX: isLast ? withTiming(0, { duration: 250 }) : withTiming(-80, { duration: 200 }),
        },
      ],
    };
  });

  const handlePress = () => {
    if (flatListIndex.value < dataLength - 1) {
      flatListRef.current?.scrollToIndex({ index: flatListIndex.value + 1 });
    } else {
      if (navigation.canGoBack()) {
        navigation.goBack();
      }
    }
  };

  return (
    <Pressable onPress={handlePress}>
      <Animated.View style={[styles.buttonContainer, buttonAnimationStyle]}>
        <Animated.Text style={[styles.textButton, textAnimationStyle]}>
          Get Started
        </Animated.Text>
        <Animated.View style={[styles.arrowWrapper, arrowAnimationStyle]}>
          <Feather name="arrow-right" size={24} color="#FFFFFF" />
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
};

// ─── Pagination Dots ──────────────────────────────────────────────────────────
type PaginationProps = {
  data: SlideItem[];
  x: SharedValue<number>;
  screenWidth: number;
};

const Pagination = ({ data, x, screenWidth }: PaginationProps) => {
  return (
    <View style={styles.paginationContainer}>
      {data.map((_, i) => {
        // Render each dot with inline Animated.View inside mapping
        const animatedDotStyle = useAnimatedStyle(() => {
          const widthAnimation = interpolate(
            x.value,
            [(i - 1) * screenWidth, i * screenWidth, (i + 1) * screenWidth],
            [10, 24, 10],
            Extrapolation.CLAMP
          );
          const opacityAnimation = interpolate(
            x.value,
            [(i - 1) * screenWidth, i * screenWidth, (i + 1) * screenWidth],
            [0.4, 1, 0.4],
            Extrapolation.CLAMP
          );
          return {
            width: widthAnimation,
            opacity: opacityAnimation,
          };
        });

        return (
          <Animated.View
            key={i}
            style={[styles.dots, animatedDotStyle]}
          />
        );
      })}
    </View>
  );
};

// ─── RenderItem Component to conform with React Hook Rules ───────────────────
type SlideItemProps = {
  item: SlideItem;
  index: number;
  x: SharedValue<number>;
  SCREEN_WIDTH: number;
};

const SlideItemComponent: React.FC<SlideItemProps> = React.memo(({
  item,
  index,
  x,
  SCREEN_WIDTH,
}) => {
  // Parallax stagger effect on illustrations
  const imageAnimationStyle = useAnimatedStyle(() => {
    const opacityAnimation = interpolate(
      x.value,
      [
        (index - 1) * SCREEN_WIDTH,
        index * SCREEN_WIDTH,
        (index + 1) * SCREEN_WIDTH,
      ],
      [0, 1, 0],
      Extrapolation.CLAMP
    );
    const translateYAnimation = interpolate(
      x.value,
      [
        (index - 1) * SCREEN_WIDTH,
        index * SCREEN_WIDTH,
        (index + 1) * SCREEN_WIDTH,
      ],
      [80, 0, 80],
      Extrapolation.CLAMP
    );
    const scaleAnimation = interpolate(
      x.value,
      [
        (index - 1) * SCREEN_WIDTH,
        index * SCREEN_WIDTH,
        (index + 1) * SCREEN_WIDTH,
      ],
      [0.85, 1, 0.85],
      Extrapolation.CLAMP
    );

    return {
      opacity: opacityAnimation,
      width: SCREEN_WIDTH * 0.78,
      height: SCREEN_WIDTH * 0.78,
      transform: [{ translateY: translateYAnimation }, { scale: scaleAnimation }],
    };
  });

  // Content entry fade & float up
  const textAnimationStyle = useAnimatedStyle(() => {
    const opacityAnimation = interpolate(
      x.value,
      [
        (index - 1) * SCREEN_WIDTH,
        index * SCREEN_WIDTH,
        (index + 1) * SCREEN_WIDTH,
      ],
      [0, 1, 0],
      Extrapolation.CLAMP
    );
    const translateYAnimation = interpolate(
      x.value,
      [
        (index - 1) * SCREEN_WIDTH,
        index * SCREEN_WIDTH,
        (index + 1) * SCREEN_WIDTH,
      ],
      [60, 0, 60],
      Extrapolation.CLAMP
    );

    return {
      opacity: opacityAnimation,
      transform: [{ translateY: translateYAnimation }],
    };
  });

  return (
    <View style={[styles.itemContainer, { width: SCREEN_WIDTH }]}>
      <View style={styles.artworkShadow}>
        <Animated.Image
          source={{ uri: item.image }}
          style={[styles.itemImage, imageAnimationStyle]}
          resizeMode="cover"
        />
      </View>
      <Animated.View style={[styles.textBlock, textAnimationStyle]}>
        <Text style={styles.itemTitle}>{item.title}</Text>
        <Text style={styles.itemText}>{item.text}</Text>
      </Animated.View>
    </View>
  );
});

// ─── Main Onboarding Screen Component ─────────────────────────────────────────
export default function OnboardingCarousel() {
  const { width: SCREEN_WIDTH } = useWindowDimensions();
  const flatListRef = useAnimatedRef<Animated.FlatList<any>>();
  const x = useSharedValue(0);
  const flatListIndex = useSharedValue(0);

  const onScroll = useAnimatedScrollHandler({
    onScroll: (event) => {
      x.value = event.contentOffset.x;
    },
  });

  // Track the active slide index to drive button width morph
  useAnimatedReaction(
    () => Math.round(x.value / SCREEN_WIDTH),
    (cur, prev) => {
      if (cur !== prev) {
        flatListIndex.value = cur;
      }
    }
  );

  const renderItem = ({ item, index }: { item: SlideItem; index: number }) => {
    return (
      <SlideItemComponent
        item={item}
        index={index}
        x={x}
        SCREEN_WIDTH={SCREEN_WIDTH}
      />
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <Animated.FlatList
        ref={flatListRef}
        onScroll={onScroll}
        data={SLIDES}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        scrollEventThrottle={16}
        horizontal
        bounces={false}
        pagingEnabled
        showsHorizontalScrollIndicator={false}
      />
      <View style={styles.bottomContainer}>
        <Pagination data={SLIDES} x={x} screenWidth={SCREEN_WIDTH} />
        <CustomButton
          flatListRef={flatListRef}
          flatListIndex={flatListIndex}
          dataLength={SLIDES.length}
        />
      </View>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BACKGROUND_COLOR,
  },
  itemContainer: {
    flex: 1,
    justifyContent: 'space-evenly',
    alignItems: 'center',
    paddingBottom: 40,
  },
  artworkShadow: {
    shadowColor: '#1A1D26',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 8,
  },
  itemImage: {
    borderRadius: 36,
  },
  textBlock: {
    alignItems: 'center',
    paddingHorizontal: 32,
    gap: 12,
  },
  itemTitle: {
    textAlign: 'center',
    fontSize: 26,
    fontWeight: '900',
    color: TEXT_COLOR,
    letterSpacing: -0.5,
  },
  itemText: {
    textAlign: 'center',
    color: '#4B4E56',
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '500',
  },
  bottomContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 24,
    paddingBottom: 36,
  },

  // Button
  buttonContainer: {
    backgroundColor: ACCENT_COLOR,
    borderRadius: 100,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    shadowColor: ACCENT_COLOR,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
  },
  arrowWrapper: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  textButton: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    position: 'absolute',
  },

  // Pagination
  paginationContainer: {
    flexDirection: 'row',
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  dots: {
    height: 10,
    backgroundColor: ACCENT_COLOR,
    borderRadius: 5,
  },
});
