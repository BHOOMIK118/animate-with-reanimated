import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { Home, Search, Library, User, Play } from 'lucide-react-native';
import { SPRINGS } from '@/src/theme/springs';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const TAB_BAR_HEIGHT = 80;

const FeedItem = React.memo(({ index }: { index: number }) => {
  return (
    <View className="mb-8">
      <View className="h-64 w-100 bg-white/5 rounded-3xl border border-white/10 items-center justify-center mb-4">
        <Play color="white" size={48} opacity={0.2} />
      </View>
      <View className="flex-row items-center justify-between">
        <View>
          <Text className="text-white font-bold text-lg">Story Title {index}</Text>
          <Text className="text-white/40 text-sm">Posted by Creator {index}</Text>
        </View>
        <View className="w-10 h-10 rounded-full bg-white/10 items-center justify-center">
          <User color="white" size={18} />
        </View>
      </View>
    </View>
  );
});

FeedItem.displayName = 'FeedItem';

export const HideawayTabs = React.memo(() => {
  const translateY = useSharedValue(0);
  const lastScrollY = useSharedValue(0);

  // ✨ The Guard: Tracks the intended state of the Tab Bar
  const isShowing = useSharedValue(true);

  const scrollHandler = useAnimatedScrollHandler((event) => {
    const currentY = event.contentOffset.y;
    const diff = currentY - lastScrollY.value;

    if (currentY <= 0) {
      // Top of list - Force show without checking state just to be safe
      if (!isShowing.value) {
        translateY.value = withSpring(0, SPRINGS.snappy);
        isShowing.value = true;
      }
    } else if (diff > 5 && isShowing.value) {
      // ✨ Scrolling down AND it is currently showing -> Hide it!
      translateY.value = withSpring(TAB_BAR_HEIGHT + 40, SPRINGS.snappy);
      isShowing.value = false;
    } else if (diff < -5 && !isShowing.value) {
      // ✨ Scrolling up AND it is currently hidden -> Show it!
      translateY.value = withSpring(0, SPRINGS.snappy);
      isShowing.value = true;
    }

    lastScrollY.value = currentY;
  });

  const tabBarStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <View style={styles.container}>
      <Animated.ScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16} // 16ms = ~60fps tracking
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 24, paddingBottom: 120 }}
      >
        <Text className="text-white text-4xl font-black mt-12 mb-8">Feed</Text>

        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <FeedItem key={i} index={i} />
        ))}
      </Animated.ScrollView>

      {/* Floating Bottom Tab Bar */}
      <Animated.View style={[styles.tabBarContainer, tabBarStyle]}>
        <View style={styles.tabBar}>
          <View className="flex-row items-center justify-around w-full px-6">
            <Home color="white" size={24} />
            <Search color="#94A3B8" size={24} />
            <View className="w-14 h-14 rounded-full bg-[#7C3AED] items-center justify-center -mt-8 border-4 border-[#0A0A12] shadow-xl shadow-[#7C3AED]/40">
              <Play fill="white" size={24} color="white" />
            </View>
            <Library color="#94A3B8" size={24} />
            <User color="#94A3B8" size={24} />
          </View>
        </View>
      </Animated.View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A12',
  },
  tabBarContainer: {
    position: 'absolute',
    bottom: 30,
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  tabBar: {
    height: TAB_BAR_HEIGHT,
    backgroundColor: '#16161E',
    borderRadius: 40,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10, // Try lowering this if Android still drops a frame
  },
});

HideawayTabs.displayName = 'HideawayTabs';

export default HideawayTabs;