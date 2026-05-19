import React, { useState } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { Canvas, Path, Skia } from '@shopify/react-native-skia';
import {
  useSharedValue,
  withSpring,
  useDerivedValue,
} from 'react-native-reanimated';
import { SPRINGS } from '@/src/theme/springs';

export default function PlayPauseMorph() {
  const [isPaused, setIsPaused] = useState(false);
  const progress = useSharedValue(0);

  const toggle = () => {
    const next = !isPaused;
    setIsPaused(next);
    progress.value = withSpring(next ? 1 : 0, SPRINGS.snappy);
  };

  // Interpolate two compatible paths (each made of two trapezoids)
  const path = useDerivedValue(() => {
    const p = progress.value;
    const path = Skia.Path.Make();

    // Bar 1 (Left part of Triangle / Left Bar of Pause)
    path.moveTo(10, 10);
    // In Play (p=0): (25, 17.5). In Pause (p=1): (18, 10)
    path.lineTo(25 - p * 7, 17.5 - p * 7.5);
    // In Play (p=0): (25, 32.5). In Pause (p=1): (18, 40)
    path.lineTo(25 - p * 7, 32.5 + p * 7.5);
    path.lineTo(10, 40);
    path.close();

    // Bar 2 (Right part of Triangle / Right Bar of Pause)
    // In Play (p=0): (25, 17.5). In Pause (p=1): (32, 10)
    path.moveTo(25 + p * 7, 17.5 - p * 7.5);
    // In Play (p=0): (40, 25). In Pause (p=1): (40, 10)
    path.lineTo(40, 25 - p * 15);
    // In Play (p=0): (40, 25). In Pause (p=1): (40, 40)
    path.lineTo(40, 25 + p * 15);
    // In Play (p=0): (25, 32.5). In Pause (p=1): (32, 40)
    path.lineTo(25 + p * 7, 32.5 + p * 7.5);
    path.close();

    return path;
  });

  return (
    <View style={styles.container}>
      <Pressable onPress={toggle} style={styles.button}>
        <Canvas style={styles.canvas}>
          <Path path={path} color="#FFFFFF" />
        </Canvas>
      </Pressable>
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
  button: {
    width: 120,
    height: 120,
    backgroundColor: '#3B82F6',
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 10,
  },
  canvas: {
    width: 50,
    height: 50,
    // Center the 50x50 coordinate system
  },
});
