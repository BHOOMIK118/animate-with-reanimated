import * as React from 'react';
import {
  StatusBar,
  Text,
  View,
  StyleSheet,
  Dimensions,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useAnimatedScrollHandler,
  useDerivedValue,
  interpolate,
  interpolateColor,
  Extrapolation,
  SharedValue,
} from 'react-native-reanimated';
import { Image } from 'expo-image';

const { width, height } = Dimensions.get('screen');

// Data arrays mimicking the provided resources
const bgs = ['#A5BBFF', '#DDBEFE', '#FF63ED', '#B98EFF'];
const DATA = [
  {
    key: '3571572',
    title: 'Multi-lateral intermediate moratorium',
    description: "I'll back up the multi-byte XSS matrix, that should feed the SCSI application!",
    image: 'https://cdn-icons-png.flaticon.com/512/3571/3571572.png',
  },
  {
    key: '3571747',
    title: 'Automated radical data-warehouse',
    description: "Use the optical SAS system, then you can navigate the auxiliary alarm!",
    image: 'https://cdn-icons-png.flaticon.com/512/3571/3571747.png',
  },
  {
    key: '3571680',
    title: 'Inverse attitude-oriented system engine',
    description: "The XML sensor is down, compress the solid state program so we can back up the GUI panel!",
    image: 'https://cdn-icons-png.flaticon.com/512/3571/3571680.png',
  },
  {
    key: '3571603',
    title: 'Monitored global data-warehouse',
    description: "We need to program the open-source IB interface!",
    image: 'https://cdn-icons-png.flaticon.com/512/3571/3571603.png',
  },
];

// Component for the animated background color
const Backdrop = React.memo(({ scrollX }: { scrollX: SharedValue<number> }) => {
  const backdropStyle = useAnimatedStyle(() => {
    const backgroundColor = interpolateColor(
      scrollX.value,
      bgs.map((_, i) => i * width),
      bgs
    );
    return { backgroundColor };
  });

  return (
    <Animated.View
      style={[
        StyleSheet.absoluteFillObject,
        backdropStyle,
      ]}
    />
  );
});

// Component for the rotating/translating background square
const Square = React.memo(({ scrollX }: { scrollX: SharedValue<number> }) => {
  // Creating an animated value from 0 to 1 based on modulo scroll
  const relativeProgress = useDerivedValue(() => {
    const raw = (scrollX.value % width) / width;
    return raw < 0 ? raw + 1 : raw;
  });

  const rotate = useDerivedValue(() => {
    const deg = interpolate(
      relativeProgress.value,
      [0, 0.5, 1],
      [35, 0, 35],
      Extrapolation.CLAMP
    );
    return `${deg}deg`;
  });

  const translateX = useDerivedValue(() => {
    return interpolate(
      relativeProgress.value,
      [0, 0.5, 1],
      [0, -height, 0],
      Extrapolation.CLAMP
    );
  });

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { rotate: rotate.value },
        { translateX: translateX.value },
      ],
    };
  });

  return (
    <Animated.View
      style={[
        styles.square,
        animatedStyle,
      ]}
    />
  );
});

// Component for a single dot indicator
const PaginationDot = React.memo(({ index, scrollX }: { index: number; scrollX: SharedValue<number> }) => {
  const animatedStyle = useAnimatedStyle(() => {
    const scale = interpolate(
      scrollX.value,
      [(index - 1) * width, index * width, (index + 1) * width],
      [0.8, 1.4, 0.8],
      Extrapolation.CLAMP
    );
    
    const opacity = interpolate(
      scrollX.value,
      [(index - 1) * width, index * width, (index + 1) * width],
      [0.6, 0.9, 0.6],
      Extrapolation.CLAMP
    );

    return {
      opacity,
      transform: [{ scale }],
    };
  });

  return (
    <Animated.View
      style={[
        styles.dot,
        animatedStyle,
      ]}
    />
  );
});

// Component for the dynamic dots indicator
const Indicator = React.memo(({ scrollX }: { scrollX: SharedValue<number> }) => {
  return (
    <View style={styles.indicatorContainer}>
      {DATA.map((_, i) => (
        <PaginationDot key={`indicator-${i}`} index={i} scrollX={scrollX} />
      ))}
    </View>
  );
});

export default function LiquidOnboarding() {
  const scrollX = useSharedValue(0);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollX.value = event.contentOffset.x;
    },
  });

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      
      {/* Renders animated components layered beneath the FlatList */}
      <Backdrop scrollX={scrollX} />
      <Square scrollX={scrollX} />
      
      <Animated.FlatList
        data={DATA}
        keyExtractor={(item) => item.key}
        horizontal
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        pagingEnabled
        onScroll={scrollHandler}
        contentContainerStyle={styles.flatlistContent}
        renderItem={({ item }) => {
          return (
            <View style={styles.slideContainer}>
              <View style={styles.imageWrapper}>
                <Image
                  source={{ uri: item.image }}
                  style={styles.image}
                  contentFit="contain"
                />
              </View>
              <View style={styles.textWrapper}>
                <Text style={styles.title}>
                  {item.title}
                </Text>
                <Text style={styles.description}>
                  {item.description}
                </Text>
              </View>
            </View>
          );
        }}
      />
      <Indicator scrollX={scrollX} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  square: {
    width: height,
    height: height,
    backgroundColor: 'white',
    borderRadius: 86,
    position: 'absolute',
    top: -height * 0.6,
    left: -height * 0.3,
  },
  indicatorContainer: {
    position: 'absolute',
    bottom: 100,
    flexDirection: 'row',
  },
  dot: {
    height: 10,
    width: 10,
    borderRadius: 5,
    backgroundColor: '#fff',
    margin: 10,
  },
  flatlistContent: {
    paddingBottom: 100,
  },
  slideContainer: {
    width,
    alignItems: 'center',
    padding: 20,
  },
  imageWrapper: {
    flex: 0.7,
    justifyContent: 'center',
  },
  image: {
    width: width / 2,
    height: width / 2,
  },
  textWrapper: {
    flex: 0.3,
  },
  title: {
    fontWeight: '800',
    fontSize: 28,
    marginBottom: 10,
    color: 'white',
  },
  description: {
    fontWeight: '300',
    color: 'white',
  },
});
