import React, { useEffect } from 'react';
import { View, Text, TextInput } from 'react-native';
import { Canvas, Path, Skia, Group } from '@shopify/react-native-skia';
import Animated, {
  useSharedValue,
  withSpring,
  withRepeat,
  withSequence,
  withDelay,
  useAnimatedProps,
  SharedValue,
} from 'react-native-reanimated';
import { SPRINGS } from '@/src/theme/springs';

const SIZE = 200;
const STROKE_WIDTH = 20;
const RADIUS = (SIZE - STROKE_WIDTH) / 2;
const CENTER = SIZE / 2;

const backgroundPath = Skia.Path.Make();
backgroundPath.addCircle(CENTER, CENTER, RADIUS);

const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);

const AnimatedText = React.memo(({ progress }: { progress: SharedValue<number> }) => {
  const animatedProps = useAnimatedProps(() => {
    return {
      text: `${Math.round(progress.value * 100)}%`,
    } as any; // Cast to 'any' because 'text' is an internal native prop
  });

  return (
    <AnimatedTextInput
      underlineColorAndroid="transparent"
      editable={false}
      defaultValue="0%" // Safe static initial value
      style={{
        color: 'white',
        fontSize: 40,
        fontWeight: '900',
        textAlign: 'center',
      }}
      animatedProps={animatedProps}
    />
  );
});

AnimatedText.displayName = 'AnimatedText';

export const CircularProgress = React.memo(() => {
  const progress = useSharedValue(0);

  useEffect(() => {
    // Demo sequence
    progress.value = withRepeat(
      withSequence(
        withDelay(500, withSpring(0.75, SPRINGS.smooth)),
        withDelay(1000, withSpring(1, SPRINGS.smooth)),
        withDelay(1000, withSpring(0.3, SPRINGS.smooth)),
        withDelay(1000, withSpring(0.6, SPRINGS.smooth)),
      ),
      -1,
      true
    );
  }, []);

  return (
    <View className="flex-1 bg-[#0A0A12] items-center justify-center">
      <View style={{ width: SIZE, height: SIZE }}>
        <Canvas style={{ flex: 1 }}>
          <Group rotation={-Math.PI / 2} origin={{ x: CENTER, y: CENTER }}>
            {/* Background Track */}
            <Path
              path={backgroundPath}
              color="rgba(255, 255, 255, 0.05)"
              style="stroke"
              strokeWidth={STROKE_WIDTH}
              strokeCap="round"
            />
            {/* Active Progress Track */}
            <Path
              path={backgroundPath}
              color="#7C3AED"
              style="stroke"
              strokeWidth={STROKE_WIDTH}
              strokeCap="round"
              end={progress} // ✨ Skia magic: directly trims the path!
            />
          </Group>
        </Canvas>
        <View className="absolute inset-0 items-center justify-center">
          <AnimatedText progress={progress} />
        </View>
      </View>

      <View className="mt-12 items-center">
        <Text className="text-white/40 text-xs font-bold uppercase tracking-widest mb-2">
          Circular Progress
        </Text>
        <Text className="text-white text-base text-center px-12">
          GPU-accelerated Skia ring with Reanimated shared values.
        </Text>
      </View>
    </View>
  );
});

CircularProgress.displayName = 'CircularProgress';

export default CircularProgress;