import React from 'react';
import { Path, SkPath } from '@shopify/react-native-skia';
import { SharedValue } from 'react-native-reanimated';

interface ObstaclesLayerProps {
  obstaclesPath: SharedValue<SkPath>;
  shieldPickupsPath: SharedValue<SkPath>;
}

export const ObstaclesLayer = React.memo(({ obstaclesPath, shieldPickupsPath }: ObstaclesLayerProps) => {
  return (
    <>
      {/* Obstacles (Solid Fill & Glow Stroke) */}
      <Path path={obstaclesPath} color="#ff2d78" />
      <Path path={obstaclesPath} color="#ff2d78" strokeWidth={2} style="stroke" opacity={0.8} />

      {/* Shield Pickups */}
      <Path path={shieldPickupsPath} color="#00ffcc" />
      <Path path={shieldPickupsPath} color="#ffffff" strokeWidth={1.5} style="stroke" opacity={0.7} />
    </>
  );
});

export default ObstaclesLayer;
