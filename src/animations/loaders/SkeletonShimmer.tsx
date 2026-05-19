import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { Canvas, LinearGradient, Rect, vec } from '@shopify/react-native-skia';
import {
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

const CARD_WIDTH = 300;
const CARD_HEIGHT = 100;

export default function SkeletonShimmer() {
  const progress = useSharedValue(-1);

  useEffect(() => {
    progress.value = withRepeat(
      withTiming(1.5, { duration: 1500 }),
      -1,
      false
    );
  }, []);

  return (
    <View style={styles.container}>
      {/* Skeleton Card */}
      <View style={[styles.card, { width: CARD_WIDTH, height: CARD_HEIGHT }]}>
        <Canvas style={StyleSheet.absoluteFill}>
          <Rect x={0} y={0} width={CARD_WIDTH} height={CARD_HEIGHT}>
            <LinearGradient
              start={vec(CARD_WIDTH * (progress.value - 0.5), 0)}
              end={vec(CARD_WIDTH * (progress.value + 0.5), 0)}
              colors={['#1E1E28', '#313142', '#1E1E28']}
            />
          </Rect>
        </Canvas>
      </View>

      {/* Circle placeholder */}
      <View style={[styles.card, styles.circle, { marginTop: 24 }]} />
      
      {/* Smaller text bars */}
      <View style={[styles.card, { width: 200, height: 16, marginTop: 12 }]} />
      <View style={[styles.card, { width: 150, height: 16, marginTop: 8 }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0A0A12',
    padding: 24,
  },
  card: {
    backgroundColor: '#1E1E28',
    borderRadius: 12,
    overflow: 'hidden',
  },
  circle: {
    width: 64,
    height: 64,
    borderRadius: 32,
  },
});
