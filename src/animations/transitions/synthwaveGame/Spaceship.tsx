import React from 'react';
import { Circle, Path, SkPath } from '@shopify/react-native-skia';
import { SharedValue } from 'react-native-reanimated';

interface SpaceshipProps {
  shipXVal: SharedValue<number>;
  shipYVal: SharedValue<number>;
  shipPath: SharedValue<SkPath>;
  shipColor: SharedValue<string>;
  shipStrokeColor: SharedValue<string>;
  shieldAuraColor: SharedValue<string>;
  shieldAuraRadius: SharedValue<number>;
  engineGlowCx: SharedValue<number>;
  engineGlowCy: SharedValue<number>;
  cockpitCx: SharedValue<number>;
  cockpitCy: SharedValue<number>;
}

export const Spaceship = React.memo(({
  shipXVal,
  shipYVal,
  shipPath,
  shipColor,
  shipStrokeColor,
  shieldAuraColor,
  shieldAuraRadius,
  engineGlowCx,
  engineGlowCy,
  cockpitCx,
  cockpitCy,
}: SpaceshipProps) => {
  return (
    <>
      {/* Shield Aura */}
      <Circle cx={shipXVal} cy={shipYVal} r={shieldAuraRadius} color={shieldAuraColor} />

      {/* Engine Glow */}
      <Circle cx={engineGlowCx} cy={engineGlowCy} r={7} color="rgba(0, 200, 255, 0.5)" />
      <Circle cx={engineGlowCx} cy={engineGlowCy} r={4} color="#00cfff" />

      {/* Ship Body */}
      <Path path={shipPath} color={shipColor} />
      <Path path={shipPath} color={shipStrokeColor} strokeWidth={1.5} style="stroke" />

      {/* Cockpit */}
      <Circle cx={cockpitCx} cy={cockpitCy} r={5} color="#38bdf8" opacity={0.9} />
    </>
  );
});

export default Spaceship;
