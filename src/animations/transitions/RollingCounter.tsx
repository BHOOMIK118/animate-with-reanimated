import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { SPRINGS } from '@/src/theme/springs';

const ITEM_HEIGHT = 40;

export default function RollingCounter() {
  const [count, setCount] = useState(5);
  const translateY = useSharedValue(5 * ITEM_HEIGHT);

  const increment = () => {
    const next = count + 1;
    setCount(next);
    translateY.value = withSpring(next * ITEM_HEIGHT, SPRINGS.snappy);
  };

  const decrement = () => {
    if (count === 0) return;
    const next = count - 1;
    setCount(next);
    translateY.value = withSpring(next * ITEM_HEIGHT, SPRINGS.snappy);
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -translateY.value }],
  }));

  return (
    <View style={styles.container}>
      <View style={styles.stepper}>
        <Pressable onPress={decrement} style={styles.btn}>
          <Text style={styles.btnText}>-</Text>
        </Pressable>

        <View style={styles.counterWindow}>
          <Animated.View style={[styles.numberStack, animatedStyle]}>
            {Array.from({ length: 21 }).map((_, i) => (
              <View key={i} style={styles.numberItem}>
                <Text style={styles.numberText}>{i}</Text>
              </View>
            ))}
          </Animated.View>
        </View>

        <Pressable onPress={increment} style={styles.btn}>
          <Text style={styles.btnText}>+</Text>
        </Pressable>
      </View>
      
      <Text style={styles.label}>Rolling Counter</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0A0A12',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E1E28',
    borderRadius: 16,
    padding: 8,
    borderWidth: 1,
    borderColor: '#313142',
  },
  btn: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#313142',
    borderRadius: 12,
  },
  btnText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '600',
  },
  counterWindow: {
    height: ITEM_HEIGHT,
    width: 60,
    overflow: 'hidden',
    marginHorizontal: 12,
  },
  numberStack: {
    flexDirection: 'column',
  },
  numberItem: {
    height: ITEM_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
  },
  numberText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  label: {
    marginTop: 24,
    color: '#94A3B8',
    fontSize: 14,
    fontWeight: '500',
  },
});
