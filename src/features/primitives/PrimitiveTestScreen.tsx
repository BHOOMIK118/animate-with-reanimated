import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  useWindowDimensions,
} from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { GestureDetector } from 'react-native-gesture-handler';
import { useElasticDrag } from '@/src/hooks/useElasticDrag';
import { useSnapCarousel } from '@/src/hooks/useSnapCarousel';
import { useScrollCollapse } from '@/src/hooks/useScrollCollapse';
import { usePhysicsSpring } from '@/src/hooks/usePhysicsSpring';
import { useScalePress } from '@/src/hooks/useScalePress';

const COLORS = {
  bg: '#0A0A12',
  surface: '#14141F',
  border: '#1E1E2E',
  primary: '#7C3AED',
  accent: '#06B6D4',
  text: '#F1F5F9',
  textDim: '#64748B',
  card1: '#7C3AED',
  card2: '#06B6D4',
  card3: '#F59E0B',
  card4: '#10B981',
  card5: '#F43F5E',
};

const CARD_COLORS = [
  COLORS.card1,
  COLORS.card2,
  COLORS.card3,
  COLORS.card4,
  COLORS.card5,
];
const CARD_LABELS = ['One', 'Two', 'Three', 'Four', 'Five'];

// ─────────────────────────────────────────────────────────────────────────────
// Section 1 — Elastic Drag (useElasticDrag)
// ─────────────────────────────────────────────────────────────────────────────
const DragSection = React.memo(() => {
  const [lastPos, setLastPos] = useState({ x: 0, y: 0 });

  const onRelease = useCallback((x: number, y: number) => {
    setLastPos({ x: Math.round(x), y: Math.round(y) });
  }, []);

  const { gesture, animatedStyle } = useElasticDrag({
    snapBack: true,
    rubberLimit: 120,
    onRelease,
  });

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>① Elastic Drag</Text>
      <Text style={styles.sectionSubtitle}>
        Drag in any direction — rubber-band snaps back
      </Text>
      <View style={styles.dragArena}>
        <GestureDetector gesture={gesture}>
          <Animated.View style={[styles.dragCard, animatedStyle]}>
            <Text style={styles.dragCardText}>Drag me</Text>
          </Animated.View>
        </GestureDetector>
      </View>
      <Text style={styles.debugText}>
        Last release: ({lastPos.x}, {lastPos.y})
      </Text>
    </View>
  );
});
DragSection.displayName = 'DragSection';

// ─────────────────────────────────────────────────────────────────────────────
// Section 2 — Snap Carousel (useSnapCarousel)
// ─────────────────────────────────────────────────────────────────────────────
const CAROUSEL_GAP = 12;

const CarouselSection = React.memo(() => {
  const { width } = useWindowDimensions();
  const ITEM_WIDTH = width - 80;
  const [snappedIndex, setSnappedIndex] = useState(0);

  const { gesture, animatedStyle } = useSnapCarousel({
    itemWidth: ITEM_WIDTH,
    itemCount: 5,
    gap: CAROUSEL_GAP,
    onSnap: setSnappedIndex,
  });

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>② Snap Carousel</Text>
      <Text style={styles.sectionSubtitle}>
        Swipe or fling — velocity drives snap target
      </Text>
      <View style={styles.carouselViewport}>
        <GestureDetector gesture={gesture}>
          <Animated.View style={[styles.carouselTrack, animatedStyle]}>
            {CARD_COLORS.map((color, i) => (
              <View
                key={i}
                style={[
                  styles.carouselCard,
                  { width: ITEM_WIDTH, backgroundColor: color },
                  i < 4 && { marginRight: CAROUSEL_GAP },
                ]}
              >
                <Text style={styles.carouselCardText}>{CARD_LABELS[i]}</Text>
              </View>
            ))}
          </Animated.View>
        </GestureDetector>
      </View>
      <Text style={styles.debugText}>Snapped index: {snappedIndex}</Text>
    </View>
  );
});
CarouselSection.displayName = 'CarouselSection';

// ─────────────────────────────────────────────────────────────────────────────
// Section 3 — Collapsing Header (useScrollCollapse)
// ─────────────────────────────────────────────────────────────────────────────
const DUMMY_ITEMS = Array.from({ length: 30 }, (_, i) => `Item ${i + 1}`);

const CollapseSection = React.memo(() => {
  const { scrollHandler, headerStyle, titleStyle } = useScrollCollapse(180, 56);

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>③ Scroll Collapse</Text>
      <Text style={styles.sectionSubtitle}>
        Scroll the list — header collapses on UI thread only
      </Text>
      <View style={styles.collapseContainer}>
        {/* Sticky animated header */}
        <Animated.View style={[styles.collapseHeader, headerStyle]}>
          <Text style={styles.collapseHeaderLargeTitle}>Animations</Text>
          <Animated.Text style={[styles.collapseHeaderSmallTitle, titleStyle]}>
            Animations
          </Animated.Text>
        </Animated.View>
        {/* Animated scroll list */}
        <Animated.ScrollView
          onScroll={scrollHandler}
          scrollEventThrottle={16}
          style={styles.collapseList}
          contentContainerStyle={{ paddingTop: 180 }}
        >
          {DUMMY_ITEMS.map((item) => (
            <View key={item} style={styles.listItem}>
              <View style={styles.listItemDot} />
              <Text style={styles.listItemText}>{item}</Text>
            </View>
          ))}
        </Animated.ScrollView>
      </View>
    </View>
  );
});
CollapseSection.displayName = 'CollapseSection';

// ─────────────────────────────────────────────────────────────────────────────
// Section 4 — Physics Spring Playground (usePhysicsSpring)
// ─────────────────────────────────────────────────────────────────────────────

interface SliderRowProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
}

const SliderRow = React.memo(
  ({ label, value, min, max, step, onChange }: SliderRowProps) => {
    const dec = () => onChange(Math.max(min, value - step));
    const inc = () => onChange(Math.min(max, value + step));

    return (
      <View style={styles.sliderRow}>
        <Text style={styles.sliderLabel}>
          {label}: <Text style={styles.sliderValue}>{value}</Text>
        </Text>
        <View style={styles.sliderControls}>
          <Pressable onPress={dec} style={styles.sliderBtn}>
            <Text style={styles.sliderBtnText}>−</Text>
          </Pressable>
          <View style={styles.sliderTrack}>
            <View
              style={[
                styles.sliderFill,
                { width: `${((value - min) / (max - min)) * 100}%` },
              ]}
            />
          </View>
          <Pressable onPress={inc} style={styles.sliderBtn}>
            <Text style={styles.sliderBtnText}>+</Text>
          </Pressable>
        </View>
      </View>
    );
  },
);
SliderRow.displayName = 'SliderRow';

const PhysicsSection = React.memo(() => {
  const [target, setTarget] = useState(0);
  const [mass, setMass] = useState(1);
  const [damping, setDamping] = useState(20);
  const [stiffness, setStiffness] = useState(200);
  const { animatedStyle: scaleStyle, onPressIn, onPressOut } = useScalePress();

  const springValue = usePhysicsSpring(target, { mass, damping, stiffness });

  // All shared value reads must happen inside useAnimatedStyle — never during render.
  const ballAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: springValue.value }],
  }));

  const toggle = () => setTarget((t) => (t === 0 ? 80 : 0));

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>④ Physics Spring Playground</Text>
      <Text style={styles.sectionSubtitle}>
        Tune mass / damping / stiffness — see live spring motion
      </Text>

      {/* Animated ball */}
      <View style={styles.ballTrack}>
        <Animated.View style={[styles.ball, ballAnimatedStyle]} />
      </View>

      <SliderRow
        label="mass"
        value={mass}
        min={0.1}
        max={5}
        step={0.1}
        onChange={setMass}
      />
      <SliderRow
        label="damping"
        value={damping}
        min={1}
        max={50}
        step={1}
        onChange={setDamping}
      />
      <SliderRow
        label="stiffness"
        value={stiffness}
        min={10}
        max={500}
        step={10}
        onChange={setStiffness}
      />

      <Pressable onPressIn={onPressIn} onPressOut={onPressOut} onPress={toggle}>
        <Animated.View style={[styles.toggleBtn, scaleStyle]}>
          <Text style={styles.toggleBtnText}>Toggle Spring Target</Text>
        </Animated.View>
      </Pressable>
    </View>
  );
});
PhysicsSection.displayName = 'PhysicsSection';

// ─────────────────────────────────────────────────────────────────────────────
// PrimitiveTestScreen — master regression harness
// ─────────────────────────────────────────────────────────────────────────────
export default function PrimitiveTestScreen() {
  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.screenTitle}>Primitive Test Harness</Text>
      <Text style={styles.screenSubtitle}>Week 2 — All hooks verified</Text>
      <DragSection />
      <CarouselSection />
      <CollapseSection />
      <PhysicsSection />
    </ScrollView>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  content: {
    paddingBottom: 60,
  },
  screenTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.text,
    paddingHorizontal: 20,
    paddingTop: 56,
  },
  screenSubtitle: {
    fontSize: 14,
    color: COLORS.textDim,
    paddingHorizontal: 20,
    marginTop: 4,
    marginBottom: 24,
  },

  // Section
  section: {
    marginBottom: 32,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: COLORS.textDim,
    marginBottom: 16,
  },
  debugText: {
    fontSize: 11,
    color: COLORS.textDim,
    marginTop: 8,
    fontVariant: ['tabular-nums'],
  },

  // ── Drag section ──────────────────────────────────────
  dragArena: {
    height: 200,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dragCard: {
    width: 120,
    height: 120,
    backgroundColor: COLORS.primary,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
  },
  dragCardText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 16,
  },

  // ── Carousel section ──────────────────────────────────
  carouselViewport: {
    height: 160,
    overflow: 'hidden',
    borderRadius: 16,
  },
  carouselTrack: {
    flexDirection: 'row',
    height: 160,
  },
  carouselCard: {
    height: 160,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  carouselCardText: {
    color: '#FFF',
    fontSize: 22,
    fontWeight: '700',
  },

  // ── Collapse section ──────────────────────────────────
  collapseContainer: {
    height: 280,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    position: 'relative',
  },
  collapseHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    backgroundColor: COLORS.primary,
    justifyContent: 'flex-end',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  collapseHeaderLargeTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFF',
  },
  collapseHeaderSmallTitle: {
    position: 'absolute',
    bottom: 14,
    left: 0,
    right: 0,
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '700',
    color: '#FFF',
  },
  collapseList: {
    flex: 1,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  listItemDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
    marginRight: 12,
  },
  listItemText: {
    fontSize: 14,
    color: COLORS.text,
  },

  // ── Physics section ───────────────────────────────────
  ballTrack: {
    height: 64,
    backgroundColor: COLORS.surface,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  ball: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.accent,
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.6,
    shadowRadius: 8,
    elevation: 8,
  },
  sliderRow: {
    marginBottom: 14,
  },
  sliderLabel: {
    fontSize: 13,
    color: COLORS.textDim,
    marginBottom: 6,
  },
  sliderValue: {
    color: COLORS.text,
    fontWeight: '600',
  },
  sliderControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sliderBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sliderBtnText: {
    fontSize: 18,
    color: COLORS.text,
    lineHeight: 20,
  },
  sliderTrack: {
    flex: 1,
    height: 6,
    backgroundColor: COLORS.border,
    borderRadius: 3,
    overflow: 'hidden',
  },
  sliderFill: {
    height: 6,
    backgroundColor: COLORS.primary,
    borderRadius: 3,
  },
  toggleBtn: {
    marginTop: 8,
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  toggleBtnText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 15,
  },
});
