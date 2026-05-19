import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  Pressable,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useAnimatedProps,
  interpolate,
  Extrapolation,
  useAnimatedRef,
  scrollTo,
  runOnUI,
  withDelay,
  withTiming,
  SharedValue,
} from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import MaskedView from '@react-native-masked-view/masked-view';
import { useQuery } from '@tanstack/react-query';
import { X, Plus, ShoppingBag, Star, ArrowRight, MoreHorizontal } from 'lucide-react-native';
import { useScalePress } from '@/src/hooks/useScalePress';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// ─── Layout constants ─────────────────────────────────────────────────────────
//
// KEY INSIGHT from the reference video:
// The card is already nearly full-width. It does NOT morph its width/height.
// What "expands" is simply the content sheet scrolling up — like a bottom sheet.
// Only borderRadius and margin animate, which are cheap and don't cause layout thrash.
//
const CARD_MARGIN_COLLAPSED = 16;
const BORDER_RADIUS_COLLAPSED = 24;
const IMAGE_HEIGHT = SCREEN_HEIGHT * 0.52;
const CARD_TOP_COLLAPSED = SCREEN_HEIGHT * 0.1;

// Scroll distance to go from collapsed → fully open
const OPEN_SCROLL = 180;

// ─── Types ────────────────────────────────────────────────────────────────────

interface Product {
  id: number;
  title: string;
  description: string;
  price: number;
  thumbnail: string;
  category: string;
  rating: number;
  brand: string;
}

const FALLBACK_PRODUCTS: Product[] = [
  {
    id: 1,
    title: 'iPhone 15 Pro Max',
    description:
      'Featuring a strong and light titanium design, new Action button, powerful camera upgrades, and A17 Pro for next-level mobile gaming.',
    price: 1199,
    thumbnail: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800&q=80',
    category: 'Smartphones',
    rating: 4.85,
    brand: 'Apple',
  },
  {
    id: 2,
    title: 'MacBook Pro 16"',
    description:
      'The most advanced chips ever built for a personal computer. Up to 22 hours of battery life and a beautiful Liquid Retina XDR display.',
    price: 2499,
    thumbnail: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&q=80',
    category: 'Laptops',
    rating: 4.92,
    brand: 'Apple',
  },
  {
    id: 3,
    title: 'Sony WH-1000XM5',
    description:
      'Industry-leading noise cancellation with two processors controlling eight microphones, exceptional call quality, and ultra-comfortable design.',
    price: 399,
    thumbnail: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80',
    category: 'Audio',
    rating: 4.78,
    brand: 'Sony',
  },
];

// ─── CarouselItem ─────────────────────────────────────────────────────────────

interface CarouselItemProps {
  item: Product;
  isHorizontalEnabled: SharedValue<boolean>;
}

const CarouselItem = React.memo(({ item, isHorizontalEnabled }: CarouselItemProps) => {
  const scrollY = useSharedValue(0);
  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  const reenableScheduled = useSharedValue(false);

  // ── Scroll handler ────────────────────────────────────────────────────────

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      'worklet';
      scrollY.value = event.contentOffset.y;

      if (event.contentOffset.y > 8) {
        isHorizontalEnabled.value = false;
        reenableScheduled.value = false;
      } else if (event.contentOffset.y <= 0 && !reenableScheduled.value) {
        reenableScheduled.value = true;
        isHorizontalEnabled.value = withDelay(
          150,
          withTiming(true, { duration: 0 }),
        ) as unknown as boolean;
      }
    },

    onEndDrag: (event) => {
      'worklet';
      const y = event.contentOffset.y;
      const vy = event.velocity?.y ?? 0;
      if (y > 0 && y < OPEN_SCROLL) {
        const snapOpen = y > OPEN_SCROLL * 0.55 || vy > 1.0;
        scrollTo(scrollRef, 0, snapOpen ? OPEN_SCROLL : 0, true);
      }
    },

    onMomentumEnd: (event) => {
      'worklet';
      const y = event.contentOffset.y;
      if (y > 12 && y < OPEN_SCROLL - 12) {
        scrollTo(scrollRef, 0, y > OPEN_SCROLL * 0.5 ? OPEN_SCROLL : 0, true);
      }
    },
  });

  // ── Animated styles ───────────────────────────────────────────────────────

  // Only borderRadius + margin animate — no width/height/top
  const cardStyle = useAnimatedStyle(() => {
    const borderRadius = interpolate(
      scrollY.value, [0, OPEN_SCROLL], [BORDER_RADIUS_COLLAPSED, 0], Extrapolation.CLAMP,
    );
    const mx = interpolate(
      scrollY.value, [0, OPEN_SCROLL], [CARD_MARGIN_COLLAPSED, 0], Extrapolation.CLAMP,
    );
    const mt = interpolate(
      scrollY.value, [0, OPEN_SCROLL], [CARD_TOP_COLLAPSED, 0], Extrapolation.CLAMP,
    );
    return { borderRadius, marginHorizontal: mx, marginTop: mt };
  });

  // Subtle image parallax — image is taller than its container so there's travel room
  const imageParallaxStyle = useAnimatedStyle(() => {
    const translateY = interpolate(
      scrollY.value, [0, IMAGE_HEIGHT], [0, -IMAGE_HEIGHT * 0.2], Extrapolation.CLAMP,
    );
    return { transform: [{ translateY }] };
  });

  // Blur header fades in as card fully opens
  const headerStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      scrollY.value, [OPEN_SCROLL * 0.4, OPEN_SCROLL], [0, 1], Extrapolation.CLAMP,
    );
    const translateY = interpolate(
      scrollY.value, [OPEN_SCROLL * 0.4, OPEN_SCROLL], [-10, 0], Extrapolation.CLAMP,
    );
    return { opacity, transform: [{ translateY }] };
  });

  const headerAnimatedProps = useAnimatedProps(() => ({
    pointerEvents: scrollY.value > OPEN_SCROLL * 0.4 ? ('auto' as const) : ('none' as const),
  }));

  // ── Press interactions ────────────────────────────────────────────────────

  const { animatedStyle: cartStyle, onPressIn: cartIn, onPressOut: cartOut } = useScalePress();
  const { animatedStyle: closeStyle, onPressIn: closeIn, onPressOut: closeOut } = useScalePress({ pressedScale: 0.88 });
  const { animatedStyle: plusStyle, onPressIn: plusIn, onPressOut: plusOut } = useScalePress({ pressedScale: 0.88 });

  const handleClose = () => {
    runOnUI(() => { 'worklet'; scrollTo(scrollRef, 0, 0, true); })();
  };

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <View style={styles.slide}>
      <Animated.View style={[styles.card, cardStyle]}>
        <Animated.ScrollView
          ref={scrollRef}
          onScroll={scrollHandler}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
          bounces
          decelerationRate="normal"
        >
          {/* Image hero */}
          <View style={styles.imageContainer}>
            <Animated.Image
              source={{ uri: item.thumbnail }}
              style={[styles.image, imageParallaxStyle]}
              resizeMode="cover"
            />
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.3)']}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.categoryPill}>
              <Text style={styles.categoryText}>{item.category}</Text>
            </View>
          </View>

          {/* Content sheet */}
          <View style={styles.contentSheet}>
            <View style={styles.handle} />

            <Text style={styles.productTitle}>{item.title}</Text>

            <View style={styles.metaRow}>
              <View style={styles.ratingRow}>
                <Star fill="#F59E0B" color="#F59E0B" size={13} />
                <Text style={styles.ratingText}>{item.rating}</Text>
                <Text style={styles.ratingMeta}> — {item.category}</Text>
              </View>
              <Text style={styles.reviewCount}>3 Reviews</Text>
            </View>

            <View style={styles.ctaRow}>
              <Pressable style={[styles.ctaBtn, styles.ctaOutline]}>
                <Text style={styles.ctaOutlineText}>Sample</Text>
              </Pressable>
              <Animated.View style={[{ flex: 1 }, cartStyle]}>
                <Pressable
                  onPressIn={cartIn}
                  onPressOut={cartOut}
                  style={[styles.ctaBtn, styles.ctaFill]}
                >
                  <Text style={styles.ctaFillText}>Get</Text>
                </Pressable>
              </Animated.View>
            </View>

            <Text style={styles.description}>{item.description}</Text>
            <Text style={styles.description}>{item.description}</Text>
            <Text style={styles.description}>{item.description}</Text>

            <Text style={styles.sectionTitle}>Ratings</Text>

            {[
              { name: 'Lincoln Kelly', email: 'lincoln.kelly@x.dummyjson.com', comment: 'Great product!' },
              { name: 'Savannah Gomez', email: 'savannah.gomez@x.dummyjson.com', comment: 'Great value for money!' },
              { name: 'James Davis', email: 'james.davis@x.dummyjson.com', comment: 'Poor quality!' },
            ].map((r, i) => (
              <View key={i} style={styles.reviewRow}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{r.name[0]}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.reviewName}>{r.name}</Text>
                  <Text style={styles.reviewEmail}>{r.email}</Text>
                  <Text style={styles.reviewComment}>{r.comment}</Text>
                </View>
              </View>
            ))}

            <View style={{ height: 60 }} />
          </View>
        </Animated.ScrollView>

        {/* Floating blur header */}
        <Animated.View style={[styles.floatingHeader, headerStyle]} animatedProps={headerAnimatedProps}>
          <MaskedView
            style={StyleSheet.absoluteFill}
            maskElement={
              <LinearGradient
                colors={['#000', 'transparent']}
                locations={[0.55, 1]}
                style={StyleSheet.absoluteFill}
              />
            }
          >
            <BlurView tint="dark" intensity={70} style={StyleSheet.absoluteFill} />
          </MaskedView>

          <View style={styles.headerBtns}>
            <Animated.View style={closeStyle}>
              <Pressable onPressIn={closeIn} onPressOut={closeOut} onPress={handleClose} style={styles.headerBtn}>
                <X color="white" size={18} />
              </Pressable>
            </Animated.View>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Animated.View style={plusStyle}>
                <Pressable onPressIn={plusIn} onPressOut={plusOut} style={styles.headerBtn}>
                  <Plus color="white" size={18} />
                </Pressable>
              </Animated.View>
              <Pressable style={styles.headerBtn}>
                <MoreHorizontal color="white" size={18} />
              </Pressable>
            </View>
          </View>
        </Animated.View>
      </Animated.View>
    </View>
  );
});

CarouselItem.displayName = 'CarouselItem';

// ─── Root ─────────────────────────────────────────────────────────────────────

export const ExpandableProductCarousel = React.memo(() => {
  const isHorizontalEnabled = useSharedValue(true);

  const { data, isLoading } = useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      const res = await fetch('https://dummyjson.com/products?limit=10');
      if (!res.ok) throw new Error('Network error');
      const json = await res.json();
      return json.products as Product[];
    },
  });

  const animatedProps = useAnimatedProps(() => ({
    scrollEnabled: isHorizontalEnabled.value,
  }));

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>LOADING CATALOGUE...</Text>
      </View>
    );
  }

  const products = data && data.length > 0 ? data : FALLBACK_PRODUCTS;

  return (
    <View style={styles.root}>
      <Animated.FlatList
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        data={products}
        keyExtractor={(item) => item.id.toString()}
        animatedProps={animatedProps}
        renderItem={({ item }) => (
          <CarouselItem item={item} isHorizontalEnabled={isHorizontalEnabled} />
        )}
      />
      <View style={styles.swipeHint}>
        <Text style={styles.swipeHintText}>SWIPE TO EXPLORE</Text>
        <ArrowRight color="rgba(255,255,255,0.4)" size={13} />
      </View>
    </View>
  );
});

ExpandableProductCarousel.displayName = 'ExpandableProductCarousel';
export default ExpandableProductCarousel;

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#111' },
  loadingContainer: { flex: 1, backgroundColor: '#111', alignItems: 'center', justifyContent: 'center' },
  loadingText: { color: 'rgba(255,255,255,0.4)', fontWeight: 'bold', fontSize: 12, letterSpacing: 2 },

  slide: { width: SCREEN_WIDTH, height: SCREEN_HEIGHT, backgroundColor: '#111' },

  // The card occupies the full slide height — margin/radius control how much shows
  card: {
    flex: 1,
    backgroundColor: '#1C1C1E',
    overflow: 'hidden',
  },

  // Image container clips overflow so parallax image doesn't bleed out
  imageContainer: {
    width: '100%',
    height: IMAGE_HEIGHT,
    overflow: 'hidden',
    backgroundColor: '#2a2a2a',
  },
  // Image is taller than container to give the parallax translateY room
  image: {
    width: '100%',
    height: IMAGE_HEIGHT * 1.25,
    position: 'absolute',
    top: 0,
  },
  categoryPill: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    backgroundColor: 'rgba(0,0,0,0.45)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },
  categoryText: { color: '#fff', fontSize: 12, fontWeight: '600', letterSpacing: 0.5 },

  // White/light content sheet that slides up from below the image
  contentSheet: {
    backgroundColor: '#F2F2F7',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    marginTop: -20,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  handle: {
    width: 36, height: 4, borderRadius: 2,
    backgroundColor: 'rgba(0,0,0,0.15)',
    alignSelf: 'center', marginBottom: 16,
  },
  productTitle: { fontSize: 22, fontWeight: '700', color: '#1C1C1E', letterSpacing: -0.3, marginBottom: 10 },

  metaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  ratingRow: { flexDirection: 'row', alignItems: 'center' },
  ratingText: { fontSize: 13, fontWeight: '700', color: '#1C1C1E', marginLeft: 4 },
  ratingMeta: { color: '#8E8E93', fontSize: 13 },
  reviewCount: { color: '#8E8E93', fontSize: 13 },

  ctaRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  ctaBtn: { flex: 1, height: 50, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  ctaOutline: { backgroundColor: 'rgba(0,0,0,0.08)' },
  ctaFill: { backgroundColor: '#1C1C1E' },
  ctaOutlineText: { fontSize: 16, fontWeight: '600', color: '#1C1C1E' },
  ctaFillText: { fontSize: 16, fontWeight: '600', color: '#fff' },

  description: { fontSize: 15, color: '#3C3C43', lineHeight: 22, marginBottom: 14 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#1C1C1E', marginTop: 8, marginBottom: 16 },

  reviewRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 16, gap: 12 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#D1D1D6', alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 16, fontWeight: '700', color: '#3C3C43' },
  reviewName: { fontSize: 14, fontWeight: '600', color: '#1C1C1E' },
  reviewEmail: { fontSize: 12, color: '#8E8E93', marginBottom: 4 },
  reviewComment: { fontSize: 14, color: '#3C3C43' },

  floatingHeader: { position: 'absolute', top: 0, left: 0, right: 0, height: 100, zIndex: 10 },
  headerBtns: {
    position: 'absolute', top: 48, left: 16, right: 16,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', zIndex: 20,
  },
  headerBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },

  swipeHint: {
    position: 'absolute', bottom: 28, right: 20,
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: 10, paddingVertical: 5, borderRadius: 14, gap: 5,
  },
  swipeHintText: { color: 'rgba(255,255,255,0.4)', fontSize: 10, fontWeight: '700', letterSpacing: 1 },
});


