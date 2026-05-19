/**
 * PlasticPeelAnimation — Skeuomorphic "Plastic Wrap Peel" Transition
 *
 * A gesture-driven 6-8 layer animation showcasing physical CD plastic wrap peeling.
 *
 * Features:
 * 1. Base Album Layer: static high-quality album art with shadow.
 * 2. Skia Canvas Overlay:
 *    • Unpeeled plastic mask on the right of the S-curve peel edge.
 *    • LinearGradient highlights moving at 0.4x speed of drag (creating depth).
 *    • Crease lines (tension paths) stretching dynamically from the handle.
 *    • Pinching tear strip flaring out from the drag point.
 * 3. Text Overlay: "Peel to open" cropped dynamically without text wrapping.
 * 4. Drag Handle: Red circle with right arrow that scales up on touch.
 * 5. Physics Snapping: Returns to closed on <60% drag; peels off on >=60% drag.
 * 6. Delayed Reveal: Play controls fade in and track list slides up after 120ms.
 * 7. Replay / Reset feature.
 */

import React, { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Canvas, Path, Skia, LinearGradient, Group } from '@shopify/react-native-skia';
import { Play, Plus, Check, MoreHorizontal, RotateCcw } from 'lucide-react-native';
import { SPRINGS } from '@/src/theme/springs';

// ─── Layout Constants ─────────────────────────────────────────────────────────

const CARD_W = 320;
const CARD_H = 320;
const STRIP_H = 44;

// ─── Track Data ──────────────────────────────────────────────────────────────

interface Track {
  num: string;
  title: string;
  date: string;
}

const TRACKS: Track[] = [
  { num: '1', title: 'HIGHEST IN THE ROOM (REMIX)', date: 'Dec 7, 2025' },
  { num: '2', title: 'JACKBOYS', date: 'Dec 7, 2025' },
  { num: '3', title: 'GANG GANG', date: 'Dec 7, 2025' },
  { num: '4', title: 'HAD ENOUGH', date: 'Dec 7, 2025' },
  { num: '5', title: 'OUT WEST', date: 'Dec 7, 2025' },
  { num: '6', title: 'WHAT TO DO?', date: 'Dec 7, 2025' },
  { num: '7', title: 'GATTI', date: 'Dec 7, 2025' },
];

export const PlasticPeelDemo = React.memo(() => {
  const dragX = useSharedValue(0);
  const isDragging = useSharedValue(false);
  const startX = useSharedValue(0);

  // States
  const [revealComplete, setRevealComplete] = useState(false);
  const [saved, setSaved] = useState(false);
  const revealProgress = useSharedValue(0);

  // Delayed reveal transition once peeled completely
  useEffect(() => {
    if (revealComplete) {
      const t = setTimeout(() => {
        revealProgress.value = withSpring(1, SPRINGS.smooth);
      }, 120);
      return () => clearTimeout(t);
    } else {
      revealProgress.value = 0;
    }
  }, [revealComplete, revealProgress]);

  // Gesture Setup
  const gesture = Gesture.Pan()
    .onStart(() => {
      isDragging.value = true;
      startX.value = dragX.value;
    })
    .onUpdate((e) => {
      dragX.value = Math.max(0, Math.min(CARD_W, startX.value + e.translationX));
    })
    .onEnd((e) => {
      isDragging.value = false;
      const progress = dragX.value / CARD_W;

      if (progress >= 0.6 || e.velocityX > 400) {
        // Complete peel
        dragX.value = withTiming(CARD_W, { duration: 400, easing: Easing.out(Easing.quad) }, (completed) => {
          'worklet';
          if (completed) {
            runOnJS(setRevealComplete)(true);
          }
        });
      } else {
        // Spring back closed
        dragX.value = withSpring(0, SPRINGS.smooth);
      }
    });

  // ─── Skia Derived Values ───────────────────────────────────────────────────

  // Card clip boundary
  const cardClip = useDerivedValue(() => {
    const path = Skia.Path.Make();
    path.addRRect(Skia.RRectXY(Skia.XYWHRect(0, 0, CARD_W, CARD_H), 16, 16));
    return path;
  });

  // Dynamic S-curve peel edge path
  const peelPath = useDerivedValue(() => {
    const x = dragX.value;
    const path = Skia.Path.Make();

    if (x >= CARD_W) return path;
    if (x <= 0) {
      path.addRRect(Skia.RRectXY(Skia.XYWHRect(0, 0, CARD_W, CARD_H), 16, 16));
      return path;
    }

    const progress = x / CARD_W;
    const lag = 45 * Math.sin(progress * Math.PI);

    const xTop = x - lag;
    const xBottom = x - lag;
    const xMid = x;

    path.moveTo(CARD_W, 0);
    path.lineTo(xTop, 0);

    // Curve top-half
    path.cubicTo(
      xTop + lag * 0.2, CARD_H * 0.25,
      xMid - lag * 0.1, CARD_H * 0.25,
      xMid, CARD_H * 0.5
    );

    // Curve bottom-half
    path.cubicTo(
      xMid - lag * 0.1, CARD_H * 0.75,
      xBottom + lag * 0.2, CARD_H * 0.75,
      xBottom, CARD_H
    );

    path.lineTo(CARD_W, CARD_H);
    path.lineTo(CARD_W, 0);
    path.close();

    return path;
  });

  // Highlight vector start & end points (0.4x speed of drag for depth illusion)
  const startVec = useDerivedValue(() => {
    const rx = dragX.value * 0.4;
    return { x: rx - 60, y: 0 };
  });

  const endVec = useDerivedValue(() => {
    const rx = dragX.value * 0.4;
    return { x: rx + 180, y: CARD_H };
  });

  // Tension folds branching from handle to the right edge
  const creasePath1 = useDerivedValue(() => {
    const x = dragX.value;
    const path = Skia.Path.Make();
    if (x <= 0 || x >= CARD_W) return path;

    const yMid = CARD_H * 0.5;
    path.moveTo(x, yMid);
    path.quadTo(
      x + (CARD_W - x) * 0.5, yMid - 32,
      CARD_W, CARD_H * 0.15
    );
    return path;
  });

  const creasePath2 = useDerivedValue(() => {
    const x = dragX.value;
    const path = Skia.Path.Make();
    if (x <= 0 || x >= CARD_W) return path;

    const yMid = CARD_H * 0.5;
    path.moveTo(x, yMid);
    path.quadTo(
      x + (CARD_W - x) * 0.5, yMid + 32,
      CARD_W, CARD_H * 0.85
    );
    return path;
  });

  // Tear strip path - pinches at handle, flares out to right
  const stripPath = useDerivedValue(() => {
    const x = dragX.value;
    const path = Skia.Path.Make();
    if (x >= CARD_W) return path;

    const yMid = CARD_H * 0.5;
    const stripH = 38;

    path.moveTo(x, yMid);
    path.quadTo(
      x + 24, yMid - stripH * 0.5,
      CARD_W, yMid - stripH * 0.5
    );
    path.lineTo(CARD_W, yMid + stripH * 0.5);
    path.quadTo(
      x + 24, yMid + stripH * 0.5,
      x, yMid
    );
    path.close();
    return path;
  });

  // ─── Reanimated Style Bindings ─────────────────────────────────────────────

  const handleStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: dragX.value - 22 },
        { scale: withSpring(isDragging.value ? 1.15 : 1, SPRINGS.snappy) },
      ],
      opacity: interpolate(dragX.value, [CARD_W - 20, CARD_W], [1, 0]),
    };
  });

  // Tear-strip text slides and crops statically relative to card
  const stripTextStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: dragX.value }],
      width: Math.max(0, CARD_W - dragX.value),
      opacity: interpolate(dragX.value, [CARD_W - 40, CARD_W], [1, 0]),
    };
  });

  const stripTextContentStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: -dragX.value }],
    };
  });

  // Delayed slide/fade-in of album content
  const revealStyle = useAnimatedStyle(() => {
    return {
      opacity: revealProgress.value,
      transform: [
        { translateY: interpolate(revealProgress.value, [0, 1], [36, 0]) },
      ],
    };
  });

  const albumScaleStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { scale: interpolate(dragX.value, [0, CARD_W], [0.97, 1], Extrapolation.CLAMP) },
      ],
    };
  });

  const handleReset = () => {
    revealProgress.value = 0;
    setRevealComplete(false);
    dragX.value = withSpring(0, SPRINGS.smooth);
  };

  return (
    <ScrollView style={st.root} contentContainerStyle={st.scrollContainer} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={st.header}>
        <Text style={st.headerText}>Now Playing</Text>
        {revealComplete && (
          <Pressable onPress={handleReset} style={st.resetBtn}>
            <RotateCcw size={16} color="#8e8e93" />
            <Text style={st.resetText}>Wrap Album</Text>
          </Pressable>
        )}
      </View>

      {/* Album Stage */}
      <View style={st.cardShadow}>
        <Animated.View style={[st.cardContainer, albumScaleStyle]}>
          {/* Base Album Cover */}
          <Image
            source={require('@/assets/images/jackboys-album.png')}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
          />

          {/* Skeuomorphic Plastic Layers */}
          {!revealComplete && (
            <GestureDetector gesture={gesture}>
              <View style={StyleSheet.absoluteFill}>
                {/* Skia Render Layer */}
                <Canvas style={StyleSheet.absoluteFill}>
                  <Group clip={cardClip}>
                    {/* Glossy overlay clipped to card bounds */}
                    <Path path={peelPath} color="rgba(255, 255, 255, 0.04)" style="fill" />
                    
                    {/* Reflections sliding at 0.4x drag position */}
                    <Path path={peelPath} style="fill">
                      <LinearGradient
                        start={startVec}
                        end={endVec}
                        colors={[
                          'rgba(255, 255, 255, 0.00)',
                          'rgba(255, 255, 255, 0.32)',
                          'rgba(255, 255, 255, 0.04)',
                          'rgba(255, 255, 255, 0.38)',
                          'rgba(255, 255, 255, 0.00)',
                        ]}
                        positions={[0, 0.22, 0.5, 0.78, 1]}
                      />
                    </Path>

                    {/* Creases and Tension paths */}
                    <Path path={creasePath1} color="rgba(255, 255, 255, 0.12)" style="stroke" strokeWidth={1.5} />
                    <Path path={creasePath2} color="rgba(255, 255, 255, 0.12)" style="stroke" strokeWidth={1.5} />

                    {/* Metallic Strip */}
                    <Path path={stripPath} color="rgba(255, 255, 255, 0.22)" style="fill" />
                  </Group>
                </Canvas>

                {/* Peel to Open Text Overlay */}
                <Animated.View style={[st.tearStripTextContainer, stripTextStyle]} pointerEvents="none">
                  <Animated.View style={[st.tearStripTextContent, stripTextContentStyle]}>
                    <Text style={st.tearStripText}>Peel to open</Text>
                  </Animated.View>
                </Animated.View>

                {/* Red Circular Drag Handle */}
                <Animated.View style={[st.handle, handleStyle]} pointerEvents="none">
                  <Text style={st.handleArrow}>➔</Text>
                </Animated.View>
              </View>
            </GestureDetector>
          )}
        </Animated.View>
      </View>

      {/* Revealed Track metadata & List */}
      <Animated.View style={[st.revealArea, revealStyle]}>
        <View style={st.metaContainer}>
          <View style={st.metaLeft}>
            <Text style={st.title}>JACKBOYS</Text>
            <Text style={st.subtitle}>cactus.rylan · 7 tracks · 21m 18s</Text>
          </View>
          <View style={st.playCircle}>
            <Play size={24} color="#000" fill="#000" style={st.playIcon} />
          </View>
        </View>

        {/* Action Button */}
        <Pressable
          onPress={() => setSaved(!saved)}
          style={[st.saveBtn, saved && st.saveBtnActive]}
        >
          {saved ? (
            <>
              <Check size={16} color="#fff" />
              <Text style={st.saveText}>Saved to library</Text>
            </>
          ) : (
            <>
              <Plus size={16} color="#fff" />
              <Text style={st.saveText}>Save to library</Text>
            </>
          )}
        </Pressable>

        {/* Track List */}
        <View style={st.tracklist}>
          {TRACKS.map((t) => (
            <View key={t.num} style={st.trackItem}>
              <Text style={st.trackNum}>{t.num}</Text>
              <View style={st.trackText}>
                <Text style={st.trackTitle}>{t.title}</Text>
                <Text style={st.trackDate}>{t.date}</Text>
              </View>
              <Pressable style={st.trackMenu}>
                <MoreHorizontal size={20} color="#8e8e93" />
              </Pressable>
            </View>
          ))}
        </View>
      </Animated.View>
    </ScrollView>
  );
});

PlasticPeelDemo.displayName = 'PlasticPeelDemo';
export default PlasticPeelDemo;

// ─── Styles ───────────────────────────────────────────────────────────────────

const st = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#000',
  },
  scrollContainer: {
    alignItems: 'center',
    paddingTop: 54,
    paddingBottom: 48,
    paddingHorizontal: 24,
  },

  // Header styling
  header: {
    width: CARD_W,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  headerText: {
    color: '#8e8e93',
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
    backgroundColor: '#1c1c1e',
  },
  resetText: {
    color: '#8e8e93',
    fontSize: 11,
    fontWeight: '600',
  },

  // Album Card Wrapper
  cardShadow: {
    width: CARD_W,
    height: CARD_H,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.55,
    shadowRadius: 24,
    elevation: 8,
    backgroundColor: '#18181b',
    marginBottom: 28,
  },
  cardContainer: {
    width: '100%',
    height: '100%',
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
  },

  // Horizontal Tear-Strip overlay
  tearStripTextContainer: {
    position: 'absolute',
    top: CARD_H * 0.5 - STRIP_H * 0.5,
    height: STRIP_H,
    overflow: 'hidden',
  },
  tearStripTextContent: {
    width: CARD_W,
    height: STRIP_H,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tearStripText: {
    color: 'rgba(255, 255, 255, 0.72)',
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 1.2,
  },

  // Pull Handle
  handle: {
    position: 'absolute',
    left: 0,
    top: CARD_H * 0.5 - 22,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#eb2f2f',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 4,
  },
  handleArrow: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },

  // Reveal Details
  revealArea: {
    width: CARD_W,
  },
  metaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  metaLeft: {
    flex: 1,
    marginRight: 16,
  },
  title: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    color: '#8e8e93',
    fontSize: 14,
    marginTop: 4,
  },
  playCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playIcon: {
    marginLeft: 3,
  },

  // Save to Library Button
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    width: '100%',
    height: 48,
    borderRadius: 12,
    backgroundColor: '#1c1c1e',
    marginBottom: 28,
  },
  saveBtnActive: {
    backgroundColor: '#2563eb',
  },
  saveText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },

  // Track List
  tracklist: {
    width: '100%',
    gap: 16,
  },
  trackItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  trackNum: {
    color: '#8e8e93',
    fontSize: 14,
    fontWeight: '600',
    width: 24,
  },
  trackText: {
    flex: 1,
  },
  trackTitle: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  trackDate: {
    color: '#8e8e93',
    fontSize: 12,
    marginTop: 2,
  },
  trackMenu: {
    padding: 4,
  },
});
