import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withDelay,
  interpolate,
  Extrapolation,
  runOnJS,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { SPRINGS } from '@/src/theme/springs';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH - 48;

// ─────────────────────────────────────────────────────────────────────────────
// SharedCardExpansion
//
// Card expands from a compact preview (120pt) to full detail (420pt) via
// interpolate on height — never mount/unmount the content.
// Toggling the tree kills the animation and causes layout flicker.
// ─────────────────────────────────────────────────────────────────────────────

export const SharedCardExpansion = React.memo(() => {
  // 0 = collapsed, 1 = expanded
  const expanded = useSharedValue(0);

  // ── Card container ──────────────────────────────────────────────────────────
  const cardStyle = useAnimatedStyle(() => ({
    height: interpolate(expanded.value, [0, 1], [120, 420], Extrapolation.CLAMP),
    borderRadius: interpolate(expanded.value, [0, 1], [16, 28], Extrapolation.CLAMP),
  }));

  // ── Overlay (darkens as card expands) ───────────────────────────────────────
  const overlayStyle = useAnimatedStyle(() => ({
    opacity: interpolate(expanded.value, [0, 1], [0.3, 0.65], Extrapolation.CLAMP),
  }));

  // ── Title: slides up and grows ──────────────────────────────────────────────
  const titleStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(
          expanded.value,
          [0, 1],
          [0, -90],
          Extrapolation.CLAMP,
        ),
      },
    ],
    fontSize: interpolate(expanded.value, [0, 1], [16, 22], Extrapolation.CLAMP),
  }));

  // ── Description: fades in, slides up slightly ───────────────────────────────
  const descStyle = useAnimatedStyle(() => ({
    opacity: interpolate(expanded.value, [0.4, 1], [0, 1], Extrapolation.CLAMP),
    transform: [
      {
        translateY: interpolate(
          expanded.value,
          [0.4, 1],
          [12, 0],
          Extrapolation.CLAMP,
        ),
      },
    ],
  }));

  // ── Tag row: fades in late ───────────────────────────────────────────────────
  const tagsStyle = useAnimatedStyle(() => ({
    opacity: interpolate(expanded.value, [0.6, 1], [0, 1], Extrapolation.CLAMP),
  }));

  // ── Tap gesture ─────────────────────────────────────────────────────────────
  const gesture = Gesture.Tap().onEnd(() => {
    'worklet';
    if (expanded.value > 0.5) {
      expanded.value = withSpring(0, SPRINGS.smooth);
    } else {
      expanded.value = withSpring(1, SPRINGS.smooth);
    }
  });

  return (
    <View style={styles.root}>
      <GestureDetector gesture={gesture}>
        <Animated.View style={[styles.card, cardStyle]}>
          {/* Background image / colour layer */}
          <View style={styles.bg}>
            {/* Purple → cyan diagonal gradient simulation */}
            <View style={styles.bgPrimary} />
            <View style={styles.bgAccent} />
          </View>

          {/* Dark overlay */}
          <Animated.View style={[StyleSheet.absoluteFill, styles.overlay, overlayStyle]} />

          {/* Content — always in the tree, visibility driven by interpolate */}
          <View style={styles.contentArea}>
            {/* Category pill */}
            <View style={styles.pill}>
              <Text style={styles.pillText}>TRANSITION</Text>
            </View>

            {/* Title — slides up as card opens */}
            <Animated.Text style={[styles.title, titleStyle]}>
              Shared Card{'\n'}Expansion
            </Animated.Text>

            {/* Description — fades in once expanded */}
            <Animated.View style={[styles.descBlock, descStyle]}>
              <Text style={styles.desc}>
                A card expands from a compact preview to full detail using{' '}
                <Text style={styles.descHighlight}>interpolate on height</Text>
                {' '}— never mount/unmount the inner content. Toggling the tree
                kills the spring and causes layout flicker.
              </Text>

              <Animated.View style={[styles.tagRow, tagsStyle]}>
                {['spring', 'layout', 'gesture', 'interpolate'].map((tag) => (
                  <View key={tag} style={styles.tag}>
                    <Text style={styles.tagText}>{tag}</Text>
                  </View>
                ))}
              </Animated.View>

              <View style={styles.hintRow}>
                <Text style={styles.hint}>Tap to collapse ↑</Text>
              </View>
            </Animated.View>

            {/* Collapsed hint — only visible when collapsed */}
            <Animated.View
              style={[
                styles.collapsedHint,
                {
                  // Inverse of descStyle opacity
                  ...useAnimatedStyle(() => ({
                    opacity: interpolate(
                      expanded.value,
                      [0, 0.4],
                      [1, 0],
                      Extrapolation.CLAMP,
                    ),
                  })),
                },
              ]}
            >
              <Text style={styles.hint}>Tap to expand ↓</Text>
            </Animated.View>
          </View>
        </Animated.View>
      </GestureDetector>

      <Text style={styles.caption}>
        interpolate on height • spring physics • always mounted
      </Text>
    </View>
  );
});
SharedCardExpansion.displayName = 'SharedCardExpansion';

export default SharedCardExpansion;

// ─────────────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0A0A12',
    padding: 24,
  },
  card: {
    width: CARD_WIDTH,
    overflow: 'hidden',
    // Shadow
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.45,
    shadowRadius: 24,
    elevation: 16,
  },
  // Background layers
  bg: {
    ...StyleSheet.absoluteFillObject,
  },
  bgPrimary: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#1E0A3C',
  },
  bgAccent: {
    position: 'absolute',
    top: -60,
    right: -60,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: '#7C3AED',
    opacity: 0.5,
  },
  overlay: {
    backgroundColor: '#000',
  },
  // Content
  contentArea: {
    flex: 1,
    padding: 20,
    justifyContent: 'flex-end',
  },
  pill: {
    position: 'absolute',
    top: 20,
    left: 20,
    backgroundColor: 'rgba(124, 58, 237, 0.6)',
    borderRadius: 100,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  pillText: {
    color: '#E9D5FF',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  title: {
    color: '#FFFFFF',
    fontWeight: '800',
    lineHeight: 28,
    marginBottom: 12,
  },
  descBlock: {
    marginTop: 4,
  },
  desc: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 16,
  },
  descHighlight: {
    color: '#A78BFA',
    fontWeight: '600',
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 20,
  },
  tag: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 100,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  tagText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 11,
    fontWeight: '500',
  },
  hintRow: {
    alignItems: 'flex-end',
  },
  collapsedHint: {
    position: 'absolute',
    bottom: 20,
    right: 20,
  },
  hint: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 12,
    fontWeight: '500',
  },
  caption: {
    marginTop: 16,
    color: '#334155',
    fontSize: 11,
    textAlign: 'center',
  },
});
