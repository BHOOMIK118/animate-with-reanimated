import React, { useRef, useState } from 'react';
import { View, StyleSheet, Text, Dimensions } from 'react-native';
import * as Haptics from 'expo-haptics';
import Reel, { ReelRef } from './SlotMachine/Reel';
import TouchableButton from './SlotMachine/TouchableButton';
import { REELS, XR, WINNING_LINES } from './SlotMachine/Constants';

const { width } = Dimensions.get('window');

export const SlotMachineGame = () => {
  const reelRefs = useRef<(ReelRef | null)[]>([]);
  const [spinning, setSpinning] = useState(false);
  const [winMessage, setWinMessage] = useState('');
  
  const reelsCompleted = useRef(0);
  const currentResults = useRef<string[][]>([]);
  
  // Calculate dynamic symbol height based on exact screen width to prevent clipping
  const symbolHeight = ((width * 0.9) / REELS) * 1.2; 

  const spinReels = () => {
    if (spinning) return;
    
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSpinning(true);
    setWinMessage('');
    reelsCompleted.current = 0;
    currentResults.current = Array(REELS).fill([]);

    reelRefs.current.forEach(reel => reel?.spin());
  };

  const handleReelStop = (index: number, visibleSymbols: string[]) => {
    currentResults.current[index] = visibleSymbols;
    reelsCompleted.current += 1;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

    if (reelsCompleted.current === REELS) {
      setSpinning(false);
      evaluateResults(currentResults.current);
    }
  };

  const evaluateResults = (matrix: string[][]) => {
    let won = false;

    WINNING_LINES.forEach((line) => {
      let streak = 0;
      let currentSymbol: string | null = null;

      line.forEach((coord, i) => {
        const [reelIdx, rowIdx] = coord;
        const symbol = matrix[reelIdx][rowIdx];

        if (i === 0) {
          currentSymbol = symbol;
          streak = 1;
        } else if (symbol === currentSymbol) {
          streak++;
        } else {
          return;
        }
      });

      if (streak >= 3) won = true; 
    });

    if (won) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setWinMessage('JACKPOT!');
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setWinMessage('TRY AGAIN');
    }
  };

  return (
    <View style={styles.container}>
      {/* LED Marquee Top Bar */}
      <View style={styles.topBar}>
        <Text style={[styles.headerText, winMessage === 'JACKPOT!' && styles.winText]}>
          {winMessage || 'LUCKY SLOTS'}
        </Text>
      </View>

      {/* Cyberpunk Reel Set */}
      <View style={[styles.reelSet, { height: symbolHeight * 3 }]}>
        {Array.from({ length: REELS }).map((_, i) => (
          <Reel 
            key={i} 
            index={i} 
            ref={(el) => {
              if (el) reelRefs.current[i] = el;
            }}
            symbolHeight={symbolHeight}
            onSpinComplete={handleReelStop}
          />
        ))}
        
        {/* Holographic Win Lines */}
        <View style={[styles.winLine, { top: symbolHeight - 2 }]} />
        <View style={[styles.winLine, { top: symbolHeight * 2 - 2 }]} />
        
        {/* Faux 3D Cylinder Vignettes */}
        <View style={styles.vignetteTop} pointerEvents="none" />
        <View style={styles.vignetteBottom} pointerEvents="none" />
      </View>

      {/* Modern Dashboard Bar */}
      <View style={styles.bottomBar}>
        <TouchableButton 
          inactive={spinning}
          onPress={spinReels}
          text={spinning ? "SPINNING" : "SPIN"}
          textStyle={styles.spinButtonText}
          style={styles.spinButton}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#020617', // Extremely dark blue/black
    paddingTop: 80,
  },
  topBar: {
    height: 80 * XR,
    backgroundColor: '#0f172a',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    width: '90%',
    marginBottom: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#38bdf8',
    // LED Neon Glow Effect
    shadowColor: '#38bdf8',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 15,
    elevation: 20,
  },
  headerText: {
    color: '#bae6fd',
    fontSize: 28 * XR,
    fontWeight: '900',
    letterSpacing: 6,
    textShadowColor: '#38bdf8',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  winText: {
    color: '#fde047',
    textShadowColor: '#eab308',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  reelSet: {
    flexDirection: 'row',
    width: '90%',
    alignSelf: 'center',
    backgroundColor: '#020617',
    borderRadius: 16,
    borderWidth: 4,
    borderColor: '#334155',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.8,
    shadowRadius: 20,
    elevation: 30,
  },
  winLine: {
    position: 'absolute',
    width: '100%',
    height: 4,
    backgroundColor: 'rgba(56, 189, 248, 0.4)',
    zIndex: 10,
    shadowColor: '#38bdf8',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 8,
  },
  vignetteTop: {
    position: 'absolute',
    top: 0,
    width: '100%',
    height: 40,
    backgroundColor: 'rgba(0,0,0,0.6)',
    zIndex: 5,
  },
  vignetteBottom: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    height: 40,
    backgroundColor: 'rgba(0,0,0,0.6)',
    zIndex: 5,
  },
  bottomBar: {
    height: 140 * XR,
    backgroundColor: '#0f172a',
    position: 'absolute',
    bottom: 0,
    width: '100%',
    borderTopWidth: 2,
    borderTopColor: '#1e293b',
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.8,
    shadowRadius: 30,
    elevation: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  spinButton: {
    width: 220 * XR,
    height: 70 * XR,
    backgroundColor: '#f97316', // Vibrant orange
    borderRadius: 35,
    borderWidth: 2,
    borderColor: '#fdba74',
    shadowColor: '#ea580c',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 20,
    elevation: 15,
  },
  spinButtonText: {
    color: '#ffffff',
    fontSize: 24 * XR,
    fontWeight: '900',
    letterSpacing: 4,
    textShadowColor: '#c2410c',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 2,
  }
});

export default SlotMachineGame;
