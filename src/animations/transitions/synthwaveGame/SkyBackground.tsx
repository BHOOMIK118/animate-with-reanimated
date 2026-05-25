import React from 'react';
import { Dimensions } from 'react-native';
import { Circle, Rect, Line, vec } from '@shopify/react-native-skia';

const { width: SW, height: SH } = Dimensions.get('window');
const HORIZON_Y = SH * 0.42;
const SUN_Y = HORIZON_Y - 28;

// Procedural star positions
const STARS = Array.from({ length: 80 }, (_, i) => ({
  x: ((i * 137.508) % SW),
  y: ((i * 97.3) % (HORIZON_Y - 20)),
  r: 0.5 + (i % 3) * 0.6,
  opacity: 0.4 + (i % 5) * 0.12,
}));

export const SkyBackground = React.memo(() => {
  return (
    <>
      {/* Sky BG */}
      <Rect x={0} y={0} width={SW} height={HORIZON_Y} color="#0d001a" />

      {/* Stars */}
      {STARS.map((s, i) => (
        <Circle key={i} cx={s.x} cy={s.y} r={s.r} color={`rgba(255,255,255,${s.opacity})`} />
      ))}

      {/* Synthwave Sun */}
      <Circle cx={SW / 2} cy={SUN_Y} r={52} color="#ff0080" opacity={0.9} />
      <Circle cx={SW / 2} cy={SUN_Y} r={44} color="#cc00ff" opacity={0.6} />
      <Circle cx={SW / 2} cy={SUN_Y} r={34} color="#ff66cc" opacity={0.5} />
      {[8, 16, 24, 32, 40].map((dy, i) => (
        <Line
          key={i}
          p1={vec(SW / 2 - Math.sqrt(52 * 52 - dy * dy), SUN_Y + dy)}
          p2={vec(SW / 2 + Math.sqrt(52 * 52 - dy * dy), SUN_Y + dy)}
          color="#0d001a"
          strokeWidth={2.5}
        />
      ))}
    </>
  );
});

export default SkyBackground;
