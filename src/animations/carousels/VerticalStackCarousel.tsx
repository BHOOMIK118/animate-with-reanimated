import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useAnimatedStyle,
  interpolate,
  Extrapolation,
  SharedValue,
} from 'react-native-reanimated';
import { GestureDetector } from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';
import { useSnapCarousel } from '@/src/hooks/useSnapCarousel';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const CARD_HEIGHT = 200;
const CARD_WIDTH = SCREEN_WIDTH * 0.8;

const CARDS = [
  { id: '1', color: '#7C3AED', title: 'Deep Purple' },
  { id: '2', color: '#06B6D4', title: 'Ocean Blue' },
  { id: '3', color: '#F59E0B', title: 'Sunset Gold' },
  { id: '4', color: '#EF4444', title: 'Crimson Red' },
  { id: '5', color: '#10B981', title: 'Emerald Green' },
  { id: '6', color: '#6366F1', title: 'Indigo Night' },
];

interface StackCardProps {
  item: typeof CARDS[0];
  index: number;
  activeIndex: SharedValue<number>;
  translateY: SharedValue<number>;
}

const StackCard = React.memo(({ item, index, activeIndex, translateY }: StackCardProps) => {
  const animatedStyle = useAnimatedStyle(() => {
    // Derive a continuous index from the translation for smooth drag tracking
    const continuousIndex = translateY.value / -(CARD_HEIGHT + 12); // 12 is the gap
    // Position relative to the active card:
    //  0: Active card
    //  1, 2: Cards behind (in the background stack)
    // -1: Card swiped away (in the past)
    const position = index - continuousIndex;
    
    // Render culling: only render cards near the active one
    const isVisible = position >= -1 && position <= 3;
    
    // Scale down cards behind the active one
    const scale = interpolate(
      position,
      [-1, 0, 1, 2],
      [1, 1, 0.92, 0.85],
      Extrapolation.CLAMP
    );
    
    // Fade out cards behind, and fade out cards completely swiped away
    const opacity = interpolate(
      position,
      [-1, 0, 1, 2, 3],
      [0, 1, 0.7, 0.4, 0],
      Extrapolation.CLAMP
    );

    // Subtle elevation/shadow effect
    const elevation = interpolate(
      position,
      [-1, 0, 1, 2],
      [12, 12, 6, 2],
      Extrapolation.CLAMP
    );

    // Active card tracks perfectly off-screen when swiped up
    // Cards behind peek out from the bottom (16, 32...)
    const offsetY = interpolate(
      position,
      [-1, 0, 1, 2],
      [-(CARD_HEIGHT + 12), 0, 16, 32],
      Extrapolation.EXTEND
    );

    // 3D Peel effect for swiped away card
    const rotateX = interpolate(
      position,
      [-1, 0, 1],
      [15, 0, 0],
      Extrapolation.CLAMP
    );

    return {
      opacity,
      display: isVisible ? 'flex' : 'none',
      transform: [
        { translateY: offsetY },
        { scale },
        { rotateX: `${rotateX}deg` },
      ],
      zIndex: CARDS.length - index,
      elevation,
    };
  });

  return (
    <Animated.View
      style={[
        styles.card,
        { backgroundColor: item.color },
        animatedStyle,
      ]}
    >
      <View style={styles.cardContent}>
        <Text style={styles.cardId}>#{item.id}</Text>
        <Text style={styles.cardTitle}>{item.title}</Text>
      </View>
    </Animated.View>
  );
});

export const VerticalStackCarousel = React.memo(() => {
  const { translateY, gesture, activeIndex } = useSnapCarousel({
    itemWidth: CARD_HEIGHT,
    itemCount: CARDS.length,
    gap: 12,
    direction: 'vertical',
    onSnap: (i) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      console.log('Snapped to index:', i);
    },
  });

  return (
    <View style={styles.container}>
      <GestureDetector gesture={gesture}>
        <View style={styles.stackArea}>
          {CARDS.map((item, index) => (
            <StackCard
              key={item.id}
              item={item}
              index={index}
              activeIndex={activeIndex}
              translateY={translateY}
            />
          ))}
        </View>
      </GestureDetector>
      
      <View style={styles.footer}>
        <Text style={styles.footerText}>Drag vertically to switch cards</Text>
      </View>
    </View>
  );
});

VerticalStackCarousel.displayName = 'VerticalStackCarousel';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A12',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stackArea: {
    height: CARD_HEIGHT,
    width: CARD_WIDTH,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    position: 'absolute',
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
  },
  cardContent: {
    flex: 1,
    padding: 24,
    justifyContent: 'space-between',
  },
  cardId: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 16,
    fontWeight: '700',
  },
  cardTitle: {
    color: '#FFF',
    fontSize: 24,
    fontWeight: '800',
  },
  footer: {
    position: 'absolute',
    bottom: 60,
  },
  footerText: {
    color: '#64748B',
    fontSize: 14,
    fontWeight: '500',
  },
});

export default VerticalStackCarousel;
