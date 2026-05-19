import React, { useCallback } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  interpolate,
  Extrapolation,
  withSpring,
  withDecay,
  runOnJS,
  SharedValue,
} from 'react-native-reanimated';
import { Smartphone, Shield, Layers, Server, Globe, Zap, Cpu, Code, Database } from 'lucide-react-native';
import { SPRINGS } from '@/src/theme/springs';

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get('window');

// ─────────────────────────────────────────────────────────────────────────────
// Constants & Configuration
// ─────────────────────────────────────────────────────────────────────────────

const ITEM_HEIGHT = 100;
const SPACING = 20;
const FULL_ITEM_SIZE = ITEM_HEIGHT + SPACING;

// The cylinder radius — defines how "deep" the wheel is
const RADIUS = SCREEN_HEIGHT * 0.45;
// How many radians the items spread across (tighter = more curved)
const VISUAL_ARC = Math.PI / 2.5;

const DATA = [
  { id: '1', title: 'Mobile Dev', color: '#EF4444', icon: Smartphone },
  { id: '2', title: 'Security', color: '#F97316', icon: Shield },
  { id: '3', title: 'UI / UX', color: '#EAB308', icon: Layers },
  { id: '4', title: 'Backend', color: '#84CC16', icon: Server },
  { id: '5', title: 'Web Apps', color: '#22C55E', icon: Globe },
  { id: '6', title: 'Performance', color: '#10B981', icon: Zap },
  { id: '7', title: 'Hardware', color: '#06B6D4', icon: Cpu },
  { id: '8', title: 'Architecture', color: '#3B82F6', icon: Code },
  { id: '9', title: 'Databases', color: '#6366F1', icon: Database },
];

// ─────────────────────────────────────────────────────────────────────────────
// 1. ArcBackground — Stabilized background arc
// ─────────────────────────────────────────────────────────────────────────────

const ArcBackground = React.memo(() => (
  <View style={styles.arcBackground} />
));

ArcBackground.displayName = 'ArcBackground';

// ─────────────────────────────────────────────────────────────────────────────
// 2. ArcCarouselItem — The Cylindrical Projection Engine
// ─────────────────────────────────────────────────────────────────────────────

interface ArcCarouselItemProps {
  index: number;
  scrollOffset: SharedValue<number>;
  item: typeof DATA[0];
}

const ArcCarouselItem = React.memo(({ index, scrollOffset, item }: ArcCarouselItemProps) => {
  const animatedStyle = useAnimatedStyle(() => {
    // 1. Calculate relative position (-1 to 1 range typically)
    const relativePosition = (index * FULL_ITEM_SIZE - scrollOffset.value) / FULL_ITEM_SIZE;

    // 2. Map position to theta (angle on the cylinder)
    const theta = relativePosition * 0.4; // Constant defines the "wrap" intensity

    // 3. Cylindrical Projection (Orbital Positioning)
    // translateY is the primary scroll axis, mapped via sin for perspective compression
    const translateY = RADIUS * Math.sin(theta);
    // translateX creates the horizontal "bowing" arc effect
    const translateX = -RADIUS * (1 - Math.cos(theta)) * 0.8;

    // 4. Visual Intensity / Culling
    // If the item is rotated too far back, hide it
    const opacity = interpolate(
      Math.abs(theta),
      [0, 1.2, 1.5],
      [1, 0.4, 0],
      Extrapolation.CLAMP
    );

    const scale = interpolate(
      Math.abs(theta),
      [0, 1.5],
      [1, 0.7],
      Extrapolation.CLAMP
    );

    return {
      opacity,
      transform: [
        { perspective: 1000 },
        { translateY },
        { translateX },
        { scale },
        // VERTICAL WRAPPING: The card tilts around its X-axis based on its position on the drum
        { rotateX: `${-theta * 1.1}rad` },
        // DEPTH: Subtle Y-rotation to enhance the side-arc feel
        { rotateY: `${-theta * 0.4}rad` },
      ],
    };
  });

  return (
    <Animated.View style={[styles.cardWrapper, animatedStyle]}>
      <View style={[styles.card, { backgroundColor: item.color }]}>
        <View style={styles.cardContent}>
          <Text style={styles.cardNumber}>0{index + 1}</Text>
          <View style={styles.textContainer}>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.cardSubtitle}>Orbital Tier 0{index + 1}</Text>
          </View>
          <View style={styles.iconContainer}>
            <item.icon color="rgba(255,255,255,0.9)" size={24} />
          </View>
        </View>
      </View>
    </Animated.View>
  );
});

ArcCarouselItem.displayName = 'ArcCarouselItem';

// ─────────────────────────────────────────────────────────────────────────────
// 3. ArcCarousel — Gesture-Driven Rotating Wheel
// ─────────────────────────────────────────────────────────────────────────────

export const ArcCarousel = () => {
  const scrollOffset = useSharedValue(0);
  const context = useSharedValue(0);

  const snapToNearest = useCallback(() => {
    'worklet';
    const nearestIndex = Math.round(scrollOffset.value / FULL_ITEM_SIZE);
    const clampedIndex = Math.max(0, Math.min(DATA.length - 1, nearestIndex));
    scrollOffset.value = withSpring(clampedIndex * FULL_ITEM_SIZE, SPRINGS.snappy);
  }, [scrollOffset]);

  const gesture = Gesture.Pan()
    .onBegin(() => {
      'worklet';
      context.value = scrollOffset.value;
    })
    .onUpdate((event) => {
      'worklet';
      // Vertical drag drives the orbital rotation
      scrollOffset.value = context.value - event.translationY;
    })
    .onEnd((event) => {
      'worklet';
      // Decelerate naturally then snap to the nearest card
      scrollOffset.value = withDecay({
        velocity: -event.velocityY,
        clamp: [0, (DATA.length - 1) * FULL_ITEM_SIZE],
      }, (finished) => {
        if (finished) {
          snapToNearest();
        }
      });
    });

  const paginationStyle = useAnimatedStyle(() => {
    const activeIndex = scrollOffset.value / FULL_ITEM_SIZE;
    return {
      transform: [{ translateY: withSpring(activeIndex * 20, SPRINGS.snappy) }],
    };
  });

  return (
    <View style={styles.container}>
      <ArcBackground />

      {/* Pagination Track */}
      <View style={styles.paginationTrack}>
        {DATA.map((_, i) => (
          <View key={i} style={styles.paginationTick} />
        ))}
        <Animated.View style={[styles.activeIndicator, paginationStyle]} />
      </View>

      <GestureDetector gesture={gesture}>
        <View style={styles.wheelContainer}>
          {DATA.map((item, index) => (
            <ArcCarouselItem
              key={item.id}
              index={index}
              scrollOffset={scrollOffset}
              item={item}
            />
          ))}
        </View>
      </GestureDetector>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A12',
  },
  arcBackground: {
    position: 'absolute',
    left: -SCREEN_HEIGHT * 0.45 + 80,
    top: SCREEN_HEIGHT / 2 - SCREEN_HEIGHT * 0.45,
    width: SCREEN_HEIGHT * 0.45,
    height: SCREEN_HEIGHT * 0.9,
    borderRadius: SCREEN_HEIGHT * 0.45,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.03)',
    zIndex: 0,
  },
  paginationTrack: {
    position: 'absolute',
    left: 24,
    top: SCREEN_HEIGHT / 2 - (DATA.length * 20) / 2,
    zIndex: 10,
  },
  paginationTick: {
    width: 6,
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.1)',
    marginBottom: 18,
  },
  activeIndicator: {
    position: 'absolute',
    left: 0,
    top: -4,
    width: 14,
    height: 10,
    backgroundColor: '#7C3AED',
    borderRadius: 5,
  },
  wheelContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardWrapper: {
    position: 'absolute',
    height: ITEM_HEIGHT,
    width: SCREEN_WIDTH,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    width: SCREEN_WIDTH * 0.82,
    height: '100%',
    borderRadius: 28,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 15 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 15,
  },
  cardContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 28,
  },
  cardNumber: {
    fontSize: 56,
    fontFamily: 'SpaceMono',
    fontWeight: '900',
    color: 'rgba(255,255,255,0.08)',
    position: 'absolute',
    right: 16,
    top: -12,
  },
  textContainer: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: 'white',
    letterSpacing: -0.5,
  },
  cardSubtitle: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.6)',
    marginTop: 2,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  iconContainer: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  }
});

export default ArcCarousel;
