import React, { useState } from 'react';
import { StyleSheet, useWindowDimensions, View, Text } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from 'react-native-gesture-handler';

// ─── Theme ────────────────────────────────────────────────────────────────────
const Palette = {
  card: '#302E37',
  highlight: '#EA3F4C',
  background: '#18141D',
  text: '#FFFFFF',
  green: '#30D158',
};

const ButtonHeight = 60;

// ─── PressableScale ───────────────────────────────────────────────────────────
type PressableScaleProps = {
  children?: React.ReactNode;
  onPress?: () => void;
  style?: Animated.AnimatedStyleProp<object> | object | object[];
};

const PressableScale = ({ children, onPress, style }: PressableScaleProps) => {
  const scale = useSharedValue(1);

  const gesture = Gesture.Tap()
    .maxDuration(10000)
    .onTouchesDown(() => {
      'worklet';
      scale.value = withTiming(0.93, { duration: 100 });
    })
    .onTouchesUp(() => {
      'worklet';
      if (onPress) runOnJS(onPress)();
    })
    .onFinalize(() => {
      'worklet';
      scale.value = withTiming(1, { duration: 200 });
    });

  const rStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={[style as object, rStyle]}>{children}</Animated.View>
    </GestureDetector>
  );
};

// ─── Split Button ─────────────────────────────────────────────────────────────
type SplitAction = {
  label: string;
  onPress: () => void;
  backgroundColor: string;
};

type SplitButtonProps = {
  splitted: boolean;
  mainAction: SplitAction;
  leftAction: SplitAction;
  rightAction: SplitAction;
};

const SplitButton = ({
  splitted,
  mainAction,
  leftAction,
  rightAction,
}: SplitButtonProps) => {
  const { width: windowWidth } = useWindowDimensions();

  const paddingHorizontal = 20;
  const gap = 10;
  const halfWidth = (windowWidth - paddingHorizontal * 2 - gap) / 2;
  const fullWidth = halfWidth * 2 + gap;

  // ── Left button: width + opacity ─────────────────────────────────────────
  const rLeftButtonStyle = useAnimatedStyle(() => ({
    width: withTiming(splitted ? halfWidth : 0, { duration: 350 }),
    opacity: withTiming(splitted ? 1 : 0, { duration: 250 }),
  }), [splitted]);

  const rLeftTextStyle = useAnimatedStyle(() => ({
    opacity: withTiming(splitted ? 1 : 0, { duration: 150 }),
  }), [splitted]);

  // ── Main button: width + margin + background ──────────────────────────────
  const rMainButtonStyle = useAnimatedStyle(() => ({
    width: withTiming(splitted ? halfWidth : fullWidth, { duration: 350 }),
    marginLeft: withTiming(splitted ? gap : 0, { duration: 350 }),
    backgroundColor: withTiming(
      splitted ? rightAction.backgroundColor : mainAction.backgroundColor,
      { duration: 300 }
    ),
  }), [splitted]);

  const rMainTextStyle = useAnimatedStyle(() => ({
    opacity: withTiming(splitted ? 0 : 1, { duration: 200 }),
  }), [splitted]);

  const rRightTextStyle = useAnimatedStyle(() => ({
    opacity: withTiming(splitted ? 1 : 0, { duration: 200 }),
  }), [splitted]);

  return (
    <View style={[styles.buttonRow, { paddingHorizontal }]}>
      {/* Left action — slides in from the left */}
      <PressableScale
        onPress={leftAction.onPress}
        style={[{ backgroundColor: leftAction.backgroundColor }, rLeftButtonStyle, styles.button]}
      >
        <Animated.Text numberOfLines={1} style={[styles.label, rLeftTextStyle]}>
          {leftAction.label}
        </Animated.Text>
      </PressableScale>

      {/* Main / Right action */}
      <PressableScale
        onPress={splitted ? rightAction.onPress : mainAction.onPress}
        style={[rMainButtonStyle, styles.button]}
      >
        <Animated.Text style={[styles.label, rMainTextStyle]}>
          {mainAction.label}
        </Animated.Text>
        <Animated.Text style={[styles.label, rRightTextStyle]}>
          {rightAction.label}
        </Animated.Text>
      </PressableScale>
    </View>
  );
};

// ─── Demo Screen ──────────────────────────────────────────────────────────────
export default function SplitButtonDemo() {
  const [splitted, setSplitted] = useState(false);
  const [status, setStatus] = useState<'idle' | 'stopped' | 'resumed' | 'finished'>('idle');

  const statusLabel = {
    idle: 'Tap "Stop" to split the button',
    stopped: 'Choose to Resume or Finish',
    resumed: 'Timer resumed!',
    finished: 'Session finished!',
  }[status];

  return (
    <GestureHandlerRootView style={styles.root}>
      {/* Context Card */}
      <View style={styles.card}>
        <View style={styles.timerBlock}>
          <Text style={styles.timerLabel}>Session Time</Text>
          <Text style={styles.timerValue}>12:34</Text>
        </View>

        {/* State indicator */}
        <View style={styles.statusRow}>
          <View style={[
            styles.statusDot,
            { backgroundColor: status === 'finished' ? '#636366' : Palette.highlight }
          ]} />
          <Text style={styles.statusText}>{statusLabel}</Text>
        </View>
      </View>

      {/* Split Button */}
      <SplitButton
        splitted={splitted}
        mainAction={{
          label: 'Stop',
          onPress: () => {
            setSplitted(true);
            setStatus('stopped');
          },
          backgroundColor: Palette.card,
        }}
        leftAction={{
          label: 'Resume',
          onPress: () => {
            setSplitted(false);
            setStatus('resumed');
          },
          backgroundColor: Palette.card,
        }}
        rightAction={{
          label: 'Finish',
          onPress: () => {
            setSplitted(false);
            setStatus('finished');
          },
          backgroundColor: Palette.highlight,
        }}
      />

      {/* Reset helper */}
      {status === 'finished' && (
        <Text
          style={styles.resetHint}
          onPress={() => setStatus('idle')}
        >
          Tap to reset
        </Text>
      )}
    </GestureHandlerRootView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Palette.background,
    justifyContent: 'center',
    gap: 32,
  },

  // ── Context card ──
  card: {
    marginHorizontal: 20,
    backgroundColor: Palette.card,
    borderRadius: 24,
    padding: 28,
    gap: 20,
  },
  timerBlock: {
    gap: 4,
  },
  timerLabel: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.45)',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  timerValue: {
    fontSize: 52,
    fontWeight: '800',
    color: Palette.text,
    letterSpacing: -2,
    fontVariant: ['tabular-nums'],
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.55)',
    fontWeight: '500',
  },

  // ── Button row ──
  buttonRow: {
    width: '100%',
    height: ButtonHeight,
    flexDirection: 'row',
    overflow: 'visible',
  },
  button: {
    height: ButtonHeight,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 30,
    overflow: 'hidden',
  },
  label: {
    fontSize: 17,
    color: Palette.text,
    fontWeight: '700',
    letterSpacing: -0.3,
    position: 'absolute',
  },

  resetHint: {
    textAlign: 'center',
    color: 'rgba(255,255,255,0.3)',
    fontSize: 13,
    fontWeight: '500',
  },
});
