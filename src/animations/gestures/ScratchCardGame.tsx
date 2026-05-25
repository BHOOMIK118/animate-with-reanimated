import React, { useCallback, useState } from 'react';
import { StyleSheet, Text, View, Pressable } from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withTiming, 
  withSpring, 
  Easing, 
  withDelay
} from 'react-native-reanimated';
import ScratchCard from '@/src/components/ScratchCard';

export const ScratchCardGame = () => {
  const [scratchCount, setScratchCount] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [resetKey, setResetKey] = useState(0);

  const rotation = useSharedValue(0);
  const scale = useSharedValue(1);
  const elevationZ = useSharedValue(20);

  const handleScratch = useCallback(() => {
    if (revealed) return;
    setScratchCount((prev) => {
      if (prev % 5 === 0) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      return prev + 1;
    });
  }, [revealed]);

  const handleReveal = useCallback(() => {
    if (revealed) return;
    setRevealed(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    
    elevationZ.value = 100;
    scale.value = withSpring(1.5, { damping: 14, stiffness: 90 });
    rotation.value = withTiming(720, { 
      duration: 1800, 
      easing: Easing.bezier(0.2, 0.9, 0.3, 1) 
    });
  }, [revealed, elevationZ, scale, rotation]);

  const handleRetry = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    // Reverse the 3D physics smoothly
    scale.value = withTiming(1, { duration: 600, easing: Easing.out(Easing.cubic) });
    rotation.value = withTiming(0, { duration: 800, easing: Easing.out(Easing.cubic) });
    
    // Wait for the card to settle before completely wiping the native state
    setTimeout(() => {
      setRevealed(false);
      setScratchCount(0);
      elevationZ.value = 20;
      setResetKey(prev => prev + 1);
    }, 850);
  }, [elevationZ, scale, rotation]);

  const animatedContainerStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { perspective: 1200 },
        { rotateY: `${rotation.value}deg` },
        { scale: scale.value }
      ],
      zIndex: elevationZ.value,
      elevation: elevationZ.value,
    };
  });

  const retryButtonStyle = useAnimatedStyle(() => {
    return {
      opacity: withTiming(revealed ? 1 : 0, { duration: 800 }),
      transform: [
        { translateY: withSpring(revealed ? 0 : 20, { damping: 12, stiffness: 90 }) }
      ],
    };
  });

  return (
    <View style={styles.root}>
      <Text style={styles.header}>LUCKY SCRATCH</Text>
      <Text style={styles.hintText}>Scrape the foil to reveal your prize!</Text>

      <View style={styles.stage}>
        <Animated.View style={animatedContainerStyle}>
          <ScratchCard 
            key={resetKey}
            style={styles.cardFrame}
            strokeWidth={45}
            onScratch={handleScratch}
            onReveal={handleReveal}
          >
            {/* The Stunning 2026 Prize UI Layer */}
            <View style={styles.rewardContent}>
              <View style={styles.rewardBorder}>
                <Text style={styles.titleText}>CONGRATULATIONS</Text>
                <Text style={styles.amountText}>$10,000</Text>
                <View style={styles.jackpotBadge}>
                  <Text style={styles.jackpotText}>JACKPOT WINNER</Text>
                </View>
              </View>
            </View>
          </ScratchCard>
        </Animated.View>
      </View>

      {/* Modern Retry Button */}
      <Animated.View style={[styles.retryWrapper, retryButtonStyle]} pointerEvents={revealed ? 'auto' : 'none'}>
        <Pressable style={styles.retryBtn} onPress={handleRetry}>
          <Text style={styles.retryBtnText}>PLAY AGAIN</Text>
        </Pressable>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#09090b', // Deep zinc-950
    alignItems: 'center',
    paddingTop: 80,
  },
  header: {
    color: '#38bdf8',
    fontSize: 34,
    fontWeight: '900',
    letterSpacing: 6,
    marginBottom: 8,
    textShadowColor: '#0284c7',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 15,
  },
  hintText: {
    color: '#a1a1aa',
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 60,
    letterSpacing: 1,
  },
  stage: {
    justifyContent: 'center',
    alignItems: 'center',
    height: 360,
  },
  cardFrame: {
    width: 300,
    height: 300,
    borderRadius: 24,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    overflow: 'hidden',
    // Realistic Neomorphic drop shadow
    elevation: 30,
    shadowColor: '#38bdf8',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.25,
    shadowRadius: 35,
  },
  rewardContent: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#18181b',
    padding: 12,
  },
  rewardBorder: {
    flex: 1,
    borderWidth: 2,
    borderColor: '#eab308',
    borderRadius: 16,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#09090b',
  },
  titleText: {
    fontSize: 14,
    color: '#fbbf24',
    fontWeight: '800',
    letterSpacing: 4,
    marginBottom: 8,
  },
  amountText: {
    fontSize: 56,
    color: '#ffffff',
    fontWeight: '900',
    textShadowColor: '#eab308',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
    marginVertical: 4,
  },
  jackpotBadge: {
    marginTop: 16,
    backgroundColor: '#eab308',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
  },
  jackpotText: {
    fontSize: 14,
    color: '#000000',
    fontWeight: '900',
    letterSpacing: 2,
  },
  retryWrapper: {
    position: 'absolute',
    bottom: 60,
    width: '100%',
    alignItems: 'center',
  },
  retryBtn: {
    backgroundColor: '#ffffff',
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 30,
    shadowColor: '#ffffff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 10,
  },
  retryBtnText: {
    color: '#09090b',
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 2,
  },
});

export default ScratchCardGame;
