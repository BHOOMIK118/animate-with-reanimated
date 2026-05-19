import React, { useEffect } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { Canvas, Fill, Shader, Skia, vec } from '@shopify/react-native-skia';
import {
  useDerivedValue,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

// ─────────────────────────────────────────────────────────────────────────────
// Compile at module level — Skia.RuntimeEffect.Make is expensive.
// source must be a RuntimeEffect object, NOT a raw string.
// ─────────────────────────────────────────────────────────────────────────────
const shaderCode = `
uniform vec2  iResolution;
uniform float iTime;

float random(vec2 st) {
    return fract(sin(dot(st, vec2(12.9898, 78.233))) * 43758.5453123);
}

float noise(vec2 st) {
    vec2 i = floor(st);
    vec2 f = fract(st);

    float a = random(i);
    float b = random(i + vec2(1.0, 0.0));
    float c = random(i + vec2(0.0, 1.0));
    float d = random(i + vec2(1.0, 1.0));

    vec2 u = f * f * (3.0 - 2.0 * f);

    return mix(a, b, u.x)
         + (c - a) * u.y * (1.0 - u.x)
         + (d - b) * u.x * u.y;
}

half4 main(float2 fragCoord) {
    vec2 st = fragCoord / iResolution;
    st.x *= iResolution.x / iResolution.y;

    vec2 pos = st * 3.0;
    float df = noise(pos + iTime * 0.5);

    vec3 color = vec3(df * 0.5 + 0.2, df * 0.3 + 0.1, df * 0.8 + 0.4);
    return half4(color, 1.0);
}
`;

const runtimeEffect = Skia.RuntimeEffect.Make(shaderCode);

// ─────────────────────────────────────────────────────────────────────────────
// LiquidDemo
// ─────────────────────────────────────────────────────────────────────────────
export function LiquidDemo() {
  const { width, height } = useWindowDimensions();
  const time = useSharedValue(0);

  useEffect(() => {
    time.value = withRepeat(withTiming(10, { duration: 10000 }), -1, true);
  }, []);

  // useDerivedValue keeps uniform updates on the UI thread
  const uniforms = useDerivedValue(() => ({
    iResolution: vec(width, height),
    iTime: time.value,
  }));

  // Guard against shader compile failure in dev
  if (!runtimeEffect) {
    return <View style={{ flex: 1, backgroundColor: '#0A0A12' }} />;
  }

  return (
    <View style={{ flex: 1 }}>
      <Canvas style={{ flex: 1 }}>
        <Fill>
          <Shader source={runtimeEffect} uniforms={uniforms} />
        </Fill>
      </Canvas>
    </View>
  );
}
