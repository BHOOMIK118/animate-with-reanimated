import React, { useState, useMemo } from 'react';
import { StyleSheet, Text, View, TextInput, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useAnimatedProps,
  runOnJS,
  withTiming,
} from 'react-native-reanimated';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';

// Add this line for Reanimated v3 text compatibility
Animated.addWhitelistedNativeProps({ text: true });
const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);

const THUMB_SIZE = 24;

interface RangeSliderProps {
  sliderWidth: number;
  min: number;
  max: number;
  step: number;
  onValueChange: (range: { min: number; max: number }) => void;
}

// Worklet friendly interpolation helper to prevent TS compiler complains
function interpolateWithFallback(val: number, input: number[], output: number[]) {
  'worklet';
  if (val <= input[0]) return output[0];
  if (val >= input[1]) return output[1];
  const progress = (val - input[0]) / (input[1] - input[0]);
  return output[0] + progress * (output[1] - output[0]);
}

export const RangeSlider = React.memo(({
  sliderWidth,
  min,
  max,
  step,
  onValueChange,
}: RangeSliderProps) => {
  const position = useSharedValue(0);
  const position2 = useSharedValue(sliderWidth);
  const scale1 = useSharedValue(1);
  const scale2 = useSharedValue(1);
  const labelOpacity1 = useSharedValue(0);
  const labelOpacity2 = useSharedValue(0);

  const zIndex1 = useSharedValue(1);
  const zIndex2 = useSharedValue(1);

  const context = useSharedValue(0);
  const context2 = useSharedValue(0);

  // Helper formula to get value from position
  const getValueFromPosition = (pos: number) => {
    'worklet';
    const totalSteps = (max - min) / step;
    const stepWidth = sliderWidth / totalSteps;
    const stepIndex = Math.round(pos / stepWidth);
    return min + stepIndex * step;
  };

  const notifyChange = () => {
    'worklet';
    const minVal = getValueFromPosition(position.value);
    const maxVal = getValueFromPosition(position2.value);
    runOnJS(onValueChange)({ min: minVal, max: maxVal });
  };

  // Drag Gesture for Thumb 1 (Min)
  const pan = Gesture.Pan()
    .onBegin(() => {
      'worklet';
      context.value = position.value;
      scale1.value = withTiming(1.25, { duration: 150 });
      labelOpacity1.value = withTiming(1, { duration: 150 });
      zIndex1.value = 2;
      zIndex2.value = 1;
    })
    .onUpdate((e) => {
      'worklet';
      let nextPos = context.value + e.translationX;
      if (nextPos < 0) {
        nextPos = 0;
      } else if (nextPos > position2.value) {
        nextPos = position2.value;
      }
      position.value = nextPos;
    })
    .onEnd(() => {
      'worklet';
      scale1.value = withTiming(1, { duration: 150 });
      labelOpacity1.value = withTiming(0, { duration: 250 });
      notifyChange();
    });

  // Drag Gesture for Thumb 2 (Max)
  const pan2 = Gesture.Pan()
    .onBegin(() => {
      'worklet';
      context2.value = position2.value;
      scale2.value = withTiming(1.25, { duration: 150 });
      labelOpacity2.value = withTiming(1, { duration: 150 });
      zIndex1.value = 1;
      zIndex2.value = 2;
    })
    .onUpdate((e) => {
      'worklet';
      let nextPos = context2.value + e.translationX;
      if (nextPos > sliderWidth) {
        nextPos = sliderWidth;
      } else if (nextPos < position.value) {
        nextPos = position.value;
      }
      position2.value = nextPos;
    })
    .onEnd(() => {
      'worklet';
      scale2.value = withTiming(1, { duration: 150 });
      labelOpacity2.value = withTiming(0, { duration: 250 });
      notifyChange();
    });

  // Animated styles
  const rThumbStyle1 = useAnimatedStyle(() => ({
    transform: [{ translateX: position.value - THUMB_SIZE / 2 }, { scale: scale1.value }],
    zIndex: zIndex1.value,
  }));

  const rThumbStyle2 = useAnimatedStyle(() => ({
    transform: [{ translateX: position2.value - THUMB_SIZE / 2 }, { scale: scale2.value }],
    zIndex: zIndex2.value,
  }));

  const rLabelStyle1 = useAnimatedStyle(() => ({
    opacity: labelOpacity1.value,
    transform: [
      { scale: labelOpacity1.value },
      { translateY: interpolateWithFallback(labelOpacity1.value, [0, 1], [10, 0]) },
    ],
  }));

  const rLabelStyle2 = useAnimatedStyle(() => ({
    opacity: labelOpacity2.value,
    transform: [
      { scale: labelOpacity2.value },
      { translateY: interpolateWithFallback(labelOpacity2.value, [0, 1], [10, 0]) },
    ],
  }));

  const rFrontTrackStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: position.value }],
    width: position2.value - position.value,
  }));



  // Bind animated texts natively
  const minLabelProps = useAnimatedProps(() => {
    const val = getValueFromPosition(position.value);
    return {
      text: `$${val}`,
    } as any;
  });

  const maxLabelProps = useAnimatedProps(() => {
    const val = getValueFromPosition(position2.value);
    return {
      text: `$${val}`,
    } as any;
  });

  return (
    <View style={[styles.sliderContainer, { width: sliderWidth }]}>
      {/* Background Track */}
      <View style={[styles.sliderBack, { width: sliderWidth }]} />

      {/* Active Selection Track */}
      <Animated.View style={[rFrontTrackStyle, styles.sliderFront]} />

      {/* Thumb 1 (Min) */}
      <GestureDetector gesture={pan}>
        <Animated.View style={[rThumbStyle1, styles.thumb]}>
          <Animated.View style={[rLabelStyle1, styles.label]} pointerEvents="none">
            <AnimatedTextInput
              style={styles.labelText}
              animatedProps={minLabelProps}
              editable={false}
              defaultValue={`$${min}`}
            />
          </Animated.View>
        </Animated.View>
      </GestureDetector>

      {/* Thumb 2 (Max) */}
      <GestureDetector gesture={pan2}>
        <Animated.View style={[rThumbStyle2, styles.thumb]}>
          <Animated.View style={[rLabelStyle2, styles.label]} pointerEvents="none">
            <AnimatedTextInput
              style={styles.labelText}
              animatedProps={maxLabelProps}
              editable={false}
              defaultValue={`$${max}`}
            />
          </Animated.View>
        </Animated.View>
      </GestureDetector>
    </View>
  );
});

RangeSlider.displayName = 'RangeSlider';

// ─── App Demo Component ───────────────────────────────────────────────────────
export default function RangeSliderDemo() {
  const MIN_DEFAULT = 10;
  const MAX_DEFAULT = 500;
  const [minValue, setMinValue] = useState(MIN_DEFAULT);
  const [maxValue, setMaxValue] = useState(MAX_DEFAULT);
  const screenWidth = Dimensions.get('window').width;
  const sliderWidth = screenWidth - 80;

  return (
    <GestureHandlerRootView style={styles.root}>
      <View style={styles.container}>
        {/* Sleek Dark Accent Card */}
        <View style={styles.card}>
          <Text style={styles.title}>Filter by Price</Text>
          <Text style={styles.subtitle}>Drag the handles to select a price range.</Text>

          {/* Interactive Slider Area */}
          <View style={styles.sliderWrapper}>
            <RangeSlider
              sliderWidth={sliderWidth}
              min={MIN_DEFAULT}
              max={MAX_DEFAULT}
              step={10}
              onValueChange={(range) => {
                setMinValue(range.min);
                setMaxValue(range.max);
              }}
            />
          </View>

          {/* Pricing readout fields */}
          <View style={styles.readoutRow}>
            <View style={styles.readoutBlock}>
              <Text style={styles.readoutLabel}>Minimum Price</Text>
              <View style={styles.readoutBox}>
                <Text style={styles.readoutValue}>${minValue}</Text>
              </View>
            </View>

            <View style={styles.readoutBlock}>
              <Text style={styles.readoutLabel}>Maximum Price</Text>
              <View style={styles.readoutBox}>
                <Text style={styles.readoutValue}>${maxValue}</Text>
              </View>
            </View>
          </View>
        </View>
      </View>
    </GestureHandlerRootView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#09090B', // Zinc 950 deep elegant dark theme
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  card: {
    width: '100%',
    backgroundColor: '#18181B', // Zinc 900
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 6,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: '#71717A',
    marginTop: 4,
    marginBottom: 44,
  },
  sliderWrapper: {
    height: 40,
    justifyContent: 'center',
    marginBottom: 36,
  },
  sliderContainer: {
    justifyContent: 'center',
    height: 24,
  },
  sliderBack: {
    height: 6,
    backgroundColor: '#27272A', // Dark Track
    borderRadius: 10,
    position: 'absolute',
  },
  sliderFront: {
    height: 6,
    backgroundColor: '#3F4CF6', // Cool active accent violet/blue
    borderRadius: 10,
    position: 'absolute',
  },
  thumb: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    position: 'absolute',
    backgroundColor: '#FFFFFF',
    borderColor: '#3F4CF6',
    borderWidth: 5,
    borderRadius: THUMB_SIZE / 2,
    top: 24 / 2 - THUMB_SIZE / 2, // perfectly vertical-align with track
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 4,
  },
  label: {
    position: 'absolute',
    top: -46,
    alignSelf: 'center',
    backgroundColor: '#000000',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    minWidth: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  labelText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14,
    textAlign: 'center',
    padding: 0,
    height: 20,
  },
  readoutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
  },
  readoutBlock: {
    flex: 1,
    gap: 6,
  },
  readoutLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#71717A',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  readoutBox: {
    backgroundColor: '#09090B',
    borderColor: '#27272A',
    borderWidth: 1.5,
    padding: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  readoutValue: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
});
