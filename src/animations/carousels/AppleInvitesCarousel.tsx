import React, { useState, PropsWithChildren } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  Dimensions,
  Image,
  ImageSourcePropType,
} from 'react-native';
import Animated, {
  useSharedValue,
  useFrameCallback,
  useAnimatedStyle,
  useAnimatedReaction,
  runOnJS,
  withTiming,
  Easing,
  FadeIn,
  FadeOut,
  FadeInUp,
  SharedValue,
} from 'react-native-reanimated';
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from 'react-native-gesture-handler';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const ITEM_WIDTH = SCREEN_WIDTH * 0.65;
const ITEM_HEIGHT = ITEM_WIDTH * 1.8;
const AUTO_SCROLL_SPEED = 48; // px / second

// ─── Mock event data ──────────────────────────────────────────────────────────
interface EventItem {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  accent: string;
}

const EVENTS: EventItem[] = [
  {
    id: '1',
    title: 'Birthday Party',
    subtitle: 'Celebrate together',
    image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=800',
    accent: '#FF6B6B',
  },
  {
    id: '2',
    title: 'Gender Reveal',
    subtitle: 'A surprise awaits',
    image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=800',
    accent: '#F7A8D8',
  },
  {
    id: '3',
    title: 'Garden Wedding',
    subtitle: 'Love in bloom',
    image: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=800',
    accent: '#98D8AA',
  },
  {
    id: '4',
    title: 'Summer Rooftop',
    subtitle: 'Under open skies',
    image: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=800',
    accent: '#FFD93D',
  },
  {
    id: '5',
    title: 'Art Exhibition',
    subtitle: 'An evening of culture',
    image: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=800',
    accent: '#9B5DE5',
  },
  {
    id: '6',
    title: 'New Year Gala',
    subtitle: 'Ring in the future',
    image: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=800',
    accent: '#4D96FF',
  },
];

// ─── Individual Event Card ────────────────────────────────────────────────────
const EventCard = React.memo(({ event }: { event: EventItem }) => (
  <View style={styles.cardInner}>
    <Image source={{ uri: event.image }} style={StyleSheet.absoluteFillObject} resizeMode="cover" />
    <LinearGradient
      colors={['transparent', 'rgba(0,0,0,0.82)']}
      style={StyleSheet.absoluteFillObject}
    />
    <View style={styles.cardFooter}>
      <Text style={styles.cardTitle}>{event.title}</Text>
      <Text style={styles.cardSubtitle}>{event.subtitle}</Text>
    </View>
  </View>
));
EventCard.displayName = 'EventCard';

// ─── Individual Marquee Item (handles own position via worklet) ───────────────
type MarqueeItemProps = PropsWithChildren<{
  initialPosition: number;
  scrollValue: SharedValue<number>;
  containerWidth: number;
  itemWidth: number;
}>;

const MarqueeItem = ({
  children,
  initialPosition,
  scrollValue,
  containerWidth,
  itemWidth,
}: MarqueeItemProps) => {
  const rStyle = useAnimatedStyle(() => {
    // Infinite loop math — wrap position back into container range
    let position = (initialPosition - scrollValue.value) % containerWidth;
    if (position < -itemWidth) position += containerWidth;

    // Center reference: where an item is perfectly centred on screen
    const centreX = (SCREEN_WIDTH - itemWidth) / 2;

    // Rotation and dip: ±10° at edges, 0° at centre
    const rotation = position < centreX
      ? Math.max(-10, ((position - centreX) / centreX) * 10)
      : Math.min(10, ((position - centreX) / (SCREEN_WIDTH - centreX - itemWidth)) * 10);

    const translateY = Math.abs(rotation) * 0.8; // subtle arc

    return {
      position: 'absolute',
      left: position,
      width: itemWidth,
      height: '100%',
      transform: [
        { rotateZ: `${rotation}deg` },
        { translateY },
      ],
    };
  });

  return (
    <Animated.View style={[styles.marqueeItem, rStyle]}>
      {children}
    </Animated.View>
  );
};

// ─── Custom Marquee ───────────────────────────────────────────────────────────
type MarqueeProps = {
  items: EventItem[];
  onIndexChange: (index: number) => void;
};

const InfiniteMarquee = ({ items, onIndexChange }: MarqueeProps) => {
  const containerWidth = items.length * ITEM_WIDTH;
  const shift = (containerWidth - SCREEN_WIDTH) / 2;

  const scrollValue = useSharedValue(0);
  const scrollSpeed = useSharedValue(AUTO_SCROLL_SPEED);

  // ── Auto-scroll every animation frame ──────────────────────────────────────
  useFrameCallback((frameInfo) => {
    'worklet';
    const dt = (frameInfo.timeSincePreviousFrame ?? 16) / 1000;
    scrollValue.value += scrollSpeed.value * dt;
  });

  // ── Derive active index for background swap ─────────────────────────────────
  useAnimatedReaction(
    () => {
      // Which item is closest to the screen centre?
      const normalised = ((scrollValue.value % containerWidth) + containerWidth) % containerWidth;
      const centreOffset = normalised + SCREEN_WIDTH / 2 - shift;
      const raw = Math.floor(centreOffset / ITEM_WIDTH) % items.length;
      return ((raw % items.length) + items.length) % items.length;
    },
    (current, previous) => {
      if (current !== previous) runOnJS(onIndexChange)(current);
    }
  );

  // ── Pan gesture for manual scrub ────────────────────────────────────────────
  const gesture = Gesture.Pan()
    .onBegin(() => {
      'worklet';
      scrollSpeed.value = 0;
    })
    .onChange((e) => {
      'worklet';
      scrollValue.value -= e.changeX;
    })
    .onFinalize((e) => {
      'worklet';
      // Inherit fling velocity then gently return to auto-speed
      scrollSpeed.value = -e.velocityX * 0.3;
      scrollSpeed.value = withTiming(AUTO_SCROLL_SPEED, {
        duration: 1200,
        easing: Easing.out(Easing.quad),
      });
    });

  return (
    <GestureDetector gesture={gesture}>
      <View style={styles.marqueeContainer}>
        {items.map((item, index) => {
          const initialPosition = ITEM_WIDTH * index - shift;
          return (
            <MarqueeItem
              key={item.id}
              initialPosition={initialPosition}
              scrollValue={scrollValue}
              containerWidth={containerWidth}
              itemWidth={ITEM_WIDTH}
            >
              <EventCard event={item} />
            </MarqueeItem>
          );
        })}
      </View>
    </GestureDetector>
  );
};

// ─── Root Component ───────────────────────────────────────────────────────────
export default function AppleInvites() {
  const [activeIndex, setActiveIndex] = useState(0);
  const insets = useSafeAreaInsets();
  const activeEvent = EVENTS[activeIndex] ?? EVENTS[0];

  return (
    <GestureHandlerRootView style={styles.root}>
      {/* Blurred background — crossfades on active index change */}
      <Animated.Image
        key={`bg-${activeEvent.id}`}
        source={{ uri: activeEvent.image }}
        style={StyleSheet.absoluteFillObject}
        blurRadius={50}
        resizeMode="cover"
        entering={FadeIn.duration(900)}
        exiting={FadeOut.duration(900)}
      />

      {/* Dark scrim */}
      <View style={styles.scrim} />

      {/* Carousel strip — drops down elastically from above the viewport */}
      <Animated.View
        style={[styles.carouselArea, { marginTop: insets.top + 24 }]}
        entering={FadeInUp
          .duration(1000)
          .delay(500)
          .easing(Easing.elastic(0.9))
          .withInitialValues({
            transform: [{ translateY: -ITEM_HEIGHT / 2 }],
          })
        }
      >
        <InfiniteMarquee items={EVENTS} onIndexChange={setActiveIndex} />
      </Animated.View>

      {/* Bottom copy + CTA */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + 20 }]}>
        <Animated.Text
          style={styles.footerEyebrow}
          entering={FadeInUp.springify().delay(200).damping(14)}
        >
          Welcome to
        </Animated.Text>

        <Animated.Text
          style={styles.footerTitle}
          entering={FadeIn.duration(700).delay(380)}
        >
          Apple Invites
        </Animated.Text>

        <Animated.Text
          style={styles.footerBody}
          entering={FadeInUp.springify().delay(520).damping(14)}
        >
          Create beautiful invitations for your events.{'\n'}Anyone can receive invitations.
        </Animated.Text>

        <Animated.View entering={FadeInUp.springify().delay(700).damping(14)}>
          <Pressable
            style={({ pressed }) => [
              styles.ctaButton,
              { opacity: pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] },
            ]}
          >
            <Text style={styles.ctaText}>Create an event</Text>
          </Pressable>
        </Animated.View>

        {/* Active dot indicator */}
        <View style={styles.dotsRow}>
          {EVENTS.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                {
                  backgroundColor:
                    i === activeIndex ? '#FFFFFF' : 'rgba(255,255,255,0.3)',
                  width: i === activeIndex ? 20 : 6,
                },
              ]}
            />
          ))}
        </View>
      </View>
    </GestureHandlerRootView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0A0A0A',
  },
  scrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.52)',
  },

  // Carousel
  carouselArea: {
    height: ITEM_HEIGHT,
  },
  marqueeContainer: {
    flex: 1,
    overflow: 'hidden',
    paddingVertical: 20
  },
  marqueeItem: {
    padding: 10,
  },
  cardInner: {
    flex: 1,
    borderRadius: 28,
    overflow: 'hidden',
    backgroundColor: '#1C1C1E',
  },
  cardFooter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 22,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.4,
  },
  cardSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.65)',
    marginTop: 4,
    fontWeight: '500',
  },

  // Footer
  footer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    gap: 12,
  },
  footerEyebrow: {
    fontSize: 17,
    color: 'rgba(255,255,255,0.55)',
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  footerTitle: {
    fontSize: 42,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -1.5,
    textAlign: 'center',
  },
  footerBody: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.55)',
    textAlign: 'center',
    lineHeight: 24,
  },
  ctaButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 100,
    paddingHorizontal: 40,
    paddingVertical: 16,
    marginTop: 8,
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  ctaText: {
    color: '#0A0A0A',
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: -0.3,
  },

  // Dots
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
  },
  dot: {
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FFFFFF',
  },
});