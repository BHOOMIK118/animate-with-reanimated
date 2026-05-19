import React from 'react';
import { View, StyleSheet, Pressable, Dimensions } from 'react-native';
import {
  Canvas,
  Circle,
  Blur,
  ColorMatrix,
  Group,
  Paint,
} from '@shopify/react-native-skia';
import Animated, {
  useSharedValue,
  withSpring,
  useDerivedValue,
  interpolate,
} from 'react-native-reanimated';
import { SPRINGS } from '@/src/theme/springs';

const SCREEN_HEIGHT = Dimensions.get('window').height;
const SCREEN_WIDTH = Dimensions.get('window').width;

const RADIUS = 35;
const CANVAS_SIZE = SCREEN_HEIGHT;
const CENTER = CANVAS_SIZE / 2;

export default function GooeyFab() {
  const progress = useSharedValue(0);

  const toggle = () => {
    progress.value = withSpring(progress.value === 0 ? 1 : 0, {
      damping: 15,
      stiffness: 100,
    });
  };

  // Sub-button positions
  const y1 = useDerivedValue(() => CENTER - progress.value * 80);
  const y2 = useDerivedValue(() => CENTER - progress.value * 150);
  const xLeft = useDerivedValue(() => CENTER - progress.value * 60);
  const xRight = useDerivedValue(() => CENTER + progress.value * 60);

  return (
    <View style={styles.container}>
      <View style={styles.canvasContainer}>
        <Canvas style={styles.canvas}>
          <Group
            layer={
              <Paint>
                {/* The "Gooey" Magic: Blur + High Contrast Alpha */}
                <Blur blur={12} />
                <ColorMatrix
                  matrix={[
                    1, 0, 0, 0, 0,
                    0, 1, 0, 0, 0,
                    0, 0, 1, 0, 0,
                    0, 0, 0, 40, -15, // Increase alpha contrast to sharpen the blur
                  ]}
                />
              </Paint>
            }
          >
            {/* Main Button (Background) */}
            <Circle cx={CENTER} cy={CENTER} r={RADIUS} color="#3B82F6" />

            {/* Sub-Buttons that "pull" away */}
            <Circle cx={CENTER} cy={y1} r={RADIUS * 0.7} color="#3B82F6" />
            <Circle cx={CENTER} cy={y2} r={RADIUS * 0.7} color="#3B82F6" />
            <Circle cx={xLeft} cy={y1} r={RADIUS * 0.7} color="#3B82F6" />
            <Circle cx={xRight} cy={y1} r={RADIUS * 0.7} color="#3B82F6" />
          </Group>
        </Canvas>

        {/* Invisible Pressable for the main button interaction */}
        <Pressable
          onPress={toggle}
          style={[
            styles.touchArea,
            { top: CENTER - RADIUS, left: CENTER - RADIUS },
          ]}
        />
      </View>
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
  canvasContainer: {
    width: CANVAS_SIZE,
    height: CANVAS_SIZE,
    position: 'relative',
  },
  canvas: {
    flex: 1,
  },
  touchArea: {
    position: 'absolute',
    width: RADIUS * 2,
    height: RADIUS * 2,
    borderRadius: RADIUS,
    // backgroundColor: 'rgba(255,0,0,0.2)', // For debugging
  },
});
