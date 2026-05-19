/**
 * WalletProvisioningDemo — Apple Wallet "Adding Card"
 *
 * Exact replica of the HTML canvas particle physics and screen flow:
 *
 * 1. NFC Scan Screen — "Place iPhone on Back of Card" (initial screen, pulsing illustration).
 * 2. Cross-fade to Adding Screen (elapsed clock starts).
 * 3. Particle Shimmer — particles drift and fade in over 320x202 region.
 * 4. Phase changes:
 *    • 0ms - 1600ms: "Contacting the Card Issuer..."
 *    • 1600ms - 3000ms: "Adding to Wallet..."
 *    • 3000ms+: "Your card has been added to Wallet." (checkmark appears, real card fades in, particles start falling).
 * 5. After 6500ms: Cross-fades back to NFC screen, which now displays the "Replay Animation" button.
 *
 * All animation states, timing, and rendering live 100% on the UI thread.
 */

import React, { useEffect, useState } from 'react';
import { Dimensions, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useFrameCallback,
  useSharedValue,
  useDerivedValue,
  withRepeat,
  withSequence,
  withTiming,
  SharedValue,
} from 'react-native-reanimated';
import { Canvas, Path, Skia } from '@shopify/react-native-skia';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Path as SvgPath } from 'react-native-svg';

// ─── Layout Constants ─────────────────────────────────────────────────────────

const CARD_W = 320;
const CARD_H = 202;

// ─── Particle Setup ──────────────────────────────────────────────────────────

const PARTICLE_COUNT = 280;

interface ParticleStaticData {
  x: number;
  y: number;
  size: number;
  brightness: number;
  spawnDelay: number;
  driftAmpX: number;
  driftAmpY: number;
  driftSpeed: number;
  fallDelay: number;
  vy0: number;
}

// Generate static data once to keep it pure and avoid re-renders
const PARTICLES: ParticleStaticData[] = Array.from({ length: PARTICLE_COUNT }, () => {
  return {
    x: Math.random() * CARD_W,
    y: Math.random() * CARD_H,
    size: Math.random() * 2.5 + 0.5,
    brightness: Math.random() * 0.6 + 0.2,
    spawnDelay: Math.random() * 1200,
    driftAmpX: (Math.random() - 0.5) * 5,
    driftAmpY: (Math.random() - 0.5) * 3,
    driftSpeed: 0.5 + Math.random() * 1.5,
    fallDelay: 2800 + Math.random() * 1800,
    vy0: 0.3 + Math.random() * 0.5,
  };
});

// ─── Shimmer Canvas ──────────────────────────────────────────────────────────

const BIN_COUNT = 8;

interface ShimmerCanvasProps {
  elapsedMs: SharedValue<number>;
}

const ShimmerCanvas = React.memo(({ elapsedMs }: ShimmerCanvasProps) => {
  // Compute paths in one worklet call
  const paths = useDerivedValue(() => {
    const elapsed = elapsedMs.value;
    const skPaths = Array.from({ length: BIN_COUNT }, () => Skia.Path.Make());

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const p = PARTICLES[i];
      const t = elapsed - p.spawnDelay;
      if (t < 0) continue;

      let cx = p.x;
      let cy = p.y;
      let opacity = 0;
      let size = p.size;

      if (elapsed <= p.fallDelay) {
        // Active drift state
        const n_frames = t * 0.06; // ~60fps scaling
        opacity = Math.min(p.brightness, n_frames * 0.025);
        const dx = p.driftAmpX * Math.sin(t * 0.001 * p.driftSpeed);
        const dy = p.driftAmpY * Math.cos(t * 0.001 * p.driftSpeed);
        cx += dx;
        cy += dy;
      } else {
        // Falling state
        const t_fall = elapsed - p.fallDelay;
        const n_fall_frames = t_fall * 0.06;

        const t_at_fall = p.fallDelay - p.spawnDelay;
        const n_at_fall_frames = t_at_fall * 0.06;
        const opacity_at_fall = Math.min(p.brightness, n_at_fall_frames * 0.025);
        const dx_at_fall = p.driftAmpX * Math.sin(p.fallDelay * 0.001 * p.driftSpeed);
        const dy_at_fall = p.driftAmpY * Math.cos(p.fallDelay * 0.001 * p.driftSpeed);

        cx += dx_at_fall;
        cy += dy_at_fall + p.vy0 * (Math.pow(1.03, n_fall_frames) - 1) / 0.03;
        opacity = opacity_at_fall - n_fall_frames * 0.012;
        size = p.size * (opacity / p.brightness);
      }

      if (opacity <= 0.01) continue;

      // Classify into opacity bins
      const binIndex = Math.min(BIN_COUNT - 1, Math.floor(opacity * BIN_COUNT));
      skPaths[binIndex].addCircle(cx, cy, size);
    }

    return skPaths;
  });

  // Extract separate shared values for each Path element safely (react rule of hooks compliant)
  const path0 = useDerivedValue(() => paths.value[0]);
  const path1 = useDerivedValue(() => paths.value[1]);
  const path2 = useDerivedValue(() => paths.value[2]);
  const path3 = useDerivedValue(() => paths.value[3]);
  const path4 = useDerivedValue(() => paths.value[4]);
  const path5 = useDerivedValue(() => paths.value[5]);
  const path6 = useDerivedValue(() => paths.value[6]);
  const path7 = useDerivedValue(() => paths.value[7]);

  return (
    <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
      <Path path={path0} color="rgba(255, 255, 255, 0.125)" style="fill" />
      <Path path={path1} color="rgba(255, 255, 255, 0.250)" style="fill" />
      <Path path={path2} color="rgba(255, 255, 255, 0.375)" style="fill" />
      <Path path={path3} color="rgba(255, 255, 255, 0.500)" style="fill" />
      <Path path={path4} color="rgba(255, 255, 255, 0.625)" style="fill" />
      <Path path={path5} color="rgba(255, 255, 255, 0.750)" style="fill" />
      <Path path={path6} color="rgba(255, 255, 255, 0.875)" style="fill" />
      <Path path={path7} color="rgba(255, 255, 255, 1.000)" style="fill" />
    </Canvas>
  );
});
ShimmerCanvas.displayName = 'ShimmerCanvas';

// ─── Card Face Component ─────────────────────────────────────────────────────

const CardFace = React.memo(() => {
  return (
    <View style={st.cardBg}>
      <LinearGradient
        colors={['#0a3d7a', '#0d5cb6', '#1a7abf', '#0d4a8f']}
        locations={[0, 0.4, 0.7, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={st.cardPattern} />
      <View style={st.cardArc} />
      <View style={st.cardArc2} />
      <View style={st.cardCircle}>
        <Svg width="36" height="36" viewBox="0 0 36 36">
          <Circle cx="18" cy="18" r="14" stroke="rgba(255,255,255,0.3)" strokeWidth="1" fill="none" />
          <SvgPath d="M10 14 C10 8, 26 8, 26 14" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" fill="none" />
        </Svg>
      </View>
      <Text style={st.cardLogo}>citi</Text>
      <Text style={st.cardRewards}>REWARDS</Text>
      <Text style={st.cardLast4}>•••• 2435</Text>
      <Text style={st.cardWorld}>world</Text>
      <View style={st.cardMc}>
        <View style={st.mcRed} />
        <View style={st.mcOrange} />
      </View>
    </View>
  );
});
CardFace.displayName = 'CardFace';

// ─── Spinner ─────────────────────────────────────────────────────────────────

const Spinner = React.memo(() => {
  const rot = useSharedValue(0);
  useEffect(() => {
    rot.value = withRepeat(
      withTiming(360, { duration: 1000, easing: Easing.linear }),
      -1,
      false
    );
  }, [rot]);
  const style = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rot.value}deg` }],
  }));
  return <Animated.Text style={[st.spinner, style]}>✳</Animated.Text>;
});
Spinner.displayName = 'Spinner';

// ─── Phase Type ──────────────────────────────────────────────────────────────

type Phase = 'nfc' | 'contacting' | 'adding' | 'done';

// ─── Main Screen Component ───────────────────────────────────────────────────

export const WalletProvisioningDemo = React.memo(() => {
  // Screens opacity cross-fade logic
  const crossFade = useSharedValue(0); // 0 = NFC, 1 = Adding
  const cardOpacity = useSharedValue(0);

  // Time metrics inside particle animation
  const isClockRunning = useSharedValue(false);
  const particleStartMs = useSharedValue(0);
  const particleElapsedMs = useSharedValue(0);

  // Pulsing NFC phone animation scale
  const nfcPulse = useSharedValue(1);

  // States for JS rendering
  const [phase, setPhase] = useState<Phase>('nfc');
  const [hasReplayed, setHasReplayed] = useState(false);

  // Frame clock updates the particle elapsed ms
  useFrameCallback((info) => {
    'worklet';
    if (!isClockRunning.value) return;
    const now = info.timestamp ?? 0;
    if (particleStartMs.value === 0) {
      particleStartMs.value = now;
    }
    particleElapsedMs.value = now - particleStartMs.value;
  });

  // Handle flow transitions via timeouts mimicking standard timelines
  const runSequence = () => {
    // Pulse animation for NFC Card Scanner
    nfcPulse.value = withRepeat(
      withSequence(
        withTiming(1.055, { duration: 920, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 920, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );

    // 1. Standby on NFC screen, then fade to adding card view
    const t1 = setTimeout(() => {
      crossFade.value = withTiming(1, { duration: 500 });
      setPhase('contacting');
      isClockRunning.value = true;
    }, 2600);

    // 2. Transition from Contacting to Adding
    const t2 = setTimeout(() => {
      setPhase('adding');
    }, 2600 + 1600);

    // 3. Completed adding to wallet, reveal card
    const t3 = setTimeout(() => {
      setPhase('done');
      cardOpacity.value = withTiming(1, { duration: 800, easing: Easing.ease });
    }, 2600 + 3000);

    // 4. Return to NFC screen with Restart/Replay button
    const t4 = setTimeout(() => {
      crossFade.value = withTiming(0, { duration: 500 }, (completed) => {
        'worklet';
        if (completed) {
          isClockRunning.value = false;
          particleStartMs.value = 0;
          particleElapsedMs.value = 0;
          cardOpacity.value = 0;
          runOnJS(setPhase)('nfc');
          runOnJS(setHasReplayed)(true);
        }
      });
    }, 2600 + 6500);

    return { t1, t2, t3, t4 };
  };

  useEffect(() => {
    const timers = runSequence();
    return () => {
      clearTimeout(timers.t1);
      clearTimeout(timers.t2);
      clearTimeout(timers.t3);
      clearTimeout(timers.t4);
    };
  }, []);

  const handleRestart = () => {
    setPhase('nfc');
    setHasReplayed(false);
    crossFade.value = 0;
    cardOpacity.value = 0;
    isClockRunning.value = false;
    particleStartMs.value = 0;
    particleElapsedMs.value = 0;
    runSequence();
  };

  // Reanimated style bindings
  const nfcStyle = useAnimatedStyle(() => ({
    opacity: 1 - crossFade.value,
    transform: [{ scale: nfcPulse.value }],
  }));

  const addingStyle = useAnimatedStyle(() => ({
    opacity: crossFade.value,
  }));

  const cardStyle = useAnimatedStyle(() => ({
    opacity: cardOpacity.value,
  }));

  const isDone = phase === 'done';
  const subtext =
    phase === 'contacting' ? 'Contacting the Card Issuer...' :
      phase === 'adding' ? 'Adding to Wallet...' :
        'Your card has been added to Wallet.';

  return (
    <View style={st.root}>
      {/* ── NFC / Card Scanning View ── */}
      {phase === 'nfc' && (
        <Animated.View style={[st.nfcScreen, nfcStyle]}>
          <View style={st.closeBtn}>
            <Text style={st.closeBtnText}>✕</Text>
          </View>
          <View style={st.nfcIllus}>
            <View style={st.physCard}>
              <View style={st.magStripe} />
              <View style={st.nfcWaves}>
                <Text style={st.nfcWaveText}>)))</Text>
              </View>
            </View>
            <View style={st.iphone}>
              <View style={st.iphoneNotch} />
            </View>
          </View>
          <View style={st.nfcText}>
            <Text style={st.nfcTitle}>Place iPhone on Back of Card</Text>
            <Text style={st.nfcSub}>{'Keep in place until the card\nis read.'}</Text>
          </View>
          {hasReplayed && (
            <Pressable onPress={handleRestart} style={st.restartBtn}>
              <Text style={st.restartText}>↺ Replay Animation</Text>
            </Pressable>
          )}
        </Animated.View>
      )}

      {/* ── Adding to Wallet View ── */}
      {phase !== 'nfc' && (
        <Animated.View style={[st.screen, addingStyle]}>
          <View style={st.cardArea}>
            <Animated.View style={[StyleSheet.absoluteFill, cardStyle]}>
              <CardFace />
            </Animated.View>
            <ShimmerCanvas elapsedMs={particleElapsedMs} />
          </View>

          <View style={st.statusArea}>
            <View style={st.statusRow}>
              <Text style={st.statusTitle}>Adding Card </Text>
              {isDone ? (
                <Text style={st.checkmark}>✓</Text>
              ) : (
                <Spinner />
              )}
            </View>
            <Text style={st.statusSub}>{subtext}</Text>
            {!isDone && (
              <Text style={st.statusManual}>Enter Card Details Manually</Text>
            )}
          </View>
        </Animated.View>
      )}
    </View>
  );
});

WalletProvisioningDemo.displayName = 'WalletProvisioningDemo';
export default WalletProvisioningDemo;

// ─── Styles ───────────────────────────────────────────────────────────────────

const st = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#000',
  },

  // Adding screen details
  screen: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    paddingTop: 68,
    paddingHorizontal: 20,
  },
  cardArea: {
    width: CARD_W,
    height: CARD_H,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#181818',
    position: 'relative',
  },
  statusArea: {
    marginTop: 48,
    width: '100%',
    maxWidth: CARD_W,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '700',
  },
  checkmark: {
    color: '#2563eb',
    fontWeight: '700',
    fontSize: 20,
  },
  spinner: {
    color: '#fff',
    fontSize: 16,
  },
  statusSub: {
    color: '#8e8e93',
    fontSize: 16,
    marginTop: 4,
  },
  statusManual: {
    color: '#3a3a3c',
    fontSize: 14,
    marginTop: 20,
  },

  // NFC Scan details
  nfcScreen: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    paddingTop: 68,
    paddingHorizontal: 20,
  },
  closeBtn: {
    position: 'absolute',
    top: 52,
    left: 20,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#2c2c2e',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnText: {
    color: '#fff',
    fontSize: 14,
  },
  nfcIllus: {
    marginTop: 40,
    alignItems: 'center',
  },
  physCard: {
    width: 300,
    height: 190,
    backgroundColor: '#1c1c1e',
    borderRadius: 14,
    position: 'relative',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#2c2c2e',
  },
  magStripe: {
    width: '100%',
    height: 42,
    backgroundColor: '#2a2a2c',
    marginTop: 28,
  },
  nfcWaves: {
    position: 'absolute',
    bottom: 16,
    right: 16,
  },
  nfcWaveText: {
    color: '#3a3a3c',
    fontSize: 20,
    letterSpacing: -3,
    fontWeight: '700',
  },
  iphone: {
    width: 260,
    height: 180,
    backgroundColor: '#1c1c1e',
    borderRadius: 36,
    marginTop: -20,
    borderWidth: 3,
    borderColor: '#2c2c2e',
    alignItems: 'center',
    paddingTop: 14,
  },
  iphoneNotch: {
    width: 72,
    height: 24,
    backgroundColor: '#000',
    borderRadius: 12,
  },
  nfcText: {
    width: '100%',
    maxWidth: CARD_W,
    marginTop: 28,
  },
  nfcTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '700',
  },
  nfcSub: {
    color: '#8e8e93',
    fontSize: 16,
    marginTop: 4,
  },
  restartBtn: {
    marginTop: 24,
    backgroundColor: '#1c1c1e',
    borderWidth: 1,
    borderColor: '#3a3a3c',
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 20,
  },
  restartText: {
    color: '#fff',
    fontSize: 14,
  },

  // Citi Card Styling Elements
  cardBg: {
    width: '100%',
    height: '100%',
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
  },
  cardPattern: {
    position: 'absolute',
    inset: 0,
    borderRadius: 16,
  },
  cardArc: {
    position: 'absolute',
    top: -10,
    right: -10,
    width: 150,
    height: 150,
    borderWidth: 20,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 75,
  },
  cardArc2: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 110,
    height: 110,
    borderWidth: 12,
    borderColor: 'rgba(255,255,255,0.07)',
    borderRadius: 55,
  },
  cardLogo: {
    position: 'absolute',
    top: 16,
    left: 18,
    fontSize: 22,
    fontWeight: '900',
    color: '#fff',
    fontFamily: 'serif',
    letterSpacing: -1,
  },
  cardRewards: {
    position: 'absolute',
    top: 20,
    left: 72,
    fontSize: 9,
    color: 'rgba(255,255,255,0.7)',
    letterSpacing: 2,
    fontWeight: 'bold',
  },
  cardCircle: {
    position: 'absolute',
    top: 40,
    right: 45,
    width: 62,
    height: 62,
    borderRadius: 31,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.4)',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  cardLast4: {
    position: 'absolute',
    bottom: 22,
    left: 18,
    color: 'rgba(255,255,255,0.7)',
    fontSize: 13,
    fontFamily: 'monospace',
    letterSpacing: 2,
  },
  cardWorld: {
    position: 'absolute',
    bottom: 38,
    right: 16,
    fontSize: 9,
    color: 'rgba(255,255,255,0.6)',
    fontWeight: 'bold',
  },
  cardMc: {
    position: 'absolute',
    bottom: 18,
    right: 14,
    flexDirection: 'row',
  },
  mcRed: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#eb001b',
    opacity: 0.9,
  },
  mcOrange: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#f79e1b',
    opacity: 0.9,
    marginLeft: -10,
  },
});
