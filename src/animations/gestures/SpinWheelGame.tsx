import React, { useState, useCallback } from 'react';
import { StyleSheet, View, Text, Dimensions, Pressable } from 'react-native';
import { Canvas, Path, Skia } from '@shopify/react-native-skia';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withDecay,
  runOnJS,
  useAnimatedReaction,
  useDerivedValue,
  withTiming,
  Easing,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';

const { width } = Dimensions.get('window');
const WHEEL_RADIUS = width * 0.4;
const CENTER = { x: WHEEL_RADIUS, y: WHEEL_RADIUS };

const SLICES = [
  { label: '100', color: '#f43f5e' },
  { label: '500', color: '#a855f7' },
  { label: '0', color: '#334155' },
  { label: '1000', color: '#eab308' },
  { label: '200', color: '#0ea5e9' },
  { label: '0', color: '#334155' },
  { label: '2000', color: '#ec4899' },
  { label: '50', color: '#14b8a6' },
];
const NUM_SLICES = SLICES.length;
const ANGLE_PER_SLICE = (2 * Math.PI) / NUM_SLICES;

const createSlicePath = (index: number) => {
  const p = Skia.Path.Make();
  const startAngle = index * ANGLE_PER_SLICE;
  // We make the arc slightly overlap to avoid antialiasing gaps
  const sweepAngle = ANGLE_PER_SLICE + 0.01;
  
  p.moveTo(CENTER.x, CENTER.y);
  p.arcToOval(
    Skia.XYWHRect(0, 0, WHEEL_RADIUS * 2, WHEEL_RADIUS * 2),
    (startAngle * 180) / Math.PI,
    (sweepAngle * 180) / Math.PI,
    false
  );
  p.close();
  return p;
};

const SLICE_PATHS = SLICES.map((_, i) => createSlicePath(i));

export const SpinWheelGame = () => {
  const [winner, setWinner] = useState<string | null>(null);

  // ── Physics Shared Values ──────────────────────────────────────────────────
  const rotation = useSharedValue(0);
  const startAngle = useSharedValue(0);
  const startRotation = useSharedValue(0);
  const lastTick = useSharedValue(0);

  // ── Haptic Callbacks ───────────────────────────────────────────────────────
  const playTickHaptic = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, []);

  const handleStop = useCallback((finalRotation: number) => {
    // Normalize rotation
    let r = finalRotation % (2 * Math.PI);
    if (r < 0) r += 2 * Math.PI;

    // The top pointer is at 3PI/2.
    // The angle under the pointer in the wheel's local unrotated space is:
    let pointerAngle = (3 * Math.PI) / 2 - r;
    if (pointerAngle < 0) pointerAngle += 2 * Math.PI;

    const sliceIndex = Math.floor(pointerAngle / ANGLE_PER_SLICE) % NUM_SLICES;
    const won = SLICES[sliceIndex].label;
    
    setWinner(won);
    
    if (won === '0') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  }, []);

  // ── Ticker Reaction ────────────────────────────────────────────────────────
  useAnimatedReaction(
    () => {
      // Calculate which slice boundary we just crossed
      // Offset by half a slice so the tick happens exactly when the line passes the top
      return Math.floor((rotation.value - ANGLE_PER_SLICE / 2) / ANGLE_PER_SLICE);
    },
    (currentTick, previousTick) => {
      if (currentTick !== previousTick && previousTick !== null) {
        runOnJS(playTickHaptic)();
      }
    }
  );

  // ── Gestures ───────────────────────────────────────────────────────────────
  const pan = Gesture.Pan()
    .onBegin((e) => {
      'worklet';
      runOnJS(setWinner)(null);
      
      const rx = e.x - CENTER.x;
      const ry = e.y - CENTER.y;
      startAngle.value = Math.atan2(ry, rx);
      startRotation.value = rotation.value;
    })
    .onUpdate((e) => {
      'worklet';
      const rx = e.x - CENTER.x;
      const ry = e.y - CENTER.y;
      const currentAngle = Math.atan2(ry, rx);
      
      let delta = currentAngle - startAngle.value;
      if (delta > Math.PI) delta -= 2 * Math.PI;
      if (delta < -Math.PI) delta += 2 * Math.PI;
      
      rotation.value = startRotation.value + delta;
    })
    .onEnd((e) => {
      'worklet';
      const rx = e.x - CENTER.x;
      const ry = e.y - CENTER.y;
      const r2 = rx * rx + ry * ry;
      // Cross product for angular velocity mapping
      const angularVelocity = (rx * e.velocityY - ry * e.velocityX) / r2;

      const minVel = 15;
      let finalVelocity = angularVelocity;
      if (Math.abs(angularVelocity) < minVel) {
        finalVelocity = angularVelocity >= 0 ? minVel : -minVel;
      }

      // 1. Spin the wheel using decay based on swipe velocity
      rotation.value = withDecay(
        {
          velocity: finalVelocity,
          deceleration: 0.999,
        },
        (finished) => {
          if (finished) {
            // 2. Wheel has slowed down, now POPMOTION SNAP it into a slot!
            let r = rotation.value % (2 * Math.PI);
            if (r < 0) r += 2 * Math.PI;
            
            // Current angle under the pointer
            let pointerAngle = (3 * Math.PI) / 2 - r;
            if (pointerAngle < 0) pointerAngle += 2 * Math.PI;

            // Find the slice we landed on
            const sliceIndex = Math.floor(pointerAngle / ANGLE_PER_SLICE);
            
            // Popmotion snap math: Calculate exact angle to center the slice
            const idealPointerAngle = sliceIndex * ANGLE_PER_SLICE + ANGLE_PER_SLICE / 2;
            let r_ideal = (3 * Math.PI) / 2 - idealPointerAngle;
            
            // Find the shortest path diff to our ideal snapped rotation
            let diff = r_ideal - r;
            if (diff > Math.PI) diff -= 2 * Math.PI;
            if (diff < -Math.PI) diff += 2 * Math.PI;

            const snapTo = rotation.value + diff;

            // Snap the wheel perfectly to the center of the pie slice!
            rotation.value = withTiming(snapTo, { duration: 300, easing: Easing.out(Easing.back(1.5)) }, (finishedSnap) => {
                if (finishedSnap) {
                    runOnJS(handleStop)(rotation.value);
                }
            });
          }
        }
      );
    });

  // ── Animations ─────────────────────────────────────────────────────────────
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}rad` }],
  }));

  // YOLO Animation Math: Animates the knob "ticking" exactly off the wheel pegs
  const flapperStyle = useAnimatedStyle(() => {
    // Unbounded smooth continuous angle under the pointer
    const pointerAngle = (3 * Math.PI) / 2 - rotation.value; 
    
    // How many segments have passed underneath?
    const divided = pointerAngle / ANGLE_PER_SLICE;
    
    // Modulo 1 gives us just the decimal remainder phase inside the slice (-1 to 1)
    const knobMod = divided % 1; 
    
    // As the decimal crosses the peg (0.001), flip the knob -35deg instantly!
    const rotateDeg = interpolate(
        knobMod,
        [-1, -0.45, -0.001, 0.001, 0.45, 1],
        [0, 0, -35, 35, 0, 0],
        Extrapolation.CLAMP
    );
    
    return {
      transform: [
        { rotate: `${rotateDeg}deg` }
      ]
    };
  });

  return (
    <View style={styles.container}>
      <Text style={styles.header}>SPIN & WIN</Text>

      <View style={styles.gameArea}>
        {/* Flapper Pointer */}
        <Animated.View style={[styles.flapper, flapperStyle]}>
          <View style={styles.flapperTriangle} />
        </Animated.View>

        {/* The Wheel */}
        <GestureDetector gesture={pan}>
          <Animated.View style={[styles.wheelContainer, animatedStyle]}>
            <Canvas style={StyleSheet.absoluteFill}>
              {SLICES.map((slice, i) => (
                <Path key={i} path={SLICE_PATHS[i]} color={slice.color} />
              ))}
            </Canvas>

            {/* Native Text Overlay positioned radially */}
            {SLICES.map((slice, i) => {
              const angle = i * ANGLE_PER_SLICE + ANGLE_PER_SLICE / 2;
              return (
                <View
                  key={i}
                  style={[
                    styles.labelWrapper,
                    {
                      transform: [
                        { rotate: `${angle}rad` },
                        { translateX: WHEEL_RADIUS * 0.65 },
                      ],
                    },
                  ]}
                  pointerEvents="none"
                >
                  <Text style={styles.labelText}>{slice.label}</Text>
                </View>
              );
            })}
            
            {/* Center Hub */}
            <View style={styles.hubOuter}>
              <View style={styles.hubInner} />
            </View>
          </Animated.View>
        </GestureDetector>
      </View>

      {/* Results HUD */}
      <View style={styles.hud}>
        {winner ? (
          <>
            <Text style={styles.winnerText}>
              {winner === '0' ? 'BANKRUPT' : `WON ${winner}`}
            </Text>
            <Pressable 
              style={styles.spinBtn}
              onPress={() => {
                setWinner(null);
                rotation.value = withTiming(rotation.value + Math.PI * 10, { duration: 3000, easing: Easing.out(Easing.cubic) }, () => {
                  runOnJS(handleStop)(rotation.value);
                });
              }}
            >
              <Text style={styles.spinBtnText}>AUTO SPIN</Text>
            </Pressable>
          </>
        ) : (
          <Text style={styles.hintText}>Swipe to spin the wheel</Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    color: '#38bdf8',
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: 4,
    marginBottom: 60,
    textShadowColor: '#38bdf8',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  gameArea: {
    width: WHEEL_RADIUS * 2,
    height: WHEEL_RADIUS * 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
  },
  wheelContainer: {
    width: WHEEL_RADIUS * 2,
    height: WHEEL_RADIUS * 2,
    borderRadius: WHEEL_RADIUS,
    overflow: 'hidden',
    backgroundColor: '#1e293b',
    borderWidth: 4,
    borderColor: '#334155',
    elevation: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
  },
  labelWrapper: {
    position: 'absolute',
    top: WHEEL_RADIUS - 15,
    left: WHEEL_RADIUS - 30,
    width: 60,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  labelText: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '900',
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  hubOuter: {
    position: 'absolute',
    top: WHEEL_RADIUS - 20,
    left: WHEEL_RADIUS - 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#334155',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#94a3b8',
  },
  hubInner: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#f8fafc',
  },
  flapper: {
    position: 'absolute',
    top: -20,
    zIndex: 10,
    // Hinge at the top center
    transformOrigin: ['50%', '0%', 0],
  },
  flapperTriangle: {
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderLeftWidth: 15,
    borderRightWidth: 15,
    borderTopWidth: 40,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#facc15',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
  },
  hud: {
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hintText: {
    color: '#94a3b8',
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 1,
  },
  winnerText: {
    color: '#facc15',
    fontSize: 36,
    fontWeight: '900',
    letterSpacing: 2,
    marginBottom: 16,
    textShadowColor: '#facc15',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  spinBtn: {
    backgroundColor: '#38bdf8',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 30,
  },
  spinBtnText: {
    color: '#0f172a',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 2,
  },
});

export default SpinWheelGame;
