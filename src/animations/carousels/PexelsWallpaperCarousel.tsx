import React from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  Dimensions, 
  Image
} from 'react-native';
import Animated, { 
  useSharedValue, 
  useAnimatedScrollHandler, 
  useAnimatedStyle, 
  interpolate 
} from 'react-native-reanimated';

// Type definitions mapping out Pexels photo response payloads
type PexelsPhoto = {
  id: number;
  width: number;
  height: number;
  url: string;
  photographer: string;
  avg_color: string;
  src: {
    large: string;
    portrait: string;
    medium: string;
  };
  alt: string;
};

type SearchPayload = {
  photos: PexelsPhoto[];
  total_results: number;
  page: number;
  per_page: number;
};

const { width } = Dimensions.get('window');
const SPACING = 12;
const IMAGE_WIDTH = width * 0.7;
const IMAGE_HEIGHT = IMAGE_WIDTH * 1.76;
const SNAP_INTERVAL = IMAGE_WIDTH + SPACING;

// Mock Data instead of API
const SAMPLE_PHOTOS: PexelsPhoto[] = [
  {
    id: 1,
    photographer: 'Catalin Miron',
    src: { large: 'https://images.pexels.com/photos/1671325/pexels-photo-1671325.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2' },
    width: 1000, height: 1500, url: '', avg_color: '', alt: '', src_portrait: '', src_medium: ''
  } as any,
  {
    id: 2,
    photographer: 'Sasha Prasastika',
    src: { large: 'https://images.pexels.com/photos/1703314/pexels-photo-1703314.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2' },
  } as any,
  {
    id: 3,
    photographer: 'Egor Kamelev',
    src: { large: 'https://images.pexels.com/photos/2149271/pexels-photo-2149271.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2' },
  } as any,
  {
    id: 4,
    photographer: 'Luis del Río',
    src: { large: 'https://images.pexels.com/photos/15286/pexels-photo.jpg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2' },
  } as any,
  {
    id: 5,
    photographer: 'Tobi',
    src: { large: 'https://images.pexels.com/photos/631477/pexels-photo-631477.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2' },
  } as any,
];

// Cross-fading backdrop background card structure 
type BackdropProps = {
  photo: PexelsPhoto;
  index: number;
  scrollX: Animated.SharedValue<number>;
};

const BackdropPhoto = ({ photo, index, scrollX }: BackdropProps) => {
  const animatedStyle = useAnimatedStyle(() => {
    // Cross-fade opacity between neighbors 
    const opacity = interpolate(
      scrollX.value,
      [(index - 1) * SNAP_INTERVAL, index * SNAP_INTERVAL, (index + 1) * SNAP_INTERVAL],
      [0, 1, 0]
    );

    return { opacity };
  });

  return (
    <Animated.Image
      source={{ uri: photo.src.large }}
      style={[StyleSheet.absoluteFillObject, styles.backdropImage, animatedStyle]}
      blurRadius={50}
    />
  );
};

// Main Carousel Card with rotational tilts and internal parallax scaling
type PhotoCardProps = {
  photo: PexelsPhoto;
  index: number;
  scrollX: Animated.SharedValue<number>;
};

const PhotoCard = ({ photo, index, scrollX }: PhotoCardProps) => {
  const animatedCardStyle = useAnimatedStyle(() => {
    const cardPosition = index * SNAP_INTERVAL;

    // Outer structural tilting matrix calculation
    const rotate = interpolate(
      scrollX.value,
      [cardPosition - SNAP_INTERVAL, cardPosition, cardPosition + SNAP_INTERVAL],
      [15, 0, -15]
    );

    return {
      transform: [{ rotate: `${rotate}deg` }],
    };
  });

  const animatedImageStyle = useAnimatedStyle(() => {
    const cardPosition = index * SNAP_INTERVAL;

    // Counter internal parallax image shift tracking
    const translateX = interpolate(
      scrollX.value,
      [cardPosition - SNAP_INTERVAL, cardPosition, cardPosition + SNAP_INTERVAL],
      [-width * 0.15, 0, width * 0.15]
    );

    return {
      transform: [{ translateX }, { scale: 1.2 }],
    };
  });

  return (
    <Animated.View style={[styles.cardContainer, animatedCardStyle]}>
      <View style={styles.imageClipWrapper}>
        <Animated.Image
          source={{ uri: photo.src.large }}
          style={[styles.cardImage, animatedImageStyle]}
        />
      </View>
      <Text numberOfLines={1} style={styles.photographerText}>
        📸 {photo.photographer}
      </Text>
    </Animated.View>
  );
};

// Core Wallpaper Workspace Frame
function PexelsWallpaperCarousel() {
  const scrollX = useSharedValue(0);

  const onScroll = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollX.value = event.contentOffset.x;
    },
  });

  return (
    <View style={styles.container}>
      {/* Dynamic Fading Backdrop Framework Layer */}
      <View style={StyleSheet.absoluteFillObject}>
        {SAMPLE_PHOTOS.map((photo, index) => (
          <BackdropPhoto
            key={`bg-${photo.id}`}
            photo={photo}
            index={index}
            scrollX={scrollX}
          />
        ))}
        {/* Semi-transparent protective context tint overlay */}
        <View style={[StyleSheet.absoluteFillObject, styles.darkenTint]} />
      </View>

      {/* Primary Hardware-accelerated Scroll Layer */}
      <Animated.FlatList
        data={SAMPLE_PHOTOS}
        keyExtractor={(item) => item.id.toString()}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={SNAP_INTERVAL}
        decelerationRate="fast"
        scrollEventThrottle={16}
        onScroll={onScroll}
        style={styles.flatListContainer}
        contentContainerStyle={styles.flatListContent}
        renderItem={({ item, index }) => (
          <PhotoCard photo={item} index={index} scrollX={scrollX} />
        )}
      />
    </View>
  );
}

// Global Provider Wrapper Export Environment Context
export default function PexelsWallpaper() {
  return (
    <PexelsWallpaperCarousel />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerContainer: {
    flex: 1,
    backgroundColor: '#121214',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  errorText: {
    color: '#ef4444',
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '500',
  },
  darkenTint: {
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
  },
  backdropImage: {
    resizeMode: 'cover',
  },
  flatListContainer: {
    flexGrow: 0,
    height: IMAGE_HEIGHT + 60,
  },
  flatListContent: {
    alignItems: 'center',
    gap: SPACING,
    // Symmetrical positioning padding offset context calculations
    paddingHorizontal: (width - IMAGE_WIDTH) / 2,
  },
  cardContainer: {
    width: IMAGE_WIDTH,
    height: IMAGE_HEIGHT,
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 12,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  imageClipWrapper: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
  },
  cardImage: {
    ...StyleSheet.absoluteFillObject,
    resizeMode: 'cover',
  },
  photographerText: {
    marginTop: 10,
    fontSize: 14,
    fontWeight: '600',
    color: '#1c1c1e',
    textAlign: 'center',
  },
});
