import React from 'react';
import { StyleSheet, View, Text, Dimensions, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';

// 1. Define layout constants for snapping mathematics
const { height } = Dimensions.get('window');
const SPACING = 20;
const ITEM_HEIGHT = height * 0.65; // Much taller cards as seen in the screenshot
const ITEM_TOTAL_HEIGHT = ITEM_HEIGHT + SPACING;

// 2. Center padding offset places the first item directly in the middle of the screen
const CENTER_OFFSET = (height - ITEM_TOTAL_HEIGHT) / 2;

// Mock Data matching the screenshot style
const DATA = [
  {
    id: '1',
    title: '*NSYNC',
    description: 'Perferendis pauci color aegrus thesaurus vere autem. Crapula culpa vae baiulus.',
    author: 'Mrs. Joanna Hartmann',
    image: 'https://images.pexels.com/photos/11035380/pexels-photo-11035380.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
    avatar: 'https://i.pravatar.cc/150?u=joanna',
  },
  {
    id: '2',
    title: 'Mr. Edgar Marquardt',
    description: 'Cum defendo cui vulnero atrocitas vivo curatio. Synagoga reperto... pto.',
    author: 'Mr. Edgar Marquardt',
    image: 'https://images.pexels.com/photos/11035481/pexels-photo-11035481.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
    avatar: 'https://i.pravatar.cc/150?u=edgar',
  },
  {
    id: '3',
    title: 'Retro Vibes',
    description: 'Unde omnis iste natus error sit voluptatem accusantium doloremque laudantium.',
    author: 'John Doe',
    image: 'https://images.pexels.com/photos/11035390/pexels-photo-11035390.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
    avatar: 'https://i.pravatar.cc/150?u=john',
  },
];

type AnimatedItemProps = {
  index: number;
  scrollY: Animated.SharedValue<number>;
  item: typeof DATA[0];
};

const AnimatedListItem = ({ index, scrollY, item }: AnimatedItemProps) => {
  const animatedStyle = useAnimatedStyle(() => {
    const inputRange = [
      (index - 1) * ITEM_TOTAL_HEIGHT,
      index * ITEM_TOTAL_HEIGHT,
      (index + 1) * ITEM_TOTAL_HEIGHT,
    ];

    const scale = interpolate(
      scrollY.value,
      inputRange,
      [0.92, 1, 0.92],
      Extrapolation.CLAMP
    );

    const opacity = interpolate(
      scrollY.value,
      inputRange,
      [0.4, 1, 0.4],
      Extrapolation.CLAMP
    );

    return {
      opacity,
      transform: [{ scale }],
    };
  });

  return (
    <Animated.View style={[styles.itemContainer, animatedStyle]}>
      {/* Hero Image Section */}
      <View style={styles.imageWrapper}>
        <Image source={{ uri: item.image }} style={styles.cardImage} />
      </View>

      {/* Content Section */}
      <View style={styles.contentContainer}>
        <Text style={styles.itemTitle}>{item.title}</Text>
        <Text style={styles.itemDescription}>{item.description}</Text>
        
        {/* Author Footer */}
        <View style={styles.authorRow}>
          <Image source={{ uri: item.avatar }} style={styles.avatar} />
          <Text style={styles.authorName}>{item.author}</Text>
        </View>
      </View>
    </Animated.View>
  );
};

export default function PerplexityCarousel() {
  const scrollY = useSharedValue(0);

  const onScroll = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <Animated.FlatList
        data={DATA}
        keyExtractor={(item) => item.id}
        onScroll={onScroll}
        scrollEventThrottle={16}
        snapToInterval={ITEM_TOTAL_HEIGHT}
        decelerationRate="fast"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingVertical: CENTER_OFFSET,
          paddingHorizontal: 20,
        }}
        renderItem={({ item, index }) => (
          <AnimatedListItem index={index} scrollY={scrollY} item={item} />
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  itemContainer: {
    height: ITEM_HEIGHT,
    marginBottom: SPACING,
    backgroundColor: '#1c1c1e',
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.4,
    shadowRadius: 30,
    elevation: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  imageWrapper: {
    flex: 0.65, // Image takes up the top portion
    width: '100%',
  },
  cardImage: {
    ...StyleSheet.absoluteFillObject,
    resizeMode: 'cover',
  },
  contentContainer: {
    flex: 0.35,
    padding: 20,
    justifyContent: 'space-between',
  },
  itemTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: -0.5,
  },
  itemDescription: {
    fontSize: 16,
    color: '#a1a1aa',
    lineHeight: 22,
    marginTop: 8,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    gap: 10,
  },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#3a3a3c',
  },
  authorName: {
    fontSize: 14,
    color: '#71717a',
    fontWeight: '500',
  },
});
