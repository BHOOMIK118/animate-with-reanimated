import React, { useState } from 'react';
import { StyleSheet, View, LayoutChangeEvent, ViewStyle, StyleProp } from 'react-native';
import { Canvas, Path, Skia, Mask, Group, Rect, Image, useImage, LinearGradient, vec } from '@shopify/react-native-skia';
import Animated, { useSharedValue, useDerivedValue, runOnJS, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';

interface ScratchCardProps {
  style?: StyleProp<ViewStyle>;
  image?: any; // require('./assets/scratch_foreground.png')
  children?: React.ReactNode;
  onScratch?: () => void;
  onReveal?: () => void;
  strokeWidth?: number;
  overlayColor?: string;
}

export const ScratchCard: React.FC<ScratchCardProps> = ({ 
  style, 
  image, 
  children, 
  onScratch,
  onReveal,
  strokeWidth = 50,
  overlayColor = '#E27226'
}) => {
  const [size, setSize] = useState({ width: 0, height: 0 });

  // Store the drawing path in a Reanimated shared value to prevent React thread lagging
  const scratchPath = useSharedValue(Skia.Path.Make());
  const pathDistance = useSharedValue(0);
  const isRevealed = useSharedValue(false);
  const prevX = useSharedValue(0);
  const prevY = useSharedValue(0);

  // Optionally load foreground image for the foil
  const skiaImage = useImage(image);

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setSize({ width, height });
  };

  // ─── Gesture Responders (Worklets on UI Thread) ────────────────────────────
  const pan = Gesture.Pan()
    .onBegin((e) => {
      'worklet';
      if (isRevealed.value) return;
      
      const p = Skia.Path.Make();
      p.addPath(scratchPath.value);
      p.moveTo(e.x, e.y);
      p.lineTo(e.x, e.y); // Creates a dot on initial tap
      scratchPath.value = p;
      
      prevX.value = e.x;
      prevY.value = e.y;

      if (onScratch) runOnJS(onScratch)();
    })
    .onUpdate((e) => {
      'worklet';
      if (isRevealed.value) return;

      const p = Skia.Path.Make();
      p.addPath(scratchPath.value);
      p.lineTo(e.x, e.y);
      scratchPath.value = p;
      
      // Calculate Euclidean distance moved
      const dx = e.x - prevX.value;
      const dy = e.y - prevY.value;
      pathDistance.value += Math.sqrt(dx * dx + dy * dy);
      prevX.value = e.x;
      prevY.value = e.y;

      // Heuristic: Area scratched ≈ pathDistance * strokeWidth
      // We want to trigger when roughly 40% of the card area is scratched
      if (size.width > 0 && size.height > 0) {
        const thresholdDistance = (0.4 * size.width * size.height) / strokeWidth;
        if (pathDistance.value > thresholdDistance) {
          isRevealed.value = true;
          if (onReveal) runOnJS(onReveal)();
        }
      }
      
      // Throttle JS callbacks to avoid overwhelming the bridge
      if (onScratch) runOnJS(onScratch)();
    });

  const maskPath = useDerivedValue(() => scratchPath.value);

  const animatedCanvasStyle = useAnimatedStyle(() => {
    return {
      ...StyleSheet.absoluteFillObject as any,
      opacity: withTiming(isRevealed.value ? 0 : 1, { duration: 500 }),
    };
  });

  const hasLayout = size.width > 0 && size.height > 0;

  return (
    <View style={[styles.container, style]} onLayout={onLayout}>
      {/* Underlying Hidden Content View Layer */}
      {hasLayout && <View style={styles.childrenContainer}>{children}</View>}

      {/* Foreground Scratch Overlay Layer */}
      {hasLayout && (
        <GestureDetector gesture={pan}>
          <Animated.View style={animatedCanvasStyle} pointerEvents={isRevealed.value ? 'none' : 'auto'}>
            <Canvas style={styles.canvas}>
              <Mask
                mode="luminance"
                mask={
                  <Group>
                    {/* White canvas base mask fills visibility */}
                    <Rect x={0} y={0} width={size.width} height={size.height} color="white" />
                    {/* Black stroke paths punch holes out of the alpha mask */}
                    <Path
                      path={maskPath}
                      color="black"
                      style="stroke"
                      strokeWidth={strokeWidth}
                      strokeCap="round"
                      strokeJoin="round"
                    />
                  </Group>
                }
              >
                {/* The actual scratchable package overlay texture */}
                <Group>
                  {skiaImage ? (
                    <Image 
                      image={skiaImage} 
                      x={0} 
                      y={0} 
                      width={size.width} 
                      height={size.height} 
                      fit="cover" 
                    />
                  ) : (
                    <Rect 
                      x={0} 
                      y={0} 
                      width={size.width} 
                      height={size.height} 
                    >
                      <LinearGradient
                        start={vec(0, 0)}
                        end={vec(size.width, size.height)}
                        // A premium holographic foil effect
                        colors={['#e2e8f0', '#94a3b8', '#f8fafc', '#64748b', '#cbd5e1']}
                        positions={[0, 0.25, 0.5, 0.75, 1]}
                      />
                    </Rect>
                  )}
                </Group>
              </Mask>
            </Canvas>
          </Animated.View>
        </GestureDetector>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    overflow: 'hidden',
  },
  childrenContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  canvas: {
    ...StyleSheet.absoluteFillObject,
  },
});

export default ScratchCard;
