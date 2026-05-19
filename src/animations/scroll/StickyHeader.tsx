import React from 'react';
import { View, Text, Image, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import { ChevronLeft, Share2, MoreHorizontal, Play } from 'lucide-react-native';

const { width } = Dimensions.get('window');
const HEADER_HEIGHT = 300;
const NAVBAR_HEIGHT = 90;

const TrackItem = React.memo(({ index }: { index: number }) => {
  return (
    <View className="flex-row items-center mb-6">
      <Text className="text-white/20 font-bold w-8">{index}</Text>
      <View className="flex-1">
        <Text className="text-white font-semibold text-base">Track Title {index}</Text>
        <Text className="text-white/40 text-sm">Artist Name</Text>
      </View>
      <MoreHorizontal color="#FFFFFF40" size={20} />
    </View>
  );
});

TrackItem.displayName = 'TrackItem';

export const StickyHeader = React.memo(() => {
  const scrollY = useSharedValue(0);

  const scrollHandler = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y;
  });

  const headerStyle = useAnimatedStyle(() => {
    const scale = interpolate(
      scrollY.value,
      [-100, 0],
      [1.5, 1],
      Extrapolation.CLAMP
    );

    const opacity = interpolate(
      scrollY.value,
      [0, HEADER_HEIGHT - NAVBAR_HEIGHT],
      [1, 0],
      Extrapolation.CLAMP
    );

    return {
      transform: [{ scale }],
      opacity,
    };
  });

  const navbarStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      scrollY.value,
      [HEADER_HEIGHT - NAVBAR_HEIGHT - 40, HEADER_HEIGHT - NAVBAR_HEIGHT],
      [0, 1],
      Extrapolation.CLAMP
    );

    return {
      opacity,
      backgroundColor: '#0A0A12',
    };
  });

  return (
    <View style={styles.container}>
      {/* Background Image Header */}
      <Animated.View style={[styles.header, headerStyle]}>
        <Image
          source={{ uri: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&q=80' }}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.headerOverlay} />
        <View className="absolute bottom-6 left-6 right-6">
          <Text className="text-white text-5xl font-black mb-2">After Hours</Text>
          <Text className="text-white/60 text-lg font-medium">The Weeknd • 2020</Text>
        </View>
      </Animated.View>

      {/* Sticky Navbar */}
      <Animated.View style={[styles.navbar, navbarStyle]}>
        <Text className="text-white text-lg font-bold">After Hours</Text>
      </Animated.View>

      {/* Navbar Controls (always on top) */}
      <View style={styles.navbarControls}>
        <ChevronLeft color="white" size={24} />
        <View className="flex-row items-center gap-6">
          <Share2 color="white" size={20} />
          <MoreHorizontal color="white" size={24} />
        </View>
      </View>

      <Animated.ScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: HEADER_HEIGHT }}
      >
        <View className="bg-[#0A0A12] px-6 py-8 min-h-screen">
          <View className="flex-row items-center justify-between mb-8">
            <View>
              <Text className="text-white/40 text-sm font-bold uppercase tracking-widest mb-1">Playlist</Text>
              <Text className="text-white text-xl font-bold">Album of the Year</Text>
            </View>
            <View className="w-14 h-14 rounded-full bg-[#1DB954] items-center justify-center shadow-lg shadow-[#1DB954]/40">
              <Play fill="black" size={24} color="black" />
            </View>
          </View>

          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map((i) => (
            <TrackItem key={i} index={i} />
          ))}
        </View>
      </Animated.ScrollView>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A12',
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: HEADER_HEIGHT,
    overflow: 'hidden',
  },
  headerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  navbar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: NAVBAR_HEIGHT,
    zIndex: 10,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 16,
  },
  navbarControls: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: NAVBAR_HEIGHT,
    zIndex: 11,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
});

StickyHeader.displayName = 'StickyHeader';

export default StickyHeader;
