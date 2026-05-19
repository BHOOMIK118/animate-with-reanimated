import React from 'react';
import {Path, Skia} from '@shopify/react-native-skia';
import {
  SharedValue,
  useDerivedValue,
} from 'react-native-reanimated';

type Props = {
  strokeWidth: number;
  outerStrokeWidth: number;
  gap: number;
  radius: number;
  color: string;
  decimals: SharedValue<number[]>;
  index: number;
  progress: SharedValue<number>;
};

const DonutPath = ({
  radius,
  gap,
  strokeWidth,
  outerStrokeWidth,
  color,
  decimals,
  index,
  progress,
}: Props) => {
  const innerRadius = radius - outerStrokeWidth / 2;

  const path = Skia.Path.Make();
  path.addCircle(radius, radius, innerRadius);

  const start = useDerivedValue(() => {
    if (decimals.value.length === 0) {
      return gap;
    }

    let finalStart = gap;
    if (index > 0) {
      const decimal = decimals.value.slice(0, index);
      const sum = decimal.reduce(
        (accumulator, currentValue) => accumulator + currentValue,
        0,
      );
      finalStart = sum + gap;
    }

    return gap + (finalStart - gap) * progress.value;
  }, [decimals, progress]);

  const end = useDerivedValue(() => {
    if (decimals.value.length === 0) {
      return gap;
    }

    let finalEnd = gap;
    if (index === decimals.value.length - 1) {
      finalEnd = 1;
    } else {
      const decimal = decimals.value.slice(0, index + 1);
      finalEnd = decimal.reduce(
        (accumulator, currentValue) => accumulator + currentValue,
        0,
      );
    }

    return gap + (finalEnd - gap) * progress.value;
  }, [decimals, progress]);

  return (
    <Path
      path={path}
      color={color}
      style="stroke"
      strokeJoin="round"
      strokeWidth={strokeWidth}
      strokeCap="round"
      start={start}
      end={end}
    />
  );
};

export default DonutPath;
