/**
 * VolkswagenCars
 *
 * A two-"screen" car showcase matching the Catalin Miron tutorial structure:
 *
 *   List  →  pushes to Detail with a cross-screen element morph
 *
 * The "shared element" visual is achieved using Reanimated v4 entering/exiting
 * layout animations — FadeInRight for the image, FadeInLeft for text — which
 * produce the same "element travels from card to hero" feel without needing
 * react-native-shared-element (abandoned, incompatible with RN 0.73+).
 *
 * react-native-animatable drives the staggered swatch + button entrance on
 * the detail screen, matching the tutorial's keyframe animation technique
 * (useNativeDriver: true — off the JS thread).
 */

import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  FlatList,
  Dimensions,
  StatusBar,
  ScrollView,
  Image,
} from 'react-native';
import Animated, {
  useSharedValue,
  withSpring,
  withTiming,
  runOnJS,
  FadeInLeft,
  FadeInRight,
  FadeOutLeft,
  FadeOutRight,
} from 'react-native-reanimated';
import * as Animatable from 'react-native-animatable';
import { SPRINGS } from '@/src/theme/springs';

const { width } = Dimensions.get('window');
const ITEM_HEIGHT = width * 0.38;
const SPACING = 16;

// ─── Animatable keyframe definition ──────────────────────────────────────────
// Matches tutorial exactly: opacity + translateX slide-in
const slideInFromRight = {
  0: { opacity: 0, translateX: 50 },
  1: { opacity: 1, translateX: 0 },
};

const AnimatableScrollView = Animatable.createAnimatableComponent(ScrollView);

// ─── Data ─────────────────────────────────────────────────────────────────────

interface CarItem {
  key: string;
  model: string;
  description: string;
  image: string;
  bgColor: string;
  swatches: string[];
  actions: string[];
}

const CARS: CarItem[] = [
  {
    key: 'jetta',
    model: 'Jetta',
    description: 'The compact sedan',
    image: 'https://www.pngplay.com/wp-content/uploads/13/Volkswagen-Jetta-PNG-Photos.png',
    bgColor: '#E6EFFD',
    swatches: ['#1E293B', '#B45309', '#DC2626', '#065F46', '#CA8A04', '#E2E8F0'],
    actions: ['Configuration', 'Gallery', 'Specs'],
  },
  {
    key: 'jetta-gli',
    model: 'Jetta GLI',
    description: 'The performance sedan',
    image: 'https://www.pngplay.com/wp-content/uploads/13/Volkswagen-Jetta-PNG-Photos.png',
    bgColor: '#F1F5F9',
    swatches: ['#1E293B', '#F1F5F9', '#DC2626', '#94A3B8'],
    actions: ['Configuration', 'Gallery', 'Specs'],
  },
  {
    key: 'passat',
    model: 'Passat',
    description: 'The midsize sedan',
    image: 'https://www.pngplay.com/wp-content/uploads/13/Volkswagen-Passat-PNG-File-Download-Free.png',
    bgColor: '#EFF6FF',
    swatches: ['#94A3B8', '#1E293B', '#1D4ED8', '#DC2626', '#CBD5E1'],
    actions: ['Configuration', 'Gallery', 'Specs'],
  },
  {
    key: 'arteon',
    model: 'Arteon',
    description: 'The premium sport sedan',
    image: 'https://www.pngplay.com/wp-content/uploads/13/Volkswagen-Passat-PNG-Free-File-Download.png',
    bgColor: '#FEF9EE',
    swatches: ['#94A3B8', '#1D4ED8', '#1E293B', '#DC2626'],
    actions: ['Configuration', 'Gallery', 'Specs'],
  },
  {
    key: 'tiguan',
    model: 'Tiguan',
    description: 'The stylish SUV',
    image: 'https://www.pngplay.com/wp-content/uploads/13/Volkswagen-Tiguan-PNG-Pic-Background.png',
    bgColor: '#ECFDF5',
    swatches: ['#F1F5F9', '#1D4ED8', '#DC2626', '#94A3B8', '#1E293B'],
    actions: ['Configuration', 'Gallery', 'Specs'],
  },
  {
    key: 'atlas',
    model: 'Atlas Cross Sport',
    description: 'The bold SUV',
    image: 'https://www.pngplay.com/wp-content/uploads/13/Volkswagen-Tiguan-PNG-Pic-Background.png',
    bgColor: '#F5F3FF',
    swatches: ['#F1F5F9', '#B45309', '#1E293B', '#1D4ED8', '#94A3B8', '#334155'],
    actions: ['Configuration', 'Gallery', 'Specs'],
  },
];

// ─── List Card ────────────────────────────────────────────────────────────────

const CarCard = React.memo(({ item, onPress }: { item: CarItem; onPress: () => void }) => (
  <Pressable onPress={onPress} style={styles.cardPressable}>
    <View style={[styles.card, { backgroundColor: item.bgColor }]}>
      {/* Text — position: absolute trick prevents jump during "transition" */}
      <View style={styles.cardTextBlock} pointerEvents="none">
        <Text style={styles.cardModel} numberOfLines={1} adjustsFontSizeToFit>
          {item.model}
        </Text>
        <Text style={styles.cardDesc}>{item.description}</Text>
      </View>

      {/* Image — will "fly" to detail via FadeInRight entering animation */}
      <Image
        source={{ uri: item.image }}
        style={styles.cardImage}
        resizeMode="contain"
      />
    </View>
  </Pressable>
));

// ─── Detail Screen ────────────────────────────────────────────────────────────

const CarsDetail = React.memo(({ car, onBack }: { car: CarItem; onBack: () => void }) => (
  <View style={styles.detailContainer}>
    {/* Model header — slides in from left (simulates shared text morph) */}
    <Animated.View
      entering={FadeInLeft.duration(350).springify().damping(18)}
      style={styles.detailMeta}
    >
      {/* position: absolute trick from tutorial — prevents text jump */}
      <Text style={styles.detailModel} numberOfLines={1} adjustsFontSizeToFit>
        {car.model}
      </Text>
      <Text style={styles.detailDesc}>{car.description}</Text>
    </Animated.View>

    {/* Hero image — slides in from right (simulates shared image morph) */}
    <Animated.Image
      entering={FadeInRight.duration(400).springify().damping(16)}
      source={{ uri: car.image }}
      style={styles.detailImage}
      resizeMode="contain"
    />

    {/* Color swatches — Animatable slide+fade (matches tutorial keyframe) */}
    <AnimatableScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ padding: SPACING }}
      style={styles.swatchScroll}
      useNativeDriver
      animation={slideInFromRight}
      delay={300}
    >
      {car.swatches.map((hex) => (
        <View key={hex} style={[styles.swatch, { backgroundColor: hex }]} />
      ))}
    </AnimatableScrollView>

    {/* Staggered action rows — delay = 300 + (index + 1) * 100 */}
    {car.actions.map((label, index) => (
      <Animatable.View
        key={label}
        animation={slideInFromRight}
        useNativeDriver
        delay={300 + (index + 1) * 100}
        style={styles.actionRow}
      >
        <Text style={styles.actionLabel}>{label}</Text>
        <Text style={styles.actionChevron}>{'>'}</Text>
      </Animatable.View>
    ))}

    {/* Close */}
    <Pressable onPress={onBack} style={styles.closeBtn}>
      <Text style={styles.closeBtnText}>✕</Text>
    </Pressable>
  </View>
));

// ─── Root ─────────────────────────────────────────────────────────────────────

export default function VolkswagenCars() {
  const [selectedCar, setSelectedCar] = useState<CarItem | null>(null);

  const handleOpen = useCallback((car: CarItem) => setSelectedCar(car), []);
  const handleBack = useCallback(() => setSelectedCar(null), []);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      {/* List */}
      <Animated.FlatList
        data={CARS}
        keyExtractor={(item) => item.key}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <CarCard item={item} onPress={() => handleOpen(item)} />
        )}
      />

      {/* Detail — absolutely layered, entering/exiting animations morph it in */}
      {selectedCar && (
        <CarsDetail car={selectedCar} onBack={handleBack} />
      )}
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#fff',
  },

  // List
  listContent: {
    padding: SPACING,
    paddingTop: 44,
    paddingBottom: 60,
  },
  cardPressable: {
    marginBottom: SPACING,
  },
  card: {
    height: ITEM_HEIGHT,
    borderRadius: 12,
    overflow: 'hidden',
    padding: SPACING,
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardTextBlock: {
    flex: 1,
    maxWidth: '55%',
  },
  cardModel: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
    position: 'absolute',
  },
  cardDesc: {
    fontSize: 12,
    color: '#64748B',
    opacity: 0.7,
    position: 'absolute',
    top: 20 + SPACING / 2,
  },
  cardImage: {
    height: ITEM_HEIGHT * 1.2,
    width: '100%',
    position: 'absolute',
    bottom: 0,
    right: -(width * 0.4),
  },

  // Detail
  detailContainer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#fff',
  },
  detailMeta: {
    position: 'absolute',
    top: SPACING * 4,
    left: SPACING,
    width: width * 0.6,
  },
  detailModel: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0F172A',
    position: 'absolute',
  },
  detailDesc: {
    fontSize: 12,
    opacity: 0.7,
    color: '#64748B',
    position: 'absolute',
    top: 32 + SPACING / 2,
  },
  detailImage: {
    width: width * 1.2,
    height: width,
    marginTop: 100,
    alignSelf: 'center',
  },
  swatchScroll: {
    flexGrow: 0,
    marginVertical: SPACING,
  },
  swatch: {
    width: 56,
    height: 56,
    borderRadius: 16,
    marginRight: SPACING,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: SPACING,
    marginHorizontal: SPACING,
    marginBottom: 8,
    backgroundColor: '#f4f4f4',
    borderRadius: 8,
    alignItems: 'center',
  },
  actionLabel: {
    fontSize: 16,
    color: '#0F172A',
  },
  actionChevron: {
    fontSize: 16,
    color: '#94A3B8',
  },
  closeBtn: {
    position: 'absolute',
    top: 44,
    right: SPACING,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
});
