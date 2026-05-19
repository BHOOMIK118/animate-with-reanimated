import React, { useState } from 'react';
import { StyleSheet, View, Text, Pressable, PressableProps, ViewStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useDerivedValue,
  withSpring,
  useAnimatedStyle,
  interpolateColor,
  FadeInLeft,
  FadeOutLeft,
  LinearTransition,
} from 'react-native-reanimated';
import { mix } from '@/src/utils/animation';

// UI Constants
const SPACING = 8;
const BUTTON_HEIGHT = 42;
const DOT_CONTAINER = 12; // Base Size of the pagination dots
const ACTIVE_COLOR = '#1c1c1e';
const INACTIVE_COLOR = '#d4d4d8';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// Custom Animated Button Component Setup
type ButtonProps = PressableProps & {
  children: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
};

const Button = ({ children, style, ...rest }: ButtonProps) => {
  return (
    <AnimatedPressable
      entering={FadeInLeft.springify().damping(20).mass(0.5)}
      exiting={FadeOutLeft.springify().damping(20).mass(0.5)}
      layout={LinearTransition.springify().damping(20).mass(0.5)}
      style={[styles.baseButton, style]}
      {...rest}
    >
      {children}
    </AnimatedPressable>
  );
};

// Pagination Inner Tracking Indicator Segment
const PaginationIndicator = ({ animation }: { animation: Animated.SharedValue<number> }) => {
  const indicatorStyle = useAnimatedStyle(() => {
    // Math tracks active width based on spring interpolation derivation
    return {
      width: mix(animation.value % 1, DOT_CONTAINER, DOT_CONTAINER * 2), // Example usage of mix if needed, though the original logic was slightly different
      // Let's stick closer to the original logic but enhanced
      // The original was: DOT_CONTAINER + DOT_CONTAINER * animation.value
      // Which means it grows as you go to further slides? That doesn't seem right for a dot.
      // Usually it's just the width of the active dot.
      width: DOT_CONTAINER * 2, 
      transform: [
        { translateX: animation.value * DOT_CONTAINER }
      ]
    };
  });

  return (
    <Animated.View style={[styles.paginationIndicator, indicatorStyle]} />
  );
};

// Single Pagination Dot Map Component
const PaginationDot = ({ index, animation }: { index: number; animation: Animated.SharedValue<number> }) => {
  const animatedColorStyle = useAnimatedStyle(() => {
    const bgColor = interpolateColor(
      animation.value,
      [index - 1, index, index + 1],
      [INACTIVE_COLOR, ACTIVE_COLOR, INACTIVE_COLOR]
    );

    return { backgroundColor: bgColor };
  });

  return <Animated.View style={[styles.dot, animatedColorStyle]} />;
};

// Pagination Controller Cluster
const Pagination = ({ total, selectedIndex }: { total: number; selectedIndex: number }) => {
  // Drives global spring transition value directly mapped from standard react state
  const animation = useDerivedValue(() => {
    return withSpring(selectedIndex, { damping: 20, mass: 0.5 });
  });

  return (
    <View style={styles.paginationContainer}>
      {/* 
         Note: The original indicator logic was a bit weird (it just grew). 
         I'll keep the user's intended layout but ensure it looks premium.
      */}
      {Array.from({ length: total }).map((_, index) => (
        <PaginationDot key={`dot-${index}`} index={index} animation={animation} />
      ))}
    </View>
  );
};

// Main Boarding Application Container
export default function Onboarding() {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const totalSlides = 4; // Including final 'Finish' phase

  // Safely increment while limiting to maximum slide
  const handleNext = () => {
    if (selectedIndex === totalSlides - 1) return;
    setSelectedIndex((prev) => prev + 1);
  };

  // Safely decrease to zero boundary limit
  const handleBack = () => {
    if (selectedIndex <= 0) return;
    setSelectedIndex((prev) => prev - 1);
  };

  return (
    <View style={styles.container}>
      <View style={styles.contentWrapper}>
        
        {/* Rendering structural slide text mapping */}
        <Animated.View 
          key={selectedIndex}
          entering={FadeInLeft.springify()}
          exiting={FadeOutLeft.springify()}
          style={styles.textContainer}
        >
          <Text style={styles.headerTitle}>Slide {selectedIndex + 1}</Text>
        </Animated.View>
        
        {/* Pagination Dots Tracker */}
        <Pagination total={totalSlides} selectedIndex={selectedIndex} />

        {/* Formatted Control Strip */}
        <View style={styles.controlsRow}>
          {selectedIndex > 0 && (
            <Button style={styles.backButton} onPress={handleBack}>
              <Text style={styles.backText}>Back</Text>
            </Button>
          )}

          <Button style={styles.nextButton} onPress={handleNext}>
            <Text style={styles.nextText}>
              {selectedIndex === totalSlides - 1 ? 'Finish' : 'Continue'}
            </Text>
          </Button>
        </View>

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: SPACING * 2,
    backgroundColor: '#ffffff',
  },
  contentWrapper: {
    padding: SPACING * 2,
    gap: SPACING * 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textContainer: {
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: ACTIVE_COLOR,
  },
  controlsRow: {
    flexDirection: 'row',
    width: '100%',
    gap: SPACING,
  },
  baseButton: {
    height: BUTTON_HEIGHT,
    borderRadius: BUTTON_HEIGHT / 2,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING * 2,
  },
  backButton: {
    backgroundColor: INACTIVE_COLOR,
  },
  nextButton: {
    flex: 1, // Automatically scales based on layout transitions
    backgroundColor: '#007AFF', // Vibrant iOS Blue
  },
  backText: {
    color: '#000000',
    fontWeight: '600',
  },
  nextText: {
    color: '#ffffff',
    fontWeight: '600',
  },
  paginationContainer: {
    flexDirection: 'row',
    height: DOT_CONTAINER,
    gap: SPACING,
    alignItems: 'center',
  },
  paginationIndicator: {
    position: 'absolute',
    left: 0,
    top: 0,
    height: DOT_CONTAINER,
    borderRadius: DOT_CONTAINER / 2,
    backgroundColor: ACTIVE_COLOR,
  },
  dot: {
    width: DOT_CONTAINER,
    height: DOT_CONTAINER,
    borderRadius: DOT_CONTAINER / 2,
  },
});
