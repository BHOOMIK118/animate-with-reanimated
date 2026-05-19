import React, { useState, useRef, useEffect } from 'react';
import { StyleSheet, View, Text, Image, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, {
  FadeInRight,
  FadeOutLeft,
  LinearTransition,
  useSharedValue,
  withRepeat,
  withTiming,
  useAnimatedStyle,
} from 'react-native-reanimated';

// Theme Constants
const ITEM_SIZE = 40;
const SPACING = 4;
const BORDER_RADIUS = 12;

// Utility to generate random tilts between -15 and 15 degrees
const getRandomRotation = () => {
  return `${Math.floor(Math.random() * 31) - 15}deg`;
};

// Fake Data Type
type HomeType = {
  key: string;
  image: string;
};

// Loading Skeleton built with pure Reanimated
const SkeletonItem = ({ index }: { index: number }) => {
  const progress = useSharedValue(0);
  const loadingColor = '#e4e4e7';
  const loadingColorWashed = '#f4f4f5';

  useEffect(() => {
    progress.value = withRepeat(withTiming(1, { duration: 1000 }), -1, true);
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    backgroundColor: progress.value < 0.5 ? loadingColor : loadingColorWashed,
    // Subtle color interpolation would be better but let's keep it simple or use interpolateColor
  }));

  return (
    <Animated.View
      style={[
        styles.skeletonItem,
        animatedStyle,
        {
          marginLeft: index === 0 ? 0 : -ITEM_SIZE / 2,
          transform: [{ rotate: getRandomRotation() }],
        },
      ]}
    />
  );
};

const LoadingSkeleton = () => {
  return (
    <View style={styles.skeletonRow}>
      {[0, 1, 2].map((_, index) => (
        <SkeletonItem key={`skeleton-${index}`} index={index} />
      ))}
    </View>
  );
};

type AvailabilityAnimationProps = {
  data: HomeType[];
  isLoading: boolean;
};

// Core Animation Presentational Component
export const AvailabilityAnimationContent = ({ data, isLoading }: AvailabilityAnimationProps) => {
  return (
    <View style={styles.availabilityContainer}>
      {/* Dynamic Counter Text Block */}
      <View style={styles.textColumn}>
        <Animated.Text
          layout={LinearTransition.springify().damping(15)}
          style={styles.availableText}
        >
          {isLoading ? 'Searching...' : `${data.length} available`}
        </Animated.Text>
      </View>

      {/* Row containing overlapping profile/home tiles */}
      <View style={styles.imagesColumn}>
        {isLoading ? (
          <LoadingSkeleton />
        ) : (
          data.map((item, index) => {
            // Apply Layout/Entering mechanics to individual tiles
            return (
              <Animated.View
                key={item.key}
                entering={FadeInRight.delay(index * 100).springify().damping(14)}
                exiting={FadeOutLeft.duration(200)}
                layout={LinearTransition.springify().damping(15)}
                style={[
                  styles.imageWrapper,
                  {
                    marginLeft: index === 0 ? 0 : -ITEM_SIZE / 2,
                    transform: [{ rotate: getRandomRotation() }],
                    zIndex: data.length - index,
                  },
                ]}
              >
                <Image source={{ uri: item.image }} style={styles.image} />
              </Animated.View>
            );
          })
        )}
      </View>
    </View>
  );
};

// Application Data Simulator Wrapper
export default function AvailabilityAnimation() {
  const [data, setData] = useState<HomeType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Mock Generator function
  const generateNewData = () => {
    if (timerRef.current) clearTimeout(timerRef.current);

    setIsLoading(true);

    const delay = Math.random() * 1000 + 1000; // Between 1 and 2 seconds
    timerRef.current = setTimeout(() => {
      // Create random 2 to 4 results
      const totalItems = Math.floor(Math.random() * 3) + 2; 
      const newData = Array.from({ length: totalItems }).map((_, i) => ({
        key: Math.random().toString(),
        image: `https://picsum.photos/seed/${Math.random()}/200/200`,
      }));

      setData(newData);
      setIsLoading(false);
    }, delay);
  };

  useEffect(() => {
    generateNewData();
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <View style={styles.cardContainer}>
        <AvailabilityAnimationContent data={data} isLoading={isLoading} />
      </View>
      
      <View style={styles.buttonWrapper}>
        <Pressable onPress={generateNewData} style={styles.button}>
          <Text style={styles.buttonText}>Generate New Data</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

// Styling Directives
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f4f5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardContainer: {
    width: '90%',
    padding: 20,
    backgroundColor: '#ffffff',
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
  },
  availabilityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  textColumn: {
    flex: 0.5,
  },
  availableText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1c1c1e',
  },
  imagesColumn: {
    flex: 0.5,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  imageWrapper: {
    width: ITEM_SIZE,
    aspectRatio: 1,
    borderRadius: BORDER_RADIUS,
    padding: SPACING,
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  image: {
    flex: 1,
    borderRadius: BORDER_RADIUS - SPACING,
    resizeMode: 'cover',
  },
  skeletonRow: {
    flexDirection: 'row',
  },
  skeletonItem: {
    width: ITEM_SIZE,
    aspectRatio: 1,
    borderRadius: BORDER_RADIUS,
    borderWidth: SPACING,
    borderColor: '#ffffff',
  },
  buttonWrapper: {
    marginTop: 40,
  },
  button: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});
