import React, { useState } from 'react';
import { StyleSheet, Text, View, Pressable, useWindowDimensions } from 'react-native';
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Plus, Pen, FileText, Folder } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// ─── Theme Colors ─────────────────────────────────────────────────────────────
const ACCENT = '#6366F1'; // Premium Indigo
const BG_DARK = '#09090B'; // Zinc 950
const CARD_BG = '#18181B'; // Zinc 900
const ACTIVE_TAB = '#27272A'; // Zinc 800

// ─── Type 1: Vertical Spread (No Labels) ──────────────────────────────────────
const FirstType = () => {
  const firstValue = useSharedValue(30);
  const secondValue = useSharedValue(30);
  const thirdValue = useSharedValue(30);
  const isOpen = useSharedValue(false);
  const progress = useDerivedValue(() =>
    isOpen.value ? withTiming(1, { duration: 300 }) : withTiming(0, { duration: 300 })
  );

  const handlePress = () => {
    const config = {
      easing: Easing.bezier(0.68, -0.6, 0.32, 1.6),
      duration: 450,
    };
    if (isOpen.value) {
      firstValue.value = withTiming(30, config);
      secondValue.value = withDelay(40, withTiming(30, config));
      thirdValue.value = withDelay(80, withTiming(30, config));
    } else {
      firstValue.value = withDelay(160, withSpring(120));
      secondValue.value = withDelay(80, withSpring(190));
      thirdValue.value = withSpring(260);
    }
    isOpen.value = !isOpen.value;
  };

  const firstIcon = useAnimatedStyle(() => {
    const scale = interpolate(firstValue.value, [30, 120], [0, 1], Extrapolation.CLAMP);
    return {
      bottom: firstValue.value,
      transform: [{ scale }],
    };
  });

  const secondIcon = useAnimatedStyle(() => {
    const scale = interpolate(secondValue.value, [30, 190], [0, 1], Extrapolation.CLAMP);
    return {
      bottom: secondValue.value,
      transform: [{ scale }],
    };
  });

  const thirdIcon = useAnimatedStyle(() => {
    const scale = interpolate(thirdValue.value, [30, 260], [0, 1], Extrapolation.CLAMP);
    return {
      bottom: thirdValue.value,
      transform: [{ scale }],
    };
  });

  const plusIcon = useAnimatedStyle(() => ({
    transform: [{ rotate: `${progress.value * 45}deg` }],
  }));

  return (
    <View style={StyleSheet.absoluteFillObject} pointerEvents="box-none">
      {/* Dynamic expanding spreading icons */}
      <Animated.View style={[styles.fabButton, thirdIcon]}>
        <Pen size={20} color="#FFFFFF" />
      </Animated.View>
      <Animated.View style={[styles.fabButton, secondIcon]}>
        <FileText size={20} color="#FFFFFF" />
      </Animated.View>
      <Animated.View style={[styles.fabButton, firstIcon]}>
        <Folder size={20} color="#FFFFFF" />
      </Animated.View>

      {/* Main trigger */}
      <Pressable style={styles.fabButton} onPress={handlePress}>
        <Animated.View style={plusIcon}>
          <Plus size={24} color="#FFFFFF" />
        </Animated.View>
      </Pressable>
    </View>
  );
};

// ─── Type 2: Vertical Spread with horizontal labels expansion ─────────────────
const SecondType = () => {
  const firstValue = useSharedValue(30);
  const secondValue = useSharedValue(30);
  const thirdValue = useSharedValue(30);
  const firstWidth = useSharedValue(60);
  const secondWidth = useSharedValue(60);
  const thirdWidth = useSharedValue(60);
  const isOpen = useSharedValue(false);
  const opacity = useSharedValue(0);
  const progress = useDerivedValue(() =>
    isOpen.value ? withTiming(1, { duration: 300 }) : withTiming(0, { duration: 300 })
  );

  const handlePress = () => {
    const config = {
      easing: Easing.bezier(0.68, -0.6, 0.32, 1.6),
      duration: 450,
    };
    if (isOpen.value) {
      firstWidth.value = withTiming(60, { duration: 100 }, (f) => {
        if (f) firstValue.value = withTiming(30, config);
      });
      secondWidth.value = withTiming(60, { duration: 100 }, (f) => {
        if (f) secondValue.value = withDelay(40, withTiming(30, config));
      });
      thirdWidth.value = withTiming(60, { duration: 100 }, (f) => {
        if (f) thirdValue.value = withDelay(80, withTiming(30, config));
      });
      opacity.value = withTiming(0, { duration: 100 });
    } else {
      firstValue.value = withDelay(160, withSpring(120));
      secondValue.value = withDelay(80, withSpring(190));
      thirdValue.value = withSpring(260);
      firstWidth.value = withDelay(1000, withSpring(180));
      secondWidth.value = withDelay(900, withSpring(180));
      thirdWidth.value = withDelay(800, withSpring(180));
      opacity.value = withDelay(1000, withSpring(1));
    }
    isOpen.value = !isOpen.value;
  };

  const rOpacityText = useAnimatedStyle(() => ({ opacity: opacity.value }));
  const rWidth1 = useAnimatedStyle(() => ({ width: firstWidth.value }));
  const rWidth2 = useAnimatedStyle(() => ({ width: secondWidth.value }));
  const rWidth3 = useAnimatedStyle(() => ({ width: thirdWidth.value }));

  const firstIcon = useAnimatedStyle(() => {
    const scale = interpolate(firstValue.value, [30, 120], [0, 1], Extrapolation.CLAMP);
    return {
      bottom: firstValue.value,
      transform: [{ scale }],
    };
  });

  const secondIcon = useAnimatedStyle(() => {
    const scale = interpolate(secondValue.value, [30, 190], [0, 1], Extrapolation.CLAMP);
    return {
      bottom: secondValue.value,
      transform: [{ scale }],
    };
  });

  const thirdIcon = useAnimatedStyle(() => {
    const scale = interpolate(thirdValue.value, [30, 260], [0, 1], Extrapolation.CLAMP);
    return {
      bottom: thirdValue.value,
      transform: [{ scale }],
    };
  });

  const plusIcon = useAnimatedStyle(() => ({
    transform: [{ rotate: `${progress.value * 45}deg` }],
  }));

  return (
    <View style={StyleSheet.absoluteFillObject} pointerEvents="box-none">
      <Animated.View style={[styles.fabButtonRow, thirdIcon, rWidth3]}>
        <View style={styles.iconBox}>
          <Pen size={20} color="#FFFFFF" />
        </View>
        <Animated.Text numberOfLines={1} style={[styles.fabLabel, rOpacityText]}>Edit File</Animated.Text>
      </Animated.View>

      <Animated.View style={[styles.fabButtonRow, secondIcon, rWidth2]}>
        <View style={styles.iconBox}>
          <FileText size={20} color="#FFFFFF" />
        </View>
        <Animated.Text numberOfLines={1} style={[styles.fabLabel, rOpacityText]}>New File</Animated.Text>
      </Animated.View>

      <Animated.View style={[styles.fabButtonRow, firstIcon, rWidth1]}>
        <View style={styles.iconBox}>
          <Folder size={20} color="#FFFFFF" />
        </View>
        <Animated.Text numberOfLines={1} style={[styles.fabLabel, rOpacityText]}>New Folder</Animated.Text>
      </Animated.View>

      <Pressable style={styles.fabButton} onPress={handlePress}>
        <Animated.View style={plusIcon}>
          <Plus size={24} color="#FFFFFF" />
        </Animated.View>
      </Pressable>
    </View>
  );
};

// ─── Type 3: Fan/Arc Spread ───────────────────────────────────────────────────
const ThirdType = () => {
  const firstValue = useSharedValue(30);
  const secondValue = useSharedValue(30);
  const thirdValue = useSharedValue(30);
  const isOpen = useSharedValue(false);
  const progress = useDerivedValue(() =>
    isOpen.value ? withTiming(1, { duration: 300 }) : withTiming(0, { duration: 300 })
  );

  const handlePress = () => {
    const config = {
      easing: Easing.bezier(0.68, -0.6, 0.32, 1.6),
      duration: 450,
    };
    if (isOpen.value) {
      firstValue.value = withTiming(30, config);
      secondValue.value = withDelay(40, withTiming(30, config));
      thirdValue.value = withDelay(80, withTiming(30, config));
    } else {
      firstValue.value = withDelay(160, withSpring(100));
      secondValue.value = withDelay(80, withSpring(90));
      thirdValue.value = withSpring(100);
    }
    isOpen.value = !isOpen.value;
  };

  const firstIcon = useAnimatedStyle(() => {
    const scale = interpolate(firstValue.value, [30, 100], [0, 1], Extrapolation.CLAMP);
    return {
      right: firstValue.value,
      transform: [{ scale }],
    };
  });

  const secondIcon = useAnimatedStyle(() => {
    const scale = interpolate(secondValue.value, [30, 90], [0, 1], Extrapolation.CLAMP);
    return {
      bottom: secondValue.value,
      right: secondValue.value,
      transform: [{ scale }],
    };
  });

  const thirdIcon = useAnimatedStyle(() => {
    const scale = interpolate(thirdValue.value, [30, 100], [0, 1], Extrapolation.CLAMP);
    return {
      bottom: thirdValue.value,
      transform: [{ scale }],
    };
  });

  const plusIcon = useAnimatedStyle(() => ({
    transform: [{ rotate: `${progress.value * 45}deg` }],
  }));

  return (
    <View style={StyleSheet.absoluteFillObject} pointerEvents="box-none">
      <Animated.View style={[styles.fabButton, thirdIcon]}>
        <Pen size={20} color="#FFFFFF" />
      </Animated.View>
      <Animated.View style={[styles.fabButton, secondIcon]}>
        <FileText size={20} color="#FFFFFF" />
      </Animated.View>
      <Animated.View style={[styles.fabButton, firstIcon]}>
        <Folder size={20} color="#FFFFFF" />
      </Animated.View>

      <Pressable style={styles.fabButton} onPress={handlePress}>
        <Animated.View style={plusIcon}>
          <Plus size={24} color="#FFFFFF" />
        </Animated.View>
      </Pressable>
    </View>
  );
};

// ─── Type 4: Morphing Floating Menu ──────────────────────────────────────────
const FourthType = () => {
  const width = useSharedValue(60);
  const height = useSharedValue(60);
  const borderRadius = useSharedValue(30);
  const isOpen = useSharedValue(false);
  const progress = useDerivedValue(() =>
    isOpen.value ? withTiming(1, { duration: 300 }) : withTiming(0, { duration: 300 })
  );

  const handlePress = () => {
    if (!isOpen.value) {
      width.value = withSpring(220, { damping: 15 });
      height.value = withSpring(260, { damping: 15 });
      borderRadius.value = withSpring(24, { damping: 15 });
      isOpen.value = true;
    } else {
      width.value = withTiming(60, { duration: 250 });
      height.value = withTiming(60, { duration: 250 });
      borderRadius.value = withTiming(30, { duration: 250 });
      isOpen.value = false;
    }
  };

  const plusIcon = useAnimatedStyle(() => ({
    transform: [{ rotate: `${progress.value * 45}deg` }],
  }));

  const animatedStyle = useAnimatedStyle(() => ({
    width: width.value,
    height: height.value,
    borderRadius: borderRadius.value,
  }));

  return (
    <View style={StyleSheet.absoluteFillObject} pointerEvents="box-none">
      <Animated.View style={[styles.morphContainer, animatedStyle]}>
        {/* Trigger header */}
        <Pressable style={styles.iconContainer} onPress={handlePress}>
          <Animated.View style={[styles.iconContainer, plusIcon]}>
            <Plus size={24} color="#FFFFFF" />
          </Animated.View>
        </Pressable>

        {/* Content list (visible when expanded) */}
        {isOpen.value && (
          <Animated.View style={styles.morphContentList}>
            <View style={styles.contentRow}>
              <View style={styles.iconBox}>
                <Folder size={20} color="#FFFFFF" />
              </View>
              <Text style={styles.text}>New Folder</Text>
            </View>

            <View style={styles.contentRow}>
              <View style={styles.iconBox}>
                <FileText size={20} color="#FFFFFF" />
              </View>
              <Text style={styles.text}>New File</Text>
            </View>

            <View style={styles.contentRow}>
              <View style={styles.iconBox}>
                <Pen size={20} color="#FFFFFF" />
              </View>
              <Text style={styles.text}>Edit File</Text>
            </View>
          </Animated.View>
        )}
      </Animated.View>
    </View>
  );
};

// ─── Controller Showcase Screen ───────────────────────────────────────────────
export default function FabCollection() {
  const [type, setType] = useState<'first' | 'second' | 'third' | 'fourth'>('first');

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom', 'left', 'right']}>
      {/* Background visual detail */}
      <View style={styles.gridVisual} />

      {/* Control panel header */}
      <View style={styles.dashboard}>
        <Text style={styles.title}>Dynamic FAB Presets</Text>
        <Text style={styles.subtitle}>Select an animation paradigm to test fluid interactions.</Text>

        <View style={styles.tabsRow}>
          {(['first', 'second', 'third', 'fourth'] as const).map((t) => (
            <Pressable
              key={t}
              style={[styles.tab, type === t && styles.activeTab]}
              onPress={() => setType(t)}
            >
              <Text style={[styles.tabText, type === t && styles.activeTabText]}>
                {t.toUpperCase()}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Interactive area displaying the active FAB preset */}
      <View style={styles.interactiveArea}>
        {type === 'first' && <FirstType />}
        {type === 'second' && <SecondType />}
        {type === 'third' && <ThirdType />}
        {type === 'fourth' && <FourthType />}
      </View>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BG_DARK,
    justifyContent: 'space-between',
  },
  gridVisual: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.03,
    borderWidth: 1,
    borderColor: '#FFFFFF',
  },
  dashboard: {
    paddingHorizontal: 24,
    paddingTop: 16,
    gap: 8,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  subtitle: {
    color: '#71717A',
    fontSize: 14,
    marginBottom: 16,
  },
  tabsRow: {
    flexDirection: 'row',
    backgroundColor: CARD_BG,
    padding: 6,
    borderRadius: 16,
    gap: 4,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.04)',
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 12,
  },
  activeTab: {
    backgroundColor: ACTIVE_TAB,
  },
  tabText: {
    color: '#71717A',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  activeTabText: {
    color: '#FFFFFF',
  },

  // Interactive FAB display wrapper
  interactiveArea: {
    flex: 1,
    position: 'relative',
  },

  // ── FAB Buttons styles ──
  fabButton: {
    backgroundColor: ACCENT,
    position: 'absolute',
    bottom: 36,
    right: 36,
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: ACCENT,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 8,
  },
  fabButtonRow: {
    backgroundColor: ACCENT,
    position: 'absolute',
    bottom: 36,
    right: 36,
    height: 60,
    borderRadius: 30,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    shadowColor: ACCENT,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  fabLabel: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
    marginLeft: 4,
    marginRight: 24,
  },
  iconBox: {
    width: 60,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // ── Morphing Menu styles ──
  morphContainer: {
    backgroundColor: ACCENT,
    position: 'absolute',
    bottom: 36,
    right: 36,
    overflow: 'hidden',
    shadowColor: ACCENT,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 18,
    elevation: 8,
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    bottom: 0,
    right: 0,
    zIndex: 10,
  },
  morphContentList: {
    paddingTop: 16,
    paddingHorizontal: 16,
    gap: 12,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  text: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
