import React from 'react';
import { View, StyleSheet, Dimensions, Text } from 'react-native';
import {
  Canvas,
  Circle,
  BackdropBlur,
  Fill,
  Group,
  LinearGradient,
  vec,
  Skia,
} from '@shopify/react-native-skia';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  withTiming,
  useDerivedValue,
} from 'react-native-reanimated';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export function FrostedRipple() {
  const radius = useSharedValue(0);
  const tapX = useSharedValue(SCREEN_WIDTH / 2);
  const tapY = useSharedValue(SCREEN_HEIGHT / 2);

  const tapGesture = Gesture.Tap().onBegin((event) => {
    tapX.value = event.x;
    tapY.value = event.y;
    radius.value = 0;
    radius.value = withTiming(SCREEN_HEIGHT * 1.5, { duration: 1000 });
  });

  const clipPath = useDerivedValue(() => {
    const path = Skia.Path.Make();
    path.addCircle(tapX.value, tapY.value, radius.value);
    return path;
  });

  return (
    <View style={styles.container}>
      <GestureDetector gesture={tapGesture}>
        <View style={styles.content}>
          <Canvas style={StyleSheet.absoluteFill}>
            {/* Vibrant Background */}
            <Fill>
              <LinearGradient
                start={vec(0, 0)}
                end={vec(SCREEN_WIDTH, SCREEN_HEIGHT)}
                colors={['#FF0080', '#7928CA', '#0070F3']}
              />
            </Fill>

            {/* The Ripple: Masked Backdrop Blur */}
            <Group clip={clipPath}>
              <BackdropBlur blur={20}>
                <Fill color="rgba(255, 255, 255, 0.1)" />
              </BackdropBlur>
            </Group>
          </Canvas>
          
          <View style={styles.overlay} pointerEvents="none">
            <Text style={styles.title}>Tap to Reveal</Text>
            <Text style={styles.subtitle}>Frosted Glass Ripple</Text>
          </View>
        </View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  overlay: {
    zIndex: 10,
    alignItems: 'center',
  },
  title: {
    color: 'white',
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: -1,
  },
  subtitle: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 16,
    fontWeight: '500',
    marginTop: 8,
  },
});
