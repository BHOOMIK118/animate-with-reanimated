import React, { useState, useCallback } from 'react';
import { StyleSheet, Text, View, Pressable, ScrollView } from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { AntDesign } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// ─── Constants ───────────────────────────────────────────────────────────────
const ACTIVE_COLOR = '#EF8E52'; // Vibrant warm orange
const INACTIVE_COLOR = '#44444F'; // Zinc dark grey for premium contrast
const TEXT_ACTIVE = '#FFFFFF';
const TEXT_INACTIVE = '#A1A1AA';

const TimingConfig = {
  duration: 180,
};

const WORLD_CUISINES = [
  'Italian 🍕',
  'Japanese 🍣',
  'Mexican 🌮',
  'French 🥐',
  'Thai 🍜',
  'Indian 🍛',
  'Spanish 🥘',
  'Greek 🥗',
  'Chinese 🥟',
  'Turkish 🥙',
  'Vietnamese 🍲',
  'Lebanese 🧆',
  'Korean 🍗',
  'Brazilian 🥩',
  'Moroccan 🍯',
];

interface CuisineItem {
  id: number;
  name: string;
  selected: boolean;
}

// ─── Checkbox Component ───────────────────────────────────────────────────────
type CheckboxProps = {
  label: string;
  checked: boolean;
  onPress: () => void;
};

const CuisineCheckbox = React.memo(({ label, checked, onPress }: CheckboxProps) => {
  // Convert hex color to beautiful high-end semi-transparent active background
  const fadedActiveColor = 'rgba(239, 142, 82, 0.12)';

  const rContainerStyle = useAnimatedStyle(() => {
    return {
      backgroundColor: withTiming(
        checked ? fadedActiveColor : 'rgba(255, 255, 255, 0.04)',
        TimingConfig
      ),
      borderColor: withTiming(
        checked ? ACTIVE_COLOR : 'rgba(255, 255, 255, 0.08)',
        TimingConfig
      ),
      paddingLeft: 20,
      // Morphing padding: expands/contracts horizontally depending on the check circle
      paddingRight: withTiming(checked ? 14 : 20, TimingConfig),
    };
  }, [checked]);

  const rTextStyle = useAnimatedStyle(() => {
    return {
      color: withTiming(checked ? TEXT_ACTIVE : TEXT_INACTIVE, TimingConfig),
    };
  }, [checked]);

  return (
    <Animated.View
      layout={LinearTransition.springify().mass(0.7).damping(12)}
      style={[styles.checkboxContainer, rContainerStyle]}
    >
      <Pressable
        onPress={onPress}
        style={styles.pressableArea}
        android_ripple={{ color: fadedActiveColor }}
      >
        <Animated.Text style={[styles.label, rTextStyle]}>{label}</Animated.Text>
        {checked && (
          <Animated.View
            entering={FadeIn.duration(200)}
            exiting={FadeOut.duration(150)}
            style={styles.iconWrapper}
          >
            <AntDesign name="check-circle" size={18} color={ACTIVE_COLOR} />
          </Animated.View>
        )}
      </Pressable>
    </Animated.View>
  );
});
CuisineCheckbox.displayName = 'CuisineCheckbox';

// ─── Main Component ───────────────────────────────────────────────────────────
export default function CuisineSelector() {
  const insets = useSafeAreaInsets();
  const [cuisines, setCuisines] = useState<CuisineItem[]>(
    WORLD_CUISINES.map((name, i) => ({
      id: i,
      name,
      selected: false,
    }))
  );

  const toggleCuisine = useCallback((id: number) => {
    setCuisines((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, selected: !item.selected } : item
      )
    );
  }, []);

  const selectedCount = cuisines.filter((c) => c.selected).length;

  return (
    <View style={[styles.container, { paddingTop: insets.top + 20 }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Header Block */}
        <View style={styles.headerBlock}>
          <Text style={styles.title}>What are your{'\n'}favourite cuisines?</Text>
          <Text style={styles.subtitle}>
            Select the flavours you enjoy the most to personalise your food recommendations.
          </Text>
        </View>

        {/* Morphing Cuisine Grid */}
        <View style={styles.listContainer}>
          {cuisines.map((cuisine) => (
            <CuisineCheckbox
              key={cuisine.id}
              label={cuisine.name}
              checked={cuisine.selected}
              onPress={() => toggleCuisine(cuisine.id)}
            />
          ))}
        </View>
      </ScrollView>

      {/* Floating Action CTA */}
      {selectedCount > 0 && (
        <Animated.View
          entering={FadeIn.duration(300)}
          exiting={FadeOut.duration(250)}
          style={[styles.floatingBar, { bottom: insets.bottom + 20 }]}
        >
          <Text style={styles.floatingBarText}>
            {selectedCount} {selectedCount === 1 ? 'cuisine' : 'cuisines'} selected
          </Text>
          <Pressable style={styles.nextButton}>
            <Text style={styles.nextButtonText}>Continue</Text>
          </Pressable>
        </Animated.View>
      )}
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#09090B', // Zinc 950 deep dark slate
  },
  scrollContainer: {
    paddingHorizontal: 24,
    paddingBottom: 120,
  },
  headerBlock: {
    marginTop: 24,
    marginBottom: 32,
    gap: 12,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -1,
    lineHeight: 38,
  },
  subtitle: {
    color: '#71717A', // Zinc 400
    fontSize: 15,
    lineHeight: 22,
  },
  listContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  checkboxContainer: {
    borderWidth: 1.5,
    borderRadius: 100,
    overflow: 'hidden',
  },
  pressableArea: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  label: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  iconWrapper: {
    marginLeft: 8,
    justifyContent: 'center',
    alignItems: 'center',
    height: 20,
    width: 20,
  },
  floatingBar: {
    position: 'absolute',
    left: 20,
    right: 20,
    backgroundColor: '#18181B', // Zinc 900
    borderRadius: 24,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 8,
  },
  floatingBarText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  nextButton: {
    backgroundColor: ACTIVE_COLOR,
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  nextButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
});
