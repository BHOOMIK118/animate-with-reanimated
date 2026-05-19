import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useDerivedValue,
  withSpring,
  interpolate,
  Extrapolation,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { Canvas, RoundedRect, Shadow, LinearGradient as SkiaLinearGradient, vec } from '@shopify/react-native-skia';
import { Info, X, ArrowUp, Shield, Circle, Zap } from 'lucide-react-native';
import { SPRINGS } from '@/src/theme/springs';

const CARD_W = 320;
const CARD_H = 460;

export const AdobeCardFlip = () => {
  // Drive the rotation target based on gesture
  const targetRotation = useSharedValue(0);
  const startRotation = useSharedValue(0);

  // Smoothly interpolate towards the target rotation to give physical inertia
  const rotation = useDerivedValue(() => {
    return withSpring(targetRotation.value, {
      damping: 18,
      stiffness: 120,
      mass: 0.8,
    });
  });

  const pan = Gesture.Pan()
    .activeOffsetX([-10, 10])
    .onStart(() => {
      startRotation.value = targetRotation.value;
    })
    .onUpdate((e) => {
      // Map drag distance to degrees. 1 full width drag = 180 degrees.
      // Negative drag (right to left) increases rotation.
      targetRotation.value = startRotation.value - (e.translationX / CARD_W) * 180;
    })
    .onEnd((e) => {
      // Add velocity for inertia
      const projected = targetRotation.value - e.velocityX * 0.15;

      // Snap to nearest 180 degrees
      const snapPoints = [0, 180, 360, -180, -360];
      let nearest = 0;
      let minDist = Infinity;
      snapPoints.forEach(p => {
        const dist = Math.abs(projected - p);
        if (dist < minDist) {
          minDist = dist;
          nearest = p;
        }
      });

      targetRotation.value = nearest;
    });

  // Calculate normalized rotation 0-180 for interpolations
  const modRot = useDerivedValue(() => {
    let r = Math.abs(rotation.value) % 360;
    if (r > 180) r = 360 - r;
    return r; // ranges from 0 to 180. 90 is perfectly sideways.
  });

  // ─── 3D Transforms ─────────────────────────────────────────────────────────

  // Camera depth scale compensation (shrinks at 90 deg)
  const containerStyle = useAnimatedStyle(() => {
    const scale = interpolate(modRot.value, [0, 90, 180], [1, 0.92, 1], Extrapolation.CLAMP);
    return {
      transform: [{ scale }],
    };
  });

  // Front face rotates from 0 to 180
  const frontStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { perspective: 1200 },
        { rotateY: `${rotation.value}deg` }
      ],
      backfaceVisibility: 'hidden',
      zIndex: modRot.value < 90 ? 2 : 1,
    };
  });

  // Back face is offset by 180 degrees
  const backStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { perspective: 1200 },
        { rotateY: `${rotation.value + 180}deg` }
      ],
      backfaceVisibility: 'hidden',
      zIndex: modRot.value >= 90 ? 2 : 1,
    };
  });

  // ─── Skia Shadows ──────────────────────────────────────────────────────────

  // Shadow stretches horizontally, shrinks vertically at 90 deg, becomes sharper
  const shadowBlur = useDerivedValue(() => interpolate(modRot.value, [0, 90, 180], [24, 8, 24]));
  const shadowOpacity = useDerivedValue(() => interpolate(modRot.value, [0, 90, 180], [0.15, 0.4, 0.15]));
  const shadowColor = useDerivedValue(() => `rgba(0, 0, 0, ${shadowOpacity.value})`);

  // Shrink the shadow's width as the card rotates to maintain perspective logic
  const shadowTransform = useDerivedValue(() => {
    return [{ scaleX: Math.cos(modRot.value * (Math.PI / 180)) }];
  });

  // ─── Lighting Reflections ──────────────────────────────────────────────────

  const frontHighlightStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: interpolate(rotation.value % 360, [0, 90, 180], [-CARD_W, 0, CARD_W]) }],
      opacity: interpolate(modRot.value, [0, 45, 90], [0, 0.5, 0], Extrapolation.CLAMP),
    };
  });

  const backHighlightStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: interpolate(rotation.value % 360, [180, 270, 360], [-CARD_W, 0, CARD_W]) }],
      opacity: interpolate(modRot.value, [90, 135, 180], [0, 0.5, 0], Extrapolation.CLAMP),
    };
  });

  // ─── Parallax Depth ────────────────────────────────────────────────────────

  const parallaxStyle = useAnimatedStyle(() => {
    const pX = interpolate(modRot.value, [0, 90, 180], [0, -15, 0]);
    return {
      transform: [{ translateX: pX }],
    };
  });

  const backParallaxStyle = useAnimatedStyle(() => {
    const pX = interpolate(modRot.value, [0, 90, 180], [0, 15, 0]);
    return {
      transform: [{ translateX: pX }],
    };
  });

  // Flip triggers
  const flipToBack = () => {
    targetRotation.value = 180;
  };
  const flipToFront = () => {
    targetRotation.value = 0;
  };

  return (
    <View style={st.root}>
      <Text style={st.title}>Adobe-Style 3D Card Flip</Text>
      <Text style={st.subtitle}>Drag left or right to flip. Notice the depth, parallax, dynamic shadows</Text>

      <GestureDetector gesture={pan}>
        <Animated.View style={[st.cardWrapper, containerStyle]}>

          {/* Skia Realistic Drop Shadow */}
          <View style={[StyleSheet.absoluteFill, { zIndex: 0 }]} pointerEvents="none">
            <Canvas style={StyleSheet.absoluteFill}>
              <RoundedRect x={0} y={0} width={CARD_W} height={CARD_H} r={32} color="transparent">
                <Shadow dx={0} dy={16} blur={shadowBlur} color={shadowColor} />
              </RoundedRect>
            </Canvas>
          </View>

          {/* FRONT FACE */}
          <Animated.View style={[st.face, st.frontFace, frontStyle]} pointerEvents={modRot.value < 90 ? 'auto' : 'none'}>
            <Animated.View style={[st.contentContainer, parallaxStyle]}>
              <View style={st.headerRow}>
                <View style={st.appIcon}>
                  <View style={st.appIconInner}>
                    <Circle size={16} color="#3b82f6" fill="#3b82f6" />
                  </View>
                </View>
                <Pressable onPress={flipToBack} style={st.infoBtn}>
                  <Info size={16} color="#a1a1aa" />
                </Pressable>
              </View>

              <Text style={st.cardTitle}>Ascend</Text>
              <Text style={st.cardDesc}>Tilt and tap your way to the top!</Text>

              <View style={st.spacer} />

              <Pressable style={st.addBtn}>
                <Text style={st.addText}>Add</Text>
              </Pressable>
            </Animated.View>

            {/* Skia Lighting Overlay */}
            <Animated.View style={[StyleSheet.absoluteFill, st.lightingOverlay, frontHighlightStyle]} pointerEvents="none">
              <Canvas style={StyleSheet.absoluteFill}>
                <RoundedRect x={0} y={0} width={CARD_W} height={CARD_H} r={32}>
                  <SkiaLinearGradient
                    start={vec(0, 0)}
                    end={vec(CARD_W, 0)}
                    colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.7)', 'rgba(255,255,255,0)']}
                  />
                </RoundedRect>
              </Canvas>
            </Animated.View>
          </Animated.View>

          {/* BACK FACE */}
          <Animated.View style={[st.face, st.backFace, backStyle]} pointerEvents={modRot.value >= 90 ? 'auto' : 'none'}>
            <Animated.ScrollView
              style={[st.contentContainer, backParallaxStyle]}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 24 }}
            >
              <View style={st.headerRow}>
                <View style={[st.appIcon, { transform: [{ scale: 0.8 }] }]}>
                  <View style={st.appIconInner}>
                    <Circle size={12} color="#3b82f6" fill="#3b82f6" />
                  </View>
                </View>
                <Pressable onPress={flipToFront} style={st.closeBtn}>
                  <X size={18} color="#71717a" />
                </Pressable>
              </View>

              <Text style={st.backTitle}>Ascend: Reach New Heights!</Text>
              <Text style={st.backSubtitle}>
                Compete and soar to new heights—navigate obstacles, grab power-ups, and beat your high score with friends!
              </Text>

              <Text style={st.howItWorks}>How it works</Text>

              <View style={st.featureList}>
                <View style={st.featureItem}>
                  <Circle size={24} color="#3b82f6" fill="#3b82f6" style={st.featureIcon} />
                  <View style={st.featureText}>
                    <Text style={st.featureLabel}>Compete to Climb</Text>
                    <Text style={st.featureDesc}>Jump from platform to platform, avoiding obstacles and collecting power-ups to reach record heights.</Text>
                  </View>
                </View>

                <View style={st.featureItem}>
                  <ArrowUp size={24} color="#10b981" strokeWidth={3} style={st.featureIcon} />
                  <View style={st.featureText}>
                    <Text style={st.featureLabel}>Spring Power-Up</Text>
                    <Text style={st.featureDesc}>Grab the spring boost to soar higher and beat your best.</Text>
                  </View>
                </View>

                <View style={st.featureItem}>
                  <Shield size={24} color="#3b82f6" fill="#3b82f6" style={st.featureIcon} />
                  <View style={st.featureText}>
                    <Text style={st.featureLabel}>Shield Up</Text>
                    <Text style={st.featureDesc}>Use the shield to block obstacles and stay in the game.</Text>
                  </View>
                </View>
              </View>
            </Animated.ScrollView>

            {/* Skia Lighting Overlay */}
            <Animated.View style={[StyleSheet.absoluteFill, st.lightingOverlay, backHighlightStyle]} pointerEvents="none">
              <Canvas style={StyleSheet.absoluteFill}>
                <RoundedRect x={0} y={0} width={CARD_W} height={CARD_H} r={32}>
                  <SkiaLinearGradient
                    start={vec(0, 0)}
                    end={vec(CARD_W, 0)}
                    colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.7)', 'rgba(255,255,255,0)']}
                  />
                </RoundedRect>
              </Canvas>
            </Animated.View>
          </Animated.View>

        </Animated.View>
      </GestureDetector>
    </View>
  );
};

export default AdobeCardFlip;

const st = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#f4f4f5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#18181b',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#71717a',
    textAlign: 'center',
    paddingHorizontal: 32,
    marginBottom: 40,
  },
  cardWrapper: {
    width: CARD_W,
    height: CARD_H,
    position: 'relative',
  },
  face: {
    position: 'absolute',
    width: CARD_W,
    height: CARD_H,
    borderRadius: 32,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e4e4e7',
    overflow: 'hidden',
  },
  frontFace: {
    padding: 24,
  },
  backFace: {
    padding: 24,
    backgroundColor: '#fafafa',
  },
  contentContainer: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  appIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#fbbf24',
    alignItems: 'center',
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  appIconInner: {
    width: '100%',
    height: '40%',
    backgroundColor: '#ef4444',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 2,
  },
  infoBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f4f4f5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#e4e4e7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#09090b',
    marginBottom: 8,
  },
  cardDesc: {
    fontSize: 16,
    color: '#71717a',
    lineHeight: 22,
  },
  spacer: {
    flex: 1,
  },
  addBtn: {
    backgroundColor: '#f4f4f5',
    paddingVertical: 14,
    borderRadius: 24,
    alignItems: 'center',
  },
  addText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#09090b',
  },
  lightingOverlay: {
    mixBlendMode: 'overlay',
  },

  // Back face typography
  backTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#09090b',
    lineHeight: 28,
    marginBottom: 8,
  },
  backSubtitle: {
    fontSize: 15,
    color: '#52525b',
    lineHeight: 22,
    marginBottom: 24,
  },
  howItWorks: {
    fontSize: 18,
    fontWeight: '700',
    color: '#09090b',
    marginBottom: 16,
  },
  featureList: {
    gap: 20,
  },
  featureItem: {
    flexDirection: 'row',
    gap: 16,
  },
  featureIcon: {
    marginTop: 2,
  },
  featureText: {
    flex: 1,
  },
  featureLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#09090b',
    marginBottom: 4,
  },
  featureDesc: {
    fontSize: 14,
    color: '#71717a',
    lineHeight: 20,
  },
});
