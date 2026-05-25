import React from 'react';
import { Dimensions } from 'react-native';
import { Path, Rect, SkPath } from '@shopify/react-native-skia';
import { SharedValue } from 'react-native-reanimated';

const { width: SW, height: SH } = Dimensions.get('window');
const HORIZON_Y = SH * 0.42;

interface GroundGridProps {
  gridPath: SharedValue<SkPath>;
}

export const GroundGrid = React.memo(({ gridPath }: GroundGridProps) => {
  return (
    <>
      <Rect x={0} y={HORIZON_Y} width={SW} height={SH - HORIZON_Y} color="#0a0010" />
      <Path path={gridPath} color="rgba(180, 0, 255, 0.45)" strokeWidth={1} style="stroke" />
    </>
  );
});

export default GroundGrid;
