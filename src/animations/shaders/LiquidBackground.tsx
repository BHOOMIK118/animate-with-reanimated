import React from 'react';
import { StyleSheet, View, Dimensions } from 'react-native';
import { Canvas, Shader, Skia, Fill, vec } from '@shopify/react-native-skia';
import { useFrameCallback, useSharedValue, useDerivedValue } from 'react-native-reanimated';

const { width, height } = Dimensions.get('window');

const SHADER_SRC = Skia.RuntimeEffect.Make(`
  uniform float time;
  uniform vec2 resolution;
  half4 main(vec2 pos) {
    vec2 uv = pos / resolution;
    float wave = sin(uv.x * 8.0 + time) * 0.5 + 0.5;
    return mix(
      half4(0.2, 0.1, 0.8, 1.0),
      half4(0.0, 0.6, 0.9, 1.0),
      wave * uv.y
    );
  }
`)!;

export function LiquidBackground() {
  const time = useSharedValue(0);

  // Advance time uniform in a useFrameCallback worklet — keeps GPU on UI thread
  useFrameCallback((info) => {
    time.value = (info.timestamp || 0) / 1000;
  });

  const uniforms = useDerivedValue(() => ({
    time: time.value,
    resolution: vec(width, height),
  }));

  return (
    <View style={styles.container}>
      <Canvas style={styles.canvas}>
        <Fill>
          <Shader source={SHADER_SRC} uniforms={uniforms} />
        </Fill>
      </Canvas>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A12',
  },
  canvas: {
    flex: 1,
  },
});

export default LiquidBackground;
