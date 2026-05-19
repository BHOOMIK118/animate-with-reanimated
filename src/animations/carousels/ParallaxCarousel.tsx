// import React from 'react';
// import { View, Text, Dimensions, Image, StyleSheet } from 'react-native';
// import Animated, {
//   useSharedValue,
//   useAnimatedScrollHandler,
//   useAnimatedStyle,
//   interpolate,
//   Extrapolation,
// } from 'react-native-reanimated';

// const { width: SCREEN_WIDTH } = Dimensions.get('window');
// const ITEM_WIDTH = SCREEN_WIDTH * 0.75;
// const ITEM_HEIGHT = ITEM_WIDTH * 1.5;
// const SPACER = (SCREEN_WIDTH - ITEM_WIDTH) / 2;

// const DATA = [
//   { id: '1', title: 'Cyberpunk', image: 'https://images.unsplash.com/photo-1605810230434-7631ac76ec81?w=800&q=80' },
//   { id: '2', title: 'Neon Nights', image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&q=80' },
//   { id: '3', title: 'Future City', image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80' },
//   { id: '4', title: 'Deep Space', image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&q=80' },
//   { id: '5', title: 'Data Stream', image: 'https://images.unsplash.com/photo-1510511459019-5dee99c48fc8?w=800&q=80' },
// ];

// const CarouselItem = React.memo(({ item, index, scrollX }: { item: any, index: number, scrollX: Animated.SharedValue<number> }) => {
//   const rStyle = useAnimatedStyle(() => {
//     const inputRange = [
//       (index - 1) * ITEM_WIDTH,
//       index * ITEM_WIDTH,
//       (index + 1) * ITEM_WIDTH,
//     ];

//     const scale = interpolate(
//       scrollX.value,
//       inputRange,
//       [0.85, 1, 0.85],
//       Extrapolation.CLAMP
//     );

//     const opacity = interpolate(
//       scrollX.value,
//       inputRange,
//       [0.5, 1, 0.5],
//       Extrapolation.CLAMP
//     );

//     const rotate = interpolate(
//       scrollX.value,
//       inputRange,
//       [-10, 0, 10],
//       Extrapolation.CLAMP
//     );

//     return {
//       transform: [
//         { scale },
//         { rotateY: `${rotate}deg` }
//       ],
//       opacity,
//     };
//   });

//   const rImageStyle = useAnimatedStyle(() => {
//     const translateX = interpolate(
//       scrollX.value,
//       [(index - 1) * ITEM_WIDTH, index * ITEM_WIDTH, (index + 1) * ITEM_WIDTH],
//       [-ITEM_WIDTH * 0.2, 0, ITEM_WIDTH * 0.2],
//       Extrapolation.CLAMP
//     );

//     return {
//       transform: [{ translateX }],
//     };
//   });

//   return (
//     <View style={{ width: ITEM_WIDTH, height: ITEM_HEIGHT, justifyContent: 'center', alignItems: 'center' }}>
//       <Animated.View style={[styles.card, rStyle]}>
//         <View style={styles.imageContainer}>
//           <Animated.Image
//             source={{ uri: item.image }}
//             style={[StyleSheet.absoluteFill, rImageStyle]}
//             resizeMode="cover"
//           />
//           <View style={styles.overlay} />
//           <View style={styles.content}>
//             <Text className="text-white text-2xl font-black">{item.title}</Text>
//             <View className="h-1 w-12 bg-[#7C3AED] mt-2" />
//           </View>
//         </View>
//       </Animated.View>
//     </View>
//   );
// });

// CarouselItem.displayName = 'CarouselItem';

// export const ParallaxCarousel = React.memo(() => {
//   const scrollX = useSharedValue(0);

//   const scrollHandler = useAnimatedScrollHandler((event) => {
//     scrollX.value = event.contentOffset.x;
//   });

//   const renderItem = React.useCallback(({ item, index }: { item: any, index: number }) => {
//     return <CarouselItem item={item} index={index} scrollX={scrollX} />;
//   }, [scrollX]);

//   return (
//     <View className="flex-1 bg-[#0A0A12] justify-center">
//       <View className="absolute top-20 left-6 right-6">
//         <Text className="text-white/40 text-xs font-bold uppercase tracking-widest mb-2">
//           Center-Focused
//         </Text>
//         <Text className="text-white text-4xl font-black">Cover Flow</Text>
//       </View>

//       <Animated.FlatList
//         data={DATA}
//         horizontal
//         showsHorizontalScrollIndicator={false}
//         snapToInterval={ITEM_WIDTH}
//         decelerationRate="fast"
//         onScroll={scrollHandler}
//         scrollEventThrottle={16}
//         contentContainerStyle={{
//           paddingHorizontal: SPACER,
//           alignItems: 'center',
//         }}
//         keyExtractor={(item) => item.id}
//         renderItem={renderItem}
//       />

//       <View className="absolute bottom-20 left-0 right-0 items-center">
//         <Text className="text-white/40 text-sm font-medium">Scroll to explore</Text>
//       </View>
//     </View>
//   );
// });

// const styles = StyleSheet.create({
//   card: {
//     width: ITEM_WIDTH * 0.9,
//     height: ITEM_HEIGHT * 0.9,
//     borderRadius: 32,
//     backgroundColor: '#16161E',
//     overflow: 'hidden',
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 20 },
//     shadowOpacity: 0.5,
//     shadowRadius: 30,
//     elevation: 20,
//   },
//   imageContainer: {
//     flex: 1,
//     overflow: 'hidden',
//   },
//   overlay: {
//     ...StyleSheet.absoluteFillObject,
//     backgroundColor: 'rgba(0,0,0,0.3)',
//   },
//   content: {
//     position: 'absolute',
//     bottom: 30,
//     left: 30,
//   },
// });

// ParallaxCarousel.displayName = 'ParallaxCarousel';

// export default ParallaxCarousel;
import * as React from 'react';
import { View, Image, Dimensions, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  interpolate,
  Extrapolation,
  SharedValue,
} from 'react-native-reanimated';
import { FlashList } from '@shopify/flash-list';

const { width, height } = Dimensions.get('screen');

// Dimensions for the individual carousel items
const ITEM_WIDTH = width * 0.76;
const ITEM_HEIGHT = ITEM_WIDTH * 1.47;

// Dummy data structure expected by the list
const data = [
  {
    key: '1',
    photo: 'https://images.unsplash.com/photo-1546182990-dffeafbe841d?w=800&q=80', // Lion
    avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&q=80', // Photographer 1
  },
  {
    key: '2',
    photo: 'https://images.unsplash.com/photo-1474511320723-9a56873867b5?w=800&q=80', // Red Fox
    avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&q=80', // Photographer 2
  },
  {
    key: '3',
    photo: 'https://images.unsplash.com/photo-1557050543-4d5f4e07ef46?w=800&q=80', // Elephant
    avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80', // Photographer 3
  },
  {
    key: '4',
    photo: 'https://images.unsplash.com/photo-1564349683136-77e08dba1ef7?w=800&q=80', // Bengal Tiger
    avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&q=80', // Photographer 4
  },
  {
    key: '5',
    photo: 'https://images.unsplash.com/photo-1501535033-a598d2bfbd3f?w=800&q=80', // Zebra
    avatar_url: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=100&q=80', // Photographer 5
  }
];


const AnimatedFlashList = Animated.createAnimatedComponent(FlashList);

// Extract the item into a memoized component to prevent re-renders
const CarouselItem = React.memo(({
  item,
  index,
  scrollX
}: {
  item: typeof data[0];
  index: number;
  scrollX: SharedValue<number>;
}) => {
  // Calculate precise inner container width (after card padding)
  const INNER_WIDTH = ITEM_WIDTH - 24;
  // Maximum translation that avoids exposing empty background
  // Image is 1.4x the width, meaning we have 0.4x extra width, or 0.2x on each side.
  const maxTranslate = INNER_WIDTH * 0.2;

  // Interpolate the scrollX value to create the parallax translation on the UI thread
  const animatedImageStyle = useAnimatedStyle(() => {
    const inputRange = [
      (index - 1) * width,
      index * width,
      (index + 1) * width,
    ];

    const translateX = interpolate(
      scrollX.value,
      inputRange,
      [-maxTranslate, 0, maxTranslate],
      Extrapolation.CLAMP
    );

    return {
      transform: [{ translateX }],
    };
  });

  return (
    <View style={styles.itemContainer}>
      {/* Relative container for the card and the overlapping avatar */}
      <View style={styles.cardContainer}>
        {/* Outer Card (White background, shadow, padding) */}
        <View style={styles.outerCard}>
          {/* Inner Card (Clips the panning image with overflow hidden and matches the border radius) */}
          <View style={styles.innerCard}>
            <Animated.Image
              source={{ uri: item.photo }}
              style={[
                styles.image,
                animatedImageStyle,
              ]}
            />
          </View>
        </View>

        {/* Thick-bordered circular avatar overlapping the bottom-right corner */}
        <View style={styles.avatarContainer}>
          <Image
            source={{ uri: item.avatar_url }}
            style={styles.avatarImage}
          />
        </View>
      </View>
    </View>
  );
});

export default function ParallaxCarousel() {
  // 1. Create a shared value for the scroll position on the UI thread
  const scrollX = useSharedValue(0);

  // 2. Use a worklet scroll handler
  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      'worklet';
      scrollX.value = event.contentOffset.x;
    },
  });

  return (
    <View style={styles.container}>
      <AnimatedFlashList
        data={data}
        keyExtractor={(item: any) => item.key}
        horizontal
        showsHorizontalScrollIndicator={false}
        pagingEnabled // Snaps to each full-width item
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        estimatedItemSize={width}
        renderItem={({ item, index }: any) => {
          return <CarouselItem item={item} index={index} scrollX={scrollX} />;
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA', // Soft off-white background to make card drop shadows stand out
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  itemContainer: {
    width,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardContainer: {
    width: ITEM_WIDTH,
    height: ITEM_HEIGHT,
    position: 'relative', // Absolutely crucial for placing the avatar relative to the card corner
  },
  outerCard: {
    width: '100%',
    height: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 12,
    // Sleek premium drop shadow
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 12,
  },
  innerCard: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#E2E8F0', // Shimmer / fallback background
  },
  image: {
    width: (ITEM_WIDTH - 24) * 1.4, // Large image width to allow seamless panning
    height: '100%',
    resizeMode: 'cover',
  },
  avatarContainer: {
    position: 'absolute',
    bottom: -16, // Hangs 16px off the bottom edge
    right: 20,   // Inset slightly from the right edge for optimal aesthetics
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 4,
    borderColor: '#FFFFFF',
    backgroundColor: '#FFFFFF',
    // Avatar drop shadow to separate it visually
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 6,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 24, // Matches the container shape inside the 4px border
    resizeMode: 'cover',
  },
});