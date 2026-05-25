import React, { useState, forwardRef, useImperativeHandle } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withTiming,
  withSequence,
  Easing, 
  runOnJS 
} from 'react-native-reanimated';
import { REEL_REPEAT, SYMBOLS, SYMBOL_NAMES } from './Constants';

interface ReelProps {
  index: number;
  symbolHeight: number;
  onSpinComplete: (index: number, visibleSymbols: string[]) => void;
}

export interface ReelRef {
  spin: () => void;
}

const Reel = forwardRef<ReelRef, ReelProps>(({ index, symbolHeight, onSpinComplete }, ref) => {
  // Video 1: Repeat the symbols 10 times to fake a long reel
  const [strip] = useState(() => {
    let arr: string[] = [];
    for (let i = 0; i < REEL_REPEAT; i++) {
      arr = arr.concat([...SYMBOL_NAMES].sort(() => 0.5 - Math.random()));
    }
    return arr;
  });

  const scrollPos = useSharedValue(0);
  
  // Track the current top-most visible index in JS so we can evaluate winning math
  // We start at the bottom of the strip, exactly 3 symbols from the very end!
  const currentPosition = useSharedValue(strip.length - SYMBOLS);

  // Set initial scroll offset
  React.useEffect(() => {
    scrollPos.value = currentPosition.value * symbolHeight * -1;
  }, []);

  useImperativeHandle(ref, () => ({
    spin: () => {
      // Calculate a random offset between 5 and 8 full sets of symbols
      const offsetSets = Math.floor(Math.random() * 4) + 5; 
      
      // Moving "up" the strip array means a smaller index target
      const targetPosition = currentPosition.value - (offsetSets * SYMBOLS);

      // Fire Native Animation!
      // Sequence: 1. Wind up backwards slightly. 2. Spin rapidly and slam into an elastic overshoot.
      scrollPos.value = withSequence(
        withTiming(
          (currentPosition.value + 0.5) * symbolHeight * -1, 
          { duration: 250, easing: Easing.out(Easing.cubic) }
        ),
        withTiming(
          targetPosition * symbolHeight * -1, 
          {
            duration: 1400 + (index * 350), // Stagger stop times
            // Back easing creates the heavy mechanical "clunk" overshoot
            easing: Easing.out(Easing.back(1.15)), 
          },
          (finished) => {
            if (finished) {
              // Video 1 Trick: Silently snap back to the equivalent position at the bottom of the list
              const resetPosition = (REEL_REPEAT - 2) * SYMBOLS + (targetPosition % SYMBOLS);
              
              // Instantly snap the scroll position on the UI thread
              scrollPos.value = resetPosition * symbolHeight * -1;
              currentPosition.value = resetPosition;

              // Report the 3 visible symbols back to the JS thread for evaluation
              const visibleSymbols = [
                strip[resetPosition],
                strip[resetPosition + 1],
                strip[resetPosition + 2]
              ];
              runOnJS(onSpinComplete)(index, visibleSymbols);
            }
          }
        )
      );
    }
  }));

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: scrollPos.value }]
    };
  });

  return (
    <View style={styles.reelContainer}>
      <Animated.View style={animatedStyle}>
        {strip.map((symbol, i) => (
          <View key={i} style={[styles.symbolSlot, { height: symbolHeight }]}>
            <Text style={{ fontSize: symbolHeight * 0.65 }}>{symbol}</Text>
          </View>
        ))}
      </Animated.View>
    </View>
  );
});

const styles = StyleSheet.create({
  reelContainer: {
    flex: 1,
    overflow: 'hidden',
    backgroundColor: '#111',
    borderWidth: 1,
    borderColor: '#333',
  },
  symbolSlot: {
    justifyContent: 'center',
    alignItems: 'center',
  }
});

export default Reel;
