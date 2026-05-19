import React, { useState, useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, Pressable, Switch, Dimensions } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useAnimatedProps,
  withSpring,
  withTiming,
  withSequence,
  withDelay,
  runOnJS,
  FadeInDown,
  FadeOutUp,
  interpolateColor,
  createAnimatedComponent,
  interpolate,
  FadeInUp,
} from 'react-native-reanimated';
import {
  Watch,
  Anchor,
  Camera,
  DollarSign,
  Zap,
  Plus,
  Minus,
} from 'lucide-react-native';

// ─────────────────────────────────────────────────────────────────────────────
// Configuration
// ─────────────────────────────────────────────────────────────────────────────
const SCREEN_HEIGHT = Dimensions.get('window').height;
const HABIT_SPRING = { damping: 14, stiffness: 180, mass: 0.7 };
const POP_SPRING = { damping: 12, stiffness: 220, mass: 0.6 };

const AnimatedWatch = createAnimatedComponent(Watch);
const AnimatedAnchor = createAnimatedComponent(Anchor);
const AnimatedCamera = createAnimatedComponent(Camera);
const AnimatedDollar = createAnimatedComponent(DollarSign);
const AnimatedZap = createAnimatedComponent(Zap);

const ICON_MAP: Record<string, any> = {
  '1': AnimatedWatch,
  '2': AnimatedAnchor,
  '3': AnimatedCamera,
  '4': AnimatedDollar,
  '5': AnimatedZap,
};

// ─────────────────────────────────────────────────────────────────────────────
// HabitButton
// ─────────────────────────────────────────────────────────────────────────────

interface HabitButtonProps {
  id: string;
  title: string;
  color: string;
  baseSize: number;
  duration: number;
  isFancy: boolean;
}

const HabitButton = React.memo(({
  id,
  title,
  color,
  baseSize,
  duration,
  isFancy,
}: HabitButtonProps) => {
  const [count, setCount] = useState(0);

  // Shared values for UI thread performance
  const sharedCount = useSharedValue(0);
  const pressing = useSharedValue(0);
  const progress = useSharedValue(0);
  const counterPop = useSharedValue(0);
  const iconScale = useSharedValue(1);
  const isCompleted = useSharedValue(false);

  const increment = useCallback(() => {
    setCount(prev => prev + 1);
    sharedCount.value = sharedCount.value + 1;
  }, []);

  const gesture = useMemo(() => Gesture.LongPress()
    .minDuration(duration)
    .onBegin(() => {
      'worklet';
      isCompleted.value = false;
      pressing.value = withSpring(1, HABIT_SPRING);
      iconScale.value = withSpring(1.45, HABIT_SPRING);

      // TRIGGER ON DURATION END: Using withTiming callback
      progress.value = withTiming(1, { duration }, (finished) => {
        if (finished) {
          isCompleted.value = true;

          if (isFancy) {
            counterPop.value = withSequence(
              withSpring(1, POP_SPRING),
              withDelay(700, withSpring(0, HABIT_SPRING)),
            );
          }

          runOnJS(increment)();

          // Reset visual state immediately on completion
          pressing.value = withSpring(0, HABIT_SPRING);
          iconScale.value = withSpring(1, HABIT_SPRING);
          progress.value = 0;
        }
      });
    })
    .onFinalize(() => {
      'worklet';
      // If the user releases BEFORE completion, reset everything
      if (!isCompleted.value) {
        pressing.value = withSpring(0, HABIT_SPRING);
        iconScale.value = withSpring(1, HABIT_SPRING);
        progress.value = withTiming(0, { duration: 300 });
      }
    }),
    [duration, increment, isFancy]);

  const cardStyle = useAnimatedStyle(() => {
    const active = sharedCount.value > 0 || pressing.value > 0.5;
    return {
      width: baseSize,
      height: baseSize,
      backgroundColor: interpolateColor(
        active ? 1 : 0,
        [0, 1],
        ['#EDEDED', color],
      ),
      transform: [{ scale: interpolate(pressing.value, [0, 1], [1, 0.85]) }],

    };
  });

  const progressStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: (baseSize / 2) * (progress.value - 1) },
      { scaleX: progress.value },
    ],
    opacity: interpolate(progress.value, [0, 0.05, 1], [0, 0.18, 0.42]),
  }));

  const iconAnimatedProps = useAnimatedProps(() => {
    const active = sharedCount.value > 0 || pressing.value > 0.5;
    return {
      color: interpolateColor(active ? 1 : 0, [0, 1], ['#929292', '#FFFFFF']),
    };
  });

  const iconWrapStyle = useAnimatedStyle(() => ({
    transform: [{ scale: iconScale.value }],
  }));

  const textStyle = useAnimatedStyle(() => {
    const active = sharedCount.value > 0 || pressing.value > 0.5;
    return {
      opacity: interpolate(pressing.value, [0, 0.6, 1], [1, 0.3, 0]),
      color: interpolateColor(active ? 1 : 0, [0, 1], ['#929292', '#FFFFFF']),
    };
  });

  const AnimatedIcon = ICON_MAP[id];

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={[styles.habitCard, cardStyle]}>

        {/* PROGRESS BEHIND: Lower zIndex */}
        <Animated.View style={[styles.progressFill, progressStyle]} />

        {/* ICON ABOVE: Higher zIndex */}
        <Animated.View style={[iconWrapStyle, { zIndex: 5 }]}>
          <AnimatedIcon
            animatedProps={iconAnimatedProps}
            size={baseSize * 0.42}
            strokeWidth={2.5}
            color={count > 0 ? "#FFFFFF" : "grey"}
          />
        </Animated.View>

        <Animated.Text
          style={[
            styles.habitTitle,
            textStyle,
            { fontSize: Math.max(8, baseSize * 0.08), zIndex: 5 }
          ]}
        >
          {title}
        </Animated.Text>

        {count > 0 && (
          <Animated.View
            style={[
              styles.totalBadge,
              {
                paddingHorizontal: baseSize * 0.05,
                paddingVertical: baseSize * 0.02,
                borderRadius: baseSize * 0.1,
                top: baseSize * 0.06,
                right: baseSize * 0.06,
                zIndex: 10,
              }
            ]}
            entering={FadeInUp.springify().damping(100).stiffness(500)}
          >
            <Text style={[styles.totalText, { color, fontSize: Math.max(8, baseSize * 0.07) }]}>x</Text>
            {isFancy ? (
              <Animated.Text
                key={count}
                entering={FadeInDown.springify().stiffness(200)}
                exiting={FadeOutUp.springify().damping(14).stiffness(200)}
                style={[styles.totalText, { color, fontSize: Math.max(8, baseSize * 0.07) }]}
              >
                {count}
              </Animated.Text>
            ) : (
              <Text style={[styles.totalText, { color, fontSize: Math.max(8, baseSize * 0.07) }]}>{count}</Text>
            )}
          </Animated.View>
        )}
      </Animated.View>
    </GestureDetector>
  );
});

// ─────────────────────────────────────────────────────────────────────────────
// Demo Container
// ─────────────────────────────────────────────────────────────────────────────

const HABITS = [
  { id: '1', title: 'Drink water', color: '#F7CE46' },
  { id: '2', title: 'Catch fish', color: '#FAB37C' },
  { id: '3', title: 'Take selfie', color: '#F17BA1' },
  { id: '4', title: 'Make a sale', color: '#8BC171' },
  { id: '5', title: 'Animations', color: '#8FC9F2' },
];

export const HabitButtonDemo = () => {
  const [baseSize, setBaseSize] = useState(110); // Initial size set to 110
  const [duration, setDuration] = useState(400);
  const [isFancy, setIsFancy] = useState(true);

  return (
    <GestureHandlerRootView style={styles.container}>
      <View style={styles.content}>

        {/* CENTERED GRID */}
        <View style={styles.gridContainer}>
          <View style={styles.grid}>
            {HABITS.map(item => (
              <HabitButton
                key={item.id}
                id={item.id}
                title={item.title}
                color={item.color}
                baseSize={baseSize}
                duration={duration}
                isFancy={isFancy}
              />
            ))}
          </View>
        </View>

        {/* Config Panel */}
        <View style={styles.configPanel}>
          <Text style={styles.configHeader}>Change {'<HabitButton />'} config</Text>
          <View style={styles.divider} />

          <View style={styles.configRow}>
            <Text style={styles.configLabel}>
              Current size: <Text style={styles.bold}>{baseSize}</Text>
            </Text>
            <View style={styles.controlGroup}>
              <Pressable onPress={() => setBaseSize(s => Math.max(60, s - 10))} style={styles.controlBtn}>
                <Minus size={14} color="black" strokeWidth={3} />
              </Pressable>
              <Pressable onPress={() => setBaseSize(s => Math.min(300, s + 10))} style={styles.controlBtn}>
                <Plus size={14} color="black" strokeWidth={3} />
              </Pressable>
            </View>
          </View>

          <View style={styles.configRow}>
            <Text style={styles.configLabel}>
              Long Press duration: <Text style={styles.bold}>{duration}ms</Text>
            </Text>
            <View style={styles.controlGroup}>
              <Pressable onPress={() => setDuration(d => Math.max(100, d - 50))} style={styles.controlBtn}>
                <Minus size={14} color="black" strokeWidth={3} />
              </Pressable>
              <Pressable onPress={() => setDuration(d => Math.min(2000, d + 50))} style={styles.controlBtn}>
                <Plus size={14} color="black" strokeWidth={3} />
              </Pressable>
            </View>
          </View>

          <View style={styles.configRow}>
            <Text style={styles.configLabel}>Fancy counter animation</Text>
            <Switch
              value={isFancy}
              onValueChange={setIsFancy}
              trackColor={{ false: '#E5E7EB', true: '#D1D5DB' }}
              thumbColor={isFancy ? '#111827' : '#FFFFFF'}
            />
          </View>
        </View>
      </View>
    </GestureHandlerRootView>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },
  content: { flex: 1, paddingHorizontal: 24, paddingTop: 60 },

  gridContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },

  habitCard: {
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    // Shadow (iOS)
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
  },

  progressFill: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'white',
    zIndex: 1
  },

  habitTitle: {
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 8,
    paddingHorizontal: 8,
  },

  totalBadge: {
    position: 'absolute',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
    overflow: 'hidden',
  },

  totalText: {
    fontWeight: '900',
  },

  fancyCounter: {
    position: 'absolute',
    top: 10,
    alignSelf: 'center',
    zIndex: 20,
  },

  configPanel: {
    marginTop: 'auto',
    marginBottom: 20,
    backgroundColor: "#fff",
    padding: 24,
    borderRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },

  configHeader: {
    fontSize: 16,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 12,
    letterSpacing: -0.5,
  },

  divider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginBottom: 20
  },

  configRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
    width: '100%',
  },

  configLabel: {
    flex: 1,
    fontSize: 14,
    color: '#4B5563',
    fontWeight: '600'
  },

  bold: {
    fontWeight: '800',
    color: '#111827'
  },

  controlGroup: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },

  controlBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    backgroundColor: '#F9FAFB',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default HabitButtonDemo;