import { AnimationMeta } from '@/src/constants/animationSchema';
import { HabitButtonDemo } from '@/src/animations/cards/ScalePressDemo';
import { ElasticDragDemo } from '@/src/animations/gestures/ElasticDragDemo';
import { PulseLoaderDemo } from '@/src/animations/loaders/PulseLoaderDemo';
import { StackedCardsDemo } from '@/src/animations/carousels/StackedCardsDemo';
import { LiquidDemo } from '@/src/animations/shaders/LiquidDemo';
import { SharedCardExpansion } from '@/src/animations/transitions/SharedCardExpansion';
import { VerticalStackCarousel } from '@/src/animations/carousels/VerticalStackCarousel';
import { ElasticBottomSheet } from '@/src/animations/modals/ElasticBottomSheet';
import { HeroCollapse } from '@/src/animations/scroll/HeroCollapse';
import { LiquidBackground } from '@/src/animations/shaders/LiquidBackground';
import BouncyButton from '@/src/animations/gestures/BouncyButton';
import SkeletonShimmer from '@/src/animations/loaders/SkeletonShimmer';
import TabBarIndicator from '@/src/animations/transitions/TabBarIndicator';
import ToastNotification from '@/src/animations/modals/ToastNotification';
import FloatingBubbles from '@/src/animations/modals/FloatingBubbles';
import TwitterHeart from '@/src/animations/gestures/TwitterHeart';
import PlayPauseMorph from '@/src/animations/shaders/PlayPauseMorph';
import RollingCounter from '@/src/animations/transitions/RollingCounter';
import GooeyFab from '@/src/animations/gestures/GooeyFab';
import ElasticRubberBand from '@/src/animations/gestures/ElasticRubberBand';
import { FrostedRipple } from '@/src/animations/gestures/FrostedRipple';
import DynamicIslandMorph from '@/src/animations/modals/DynamicIslandMorph';
import AccordionCollapsible from '@/src/animations/transitions/AccordionCollapsible';
import StickyHeader from '@/src/animations/scroll/StickyHeader';
import CircularProgress from '@/src/animations/loaders/CircularProgress';
import SwipeActionRow from '@/src/animations/gestures/SwipeActionRow';
import ParallaxCarousel from '@/src/animations/carousels/ParallaxCarousel';
import GridListMorph from '@/src/animations/transitions/GridListMorph';
import HideawayTabs from '@/src/animations/scroll/HideawayTabs';
import StaggeredWaterfall from '@/src/animations/transitions/StaggeredWaterfall';
import ExpandableProductCarousel from '@/src/animations/carousels/ExpandableProductCarousel';
import ArcCarousel from '@/src/animations/carousels/ArcCarousel';
import AppleInvites from '@/src/animations/carousels/AppleInvitesCarousel';
import CircularSlider from '@/src/animations/carousels/CircularSlider';
import Scheduler from '@/src/animations/transitions/Scheduler';
import PexelsWallpaper from '@/src/animations/carousels/PexelsWallpaperCarousel';
import Onboarding from '@/src/animations/transitions/Onboarding';
import TikTokMessages from '@/src/animations/transitions/TikTokMessagesDemo';
import AvailabilityAnimation from '@/src/animations/transitions/AvailabilityAnimation';
import AnimatedTabs from '@/src/animations/tabs/AnimatedTabs';
import AnimatedTicker from '@/src/animations/transitions/AnimatedTicker';
import Leaderboard from '@/src/animations/transitions/Leaderboard';
import PinUnlock from '@/src/animations/gestures/PinUnlock';
import PerplexityCarousel from '@/src/animations/carousels/PerplexityCarousel';
import LiquidOnboarding from '@/src/animations/transitions/LiquidOnboarding';
import ZaraCarousel from '@/src/animations/carousels/ZaraCarousel';
import VolkswagenCars from '@/src/animations/transitions/VolkswagenCars';
import DynamicScrollList from '@/src/animations/transitions/DynamicScrollList';
import AppleStocksTicker from '@/src/animations/transitions/AppleStocksTicker';
import SplitButton from '@/src/animations/gestures/SplitButton';
import CuisineSelector from '@/src/animations/gestures/CuisineSelector';
import RangeSlider from '@/src/animations/gestures/RangeSlider';
import OnboardingMoti from '@/src/animations/transitions/OnboardingMoti';
import OnboardingCarousel from '@/src/animations/transitions/OnboardingCarousel';
import FabCollection from '@/src/animations/gestures/FabCollection';
import LottieShowcase from '@/src/animations/transitions/LottieShowcase';
import ThreeDOnboarding from '@/src/animations/transitions/ThreeDOnboarding';
import SharedElementDemo from '@/src/animations/transitions/SharedElementDemo';
import SkiaDonutChart from '@/src/animations/transitions/SkiaDonutChart';
import SkiaCircularProgress from '@/src/animations/transitions/SkiaCircularProgress';
import DisneyCarousel from '@/src/animations/carousels/DisneyCarousel';
import CardSwipeDemo from '@/src/animations/gestures/CardSwipeDemo';
import CustomDrawerDemo from '@/src/animations/gestures/CustomDrawerDemo';
import WalletProvisioningDemo from '@/src/animations/transitions/WalletProvisioningDemo';
import PlasticPeelDemo from '@/src/animations/transitions/plasticPeelAnimation';
import BookPageCurlAnimation from '@/src/animations/transitions/bookPageCurlAnimation';
import CustomFlatList from '@/src/animations/transitions/customFlatListAnimation';
import SynthwaveSpaceGame from '@/src/animations/transitions/SynthwaveSpaceGame';
import AdobeCardFlip from '@/src/animations/gestures/AdobeCardFlip';
import SharedElementFlip from '@/src/animations/transitions/SharedElementFlip';
import ScratchCardGame from '@/src/animations/gestures/ScratchCardGame';
import SpinWheelGame from '@/src/animations/gestures/SpinWheelGame';
import SlotMachineGame from '@/src/animations/gestures/SlotMachineGame';

// ─────────────────────────────────────────────────────────────────────────────
// ANIMATIONS registry
//
// Every animation entry must satisfy AnimationMeta.
// Add new animations here — the gallery and code viewer are driven by this array.
// ─────────────────────────────────────────────────────────────────────────────

export const ANIMATIONS: AnimationMeta[] = [
  {
    id: 'scratch-card-game',
    title: 'Scratch Card Game',
    description: 'A physics-driven scratch card using Skia luminance masking. Traces a gesture path to simulate scratching away a metallic foil to reveal a hidden jackpot, with physical scraping haptics.',
    difficulty: 'advanced',
    category: 'gestures',
    tags: ['skia', 'mask', 'haptics', 'scratch'],
    dependencies: ['@shopify/react-native-skia', 'react-native-reanimated', 'expo-haptics'],
    component: ScratchCardGame,
    sourceCode: `// Source code omitted for brevity`
  },
  {
    id: 'spin-wheel-game',
    title: 'Spin the Wheel',
    description: 'A high-performance roulette wheel drawn entirely with Skia pie-slice paths. Uses continuous withDecay physics for natural deceleration and modulo math to trigger a ticking haptic on a bouncy flapper.',
    difficulty: 'advanced',
    category: 'gestures',
    tags: ['skia', 'physics', 'decay', 'roulette'],
    dependencies: ['@shopify/react-native-skia', 'react-native-reanimated', 'expo-haptics'],
    component: SpinWheelGame,
    sourceCode: `// Source code omitted for brevity`
  },
  {
    id: 'slot-machine-game',
    title: 'Slot Machine',
    description: 'Three infinitely scrolling slot reels driven by a spring-loaded drag lever. Utilizes a real-time Skia motion Blur filter mapped to scroll velocity and sequential heavy-impact stopping haptics.',
    difficulty: 'advanced',
    category: 'gestures',
    tags: ['skia', 'blur', 'physics', 'slots', 'velocity'],
    dependencies: ['@shopify/react-native-skia', 'react-native-reanimated', 'expo-haptics'],
    component: SlotMachineGame,
    sourceCode: `// Source code omitted for brevity`
  },
  {
    id: 'habit-button',
    title: 'Habit Button',
    description:
      'A physics-driven grid system where buttons physically grow on long-press. Features charging progress, counter morphing, and Reanimated Layout Transitions for organic grid reflow.',
    difficulty: 'advanced',
    category: 'gestures',
    tags: ['grid', 'layout', 'spring', 'gesture', 'physics'],
    dependencies: ['react-native-reanimated', 'react-native-gesture-handler', 'lucide-react-native'],
    component: HabitButtonDemo,
    sourceCode: `// The "Elite" Layout System
const animatedStyle = useAnimatedStyle(() => ({
  width: withSpring(isExpanded ? EXP_SIZE : BASE_SIZE, HABIT_SPRING),
  height: withSpring(isExpanded ? EXP_SIZE : BASE_SIZE, HABIT_SPRING),
  transform: [{ scale: mainScale }],
}));

// Auto-reflow neighbors
<Animated.View layout={LinearTransition.springify()} />`,
  },

  {
    id: 'elastic-drag',
    title: 'Elastic Drag',
    description:
      'Draggable card with authentic iOS rubber-band resistance. Uses an exponential decay formula (1 - e^-x) instead of linear resistance — the result naturally asymptotes with no clamping needed.',
    difficulty: 'intermediate',
    category: 'gestures',
    tags: ['drag', 'rubber-band', 'gesture', 'pan', 'physics'],
    dependencies: ['react-native-reanimated', 'react-native-gesture-handler'],
    component: ElasticDragDemo,
    sourceCode: `export function useElasticDrag(opts: ElasticDragOptions = {}) {
  const { snapBack = true, rubberLimit = 120, onRelease } = opts;
  const x = useSharedValue(0);
  const y = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }, { translateY: y.value }],
  }));

  const gesture = Gesture.Pan()
    .onUpdate((e) => {
      'worklet';
      x.value = rubberBandEffect(e.translationX, rubberLimit);
      y.value = rubberBandEffect(e.translationY, rubberLimit);
    })
    .onEnd(() => {
      'worklet';
      if (onRelease) runOnJS(onRelease)(x.value, y.value);
      if (snapBack) {
        x.value = withSpring(0, SPRINGS.elastic);
        y.value = withSpring(0, SPRINGS.elastic);
      }
    });

  return { gesture, animatedStyle, x, y };
}

// rubberBandEffect — authentic iOS exponential feel
export function rubberBandEffect(val: number, limit: number): number {
  'worklet';
  const sign = val > 0 ? 1 : -1;
  const abs  = Math.abs(val);
  return sign * (1 - Math.exp(-abs / limit)) * limit * 0.55;
}`,
  },

  {
    id: 'stacked-cards',
    title: 'Stacked Cards',
    description:
      'A stack of cards that fans out with spring physics. Each card animates independently with a staggered delay, giving a natural cascading feel.',
    difficulty: 'intermediate',
    category: 'carousels',
    tags: ['stack', 'cards', 'carousel', 'spring', 'stagger'],
    dependencies: ['react-native-reanimated'],
    component: StackedCardsDemo,
    sourceCode: `// Cards animate with staggered withDelay + withSpring
useEffect(() => {
  translateY.value = withDelay(
    offset * 150,
    withRepeat(
      withSequence(
        withTiming(-60, { duration: 400 }),
        withDelay(300, withSpring(offset * 10, SPRINGS.elastic)),
      ),
      -1,
    ),
  );
}, []);`,
  },

  {
    id: 'pulse-loader',
    title: 'Pulse Loader',
    description:
      'Staggered dot loader. Each dot pulses with a different delay, creating a wave effect. Built with withRepeat and withTiming — zero JS thread involvement.',
    difficulty: 'beginner',
    category: 'loaders',
    tags: ['loader', 'pulse', 'stagger', 'loop', 'opacity'],
    dependencies: ['react-native-reanimated'],
    component: PulseLoaderDemo,
    sourceCode: `useEffect(() => {
  const cfg = { duration: 700, easing: Easing.inOut(Easing.ease) };
  // Stagger: each dot delays by 160ms
  scale.value   = withDelay(delay, withRepeat(withTiming(1.2, cfg), -1, true));
  opacity.value = withDelay(delay, withRepeat(withTiming(1,   cfg), -1, true));
}, []);`,
  },

  {
    id: 'liquid-shader',
    title: 'Liquid Shader',
    description:
      'GPU-accelerated value noise shader running in a Skia Canvas. Time is driven by a Reanimated shared value via useDerivedValue, keeping all uniform updates on the UI thread.',
    difficulty: 'advanced',
    category: 'shaders',
    tags: ['skia', 'shader', 'sksl', 'gpu', 'noise', 'reanimated'],
    dependencies: ['react-native-reanimated', '@shopify/react-native-skia'],
    component: LiquidDemo,
    sourceCode: `const runtimeEffect = Skia.RuntimeEffect.Make(shaderCode)!;

export function LiquidDemo() {
  const time = useSharedValue(0);

  useEffect(() => {
    time.value = withRepeat(withTiming(10, { duration: 10_000 }), -1, true);
  }, []);

  // useDerivedValue keeps uniform updates on the UI thread
  const uniforms = useDerivedValue(() => ({
    iResolution: vec(width, height),
    iTime: time.value,
  }));

  return (
    <Canvas style={{ flex: 1 }}>
      <Fill>
        <Shader source={runtimeEffect} uniforms={uniforms} />
      </Fill>
    </Canvas>
  );
}`,
  },

  {
    id: 'shared-card-expansion',
    title: 'Shared card expansion',
    description:
      'A card expands from a compact preview to full detail using interpolate on height. The content is always mounted, preventing layout flicker and dropped frames.',
    difficulty: 'intermediate',
    category: 'transitions',
    tags: ['layout', 'spring', 'gesture', 'interpolate'],
    dependencies: ['react-native-reanimated'],
    component: SharedCardExpansion,
    sourceCode: `const cardStyle = useAnimatedStyle(() => ({
  height: interpolate(expanded.value, [0, 1], [120, 420], Extrapolation.CLAMP),
  borderRadius: interpolate(expanded.value, [0, 1], [16, 28], Extrapolation.CLAMP),
}));

const gesture = Gesture.Tap().onEnd(() => {
  'worklet';
  if (expanded.value > 0.5) {
    expanded.value = withSpring(0, SPRINGS.smooth);
  } else {
    expanded.value = withSpring(1, SPRINGS.smooth);
  }
});`,
  },

  {
    id: 'vertical-stack-carousel',
    title: 'Vertical Stack Carousel',
    description:
      'A premium stack-based carousel using vertical snap points. Cards scale and fade based on their distance from the active index, creating a focused depth effect.',
    difficulty: 'intermediate',
    category: 'carousels',
    tags: ['carousel', 'stack', 'vertical', 'depth', 'gesture'],
    dependencies: ['react-native-reanimated', 'react-native-gesture-handler'],
    previewVideo: 'TODO: record-stack-video.mp4',
    component: VerticalStackCarousel,
    sourceCode: `const { translateY, gesture, activeIndex } = useSnapCarousel({
  itemWidth: CARD_HEIGHT,
  itemCount: CARDS.length,
  gap: 12,
  direction: 'vertical'
});

const cardStyle = useAnimatedStyle(() => {
  const distance = Math.abs(index - activeIndex.value);
  return {
    transform: [
      { translateY: translateY.value },
      { scale: interpolate(distance, [0, 1, 2], [1, 0.92, 0.85]) }
    ],
    opacity: interpolate(distance, [0, 1, 2], [1, 0.7, 0.4])
  };
});`,
  },

  {
    id: 'elastic-bottom-sheet',
    title: 'Elastic Bottom Sheet',
    description:
      'A custom-built bottom sheet using pure Reanimated and Gesture Handler. Features velocity-based snapping, dynamic backdrop opacity, and authentic iOS overdrag resistance.',
    difficulty: 'advanced',
    category: 'modals',
    tags: ['modal', 'bottom-sheet', 'gesture', 'snap', 'spring'],
    dependencies: ['react-native-reanimated', 'react-native-gesture-handler'],
    previewVideo: 'TODO: record-bottom-sheet.mp4',
    component: ElasticBottomSheet,
    sourceCode: `const SNAP_POINTS = [
  SCREEN_HEIGHT,       // closed
  SCREEN_HEIGHT * 0.5, // half
  SCREEN_HEIGHT * 0.1, // full open
];

const gesture = Gesture.Pan()
  .onUpdate((e) => {
    'worklet';
    const dest = startY.value + e.translationY;
    const minSnap = SNAP_POINTS[2]; // full open

    if (dest < minSnap) {
      // Overdrag resistance
      translateY.value = minSnap + rubberBandEffect(dest - minSnap, 150);
    } else {
      translateY.value = dest;
    }
  })
  .onEnd((e) => {
    'worklet';
    const dest = snapPoint(translateY.value, e.velocityY, SNAP_POINTS);
    translateY.value = withSpring(dest, SPRINGS.snappy);
  });`,
  },

  {
    id: 'hero-collapse',
    title: 'Hero Collapse Parallax',
    description:
      'A responsive scroll header that collapses as you scroll down, featuring a parallax image effect where the background translates at half the speed of the scroll.',
    difficulty: 'intermediate',
    category: 'scroll',
    tags: ['scroll', 'parallax', 'header', 'interpolate', 'reanimated'],
    dependencies: ['react-native-reanimated'],
    previewVideo: 'TODO: record-hero-collapse.mp4',
    component: HeroCollapse,
    sourceCode: `const parallaxStyle = useAnimatedStyle(() => {
  // Only apply parallax when scrolling up (positive scrollY)
  const translateY = scrollY.value > 0 ? scrollY.value * 0.5 : 0;
  
  // Scale up slightly if pulled down (bounce effect)
  const scale = scrollY.value < 0 ? 1 - scrollY.value / HEADER_MAX_HEIGHT : 1;

  return {
    transform: [{ translateY }, { scale }],
  };
});`,
  },

  {
    id: 'liquid-background',
    title: 'Liquid Background Shader',
    description:
      'A high-performance GLSL shader rendering a liquid wave effect. Powered by Skia and Reanimated, keeping GPU uniform updates strictly on the UI thread for perfect 60fps.',
    difficulty: 'advanced',
    category: 'shaders',
    tags: ['skia', 'shader', 'sksl', 'gpu', 'uniform', 'wave'],
    dependencies: ['react-native-reanimated', '@shopify/react-native-skia'],
    previewVideo: 'TODO: record-liquid-shader.mp4',
    component: LiquidBackground,
    sourceCode: `const time = useSharedValue(0);

useFrameCallback((info) => {
  time.value = (info.timestamp || 0) / 1000;
});

const uniforms = useDerivedValue(() => ({
  time: time.value,
  resolution: vec(width, height),
}));

return (
  <Canvas style={{ flex: 1 }}>
    <Fill>
      <Shader source={SHADER_SRC} uniforms={uniforms} />
    </Fill>
  </Canvas>
);`,
  },

  {
    id: 'bouncy-button',
    title: 'Bouncy Pressable Button',
    description:
      'A scale-down effect on press-in and a snappy spring back on release. The core of all premium feeling apps.',
    difficulty: 'beginner',
    category: 'gestures',
    tags: ['button', 'scale', 'spring', 'interaction'],
    dependencies: ['react-native-reanimated', 'react-native-gesture-handler'],
    component: BouncyButton,
    sourceCode: `const gesture = Gesture.Tap()
  .onBegin(() => {
    'worklet';
    scale.value = withSpring(0.9, SPRINGS.snappy);
  })
  .onFinalize(() => {
    'worklet';
    scale.value = withSpring(1, SPRINGS.snappy);
  });`,
  },

  {
    id: 'skeleton-shimmer',
    title: 'Skeleton Loading Shimmer',
    description:
      'An infinite loop driving an absolute-positioned gradient across a placeholder card using Skia.',
    difficulty: 'beginner',
    category: 'loaders',
    tags: ['skeleton', 'loading', 'shimmer', 'skia', 'gradient'],
    dependencies: ['react-native-reanimated', '@shopify/react-native-skia'],
    component: SkeletonShimmer,
    sourceCode: `progress.value = withRepeat(
  withTiming(1.5, { duration: 1500 }),
  -1,
  false
);

// In Canvas
<LinearGradient
  start={vec(CARD_WIDTH * (progress.value - 0.5), 0)}
  end={vec(CARD_WIDTH * (progress.value + 0.5), 0)}
  colors={['#1E1E28', '#313142', '#1E1E28']}
/>`,
  },

  {
    id: 'tab-bar-indicator',
    title: 'Animated Tab Bar Indicator',
    description:
      'A simple translateX that moves a pill-shaped background behind the active tab icon.',
    difficulty: 'beginner',
    category: 'transitions',
    tags: ['tabbar', 'indicator', 'transition', 'spring'],
    dependencies: ['react-native-reanimated'],
    component: TabBarIndicator,
    sourceCode: `const indicatorStyle = useAnimatedStyle(() => ({
  transform: [
    { translateX: activeIndex.value * TAB_WIDTH },
  ],
}));`,
  },

  {
    id: 'toast-notification',
    title: 'Toast Notification Drop-down',
    description:
      'A notification pill that drops in from the top and dismisses after a delay.',
    difficulty: 'beginner',
    category: 'modals',
    tags: ['toast', 'notification', 'modal', 'sequence'],
    dependencies: ['react-native-reanimated'],
    component: ToastNotification,
    sourceCode: `translateY.value = withSequence(
  withSpring(60, SPRINGS.snappy),
  withDelay(2500, withSpring(-120, SPRINGS.snappy))
);`,
  },

  {
    id: 'twitter-heart',
    title: 'Twitter-Style Heart',
    description:
      'A tactile pop effect with a ring burst. Demonstrates sequenced animations and layered visual effects.',
    difficulty: 'beginner',
    category: 'gestures',
    tags: ['heart', 'like', 'pop', 'burst', 'interaction'],
    dependencies: ['react-native-reanimated', 'lucide-react-native'],
    component: TwitterHeart,
    sourceCode: `scale.value = withSequence(
  withTiming(0.7, { duration: 100 }),
  withSpring(1.4, SPRINGS.snappy),
  withSpring(1, SPRINGS.snappy)
);

ringScale.value = withTiming(2, { duration: 500 });
ringOpacity.value = withTiming(0, { duration: 500 });`,
  },

  {
    id: 'play-pause-morph',
    title: 'Morphing Play/Pause',
    description:
      'A Skia path morphing effect between a triangle and two bars. Driven by a single Reanimated shared value.',
    difficulty: 'beginner',
    category: 'shaders',
    tags: ['skia', 'morph', 'path', 'interpolation'],
    dependencies: ['react-native-reanimated', '@shopify/react-native-skia'],
    component: PlayPauseMorph,
    sourceCode: `const path = useDerivedValue(() => {
  const p = progress.value;
  const path = Skia.Path.Make();
  // ... interpolate two compatible trapezoids ...
  return path;
});`,
  },

  {
    id: 'rolling-counter',
    title: 'Rolling Number Counter',
    description:
      'A vertical stepper where numbers physically push each other out of the frame using overflow: hidden.',
    difficulty: 'beginner',
    category: 'transitions',
    tags: ['stepper', 'counter', 'layout', 'vertical'],
    dependencies: ['react-native-reanimated'],
    component: RollingCounter,
    sourceCode: `const animatedStyle = useAnimatedStyle(() => ({
  transform: [{ translateY: -translateY.value }],
}));`,
  },

  {
    id: 'gooey-fab',
    title: 'Gooey FAB Menu',
    description:
      'Liquid "lava lamp" physics using Skia Blur and ColorMatrix filters. Sub-buttons pull away with a viscous membrane effect.',
    difficulty: 'advanced',
    category: 'gestures',
    tags: ['skia', 'liquid', 'gooey', 'filter', 'fab'],
    dependencies: ['@shopify/react-native-skia', 'react-native-reanimated'],
    component: GooeyFab,
    sourceCode: `<Blur blur={12} />
<ColorMatrix
  matrix={[
    1, 0, 0, 0, 0,
    0, 1, 0, 0, 0,
    0, 0, 1, 0, 0,
    0, 0, 0, 40, -15,
  ]}
/>`,
  },

  {
    id: 'elastic-rubber-band',
    title: 'Rubber-Band Elastic Pull',
    description:
      'An icon that physically deforms and stretches when pulled. Uses non-linear scaling to maintain visual volume.',
    difficulty: 'advanced',
    category: 'gestures',
    tags: ['gesture', 'physics', 'elastic', 'haptics'],
    dependencies: ['react-native-gesture-handler', 'expo-haptics'],
    component: ElasticRubberBand,
    sourceCode: `const stretch = Math.min(x / THRESHOLD, 2);
return {
  transform: [
    { translateX: x },
    { scaleX: 1 + stretch * 0.5 },
    { scaleY: 1 - stretch * 0.2 },
  ],
};`,
  },

  {
    id: 'frosted-ripple',
    title: 'Frosted Glass Ripple',
    description:
      'A tap-driven expansion that reveals a blurred frosted glass version of the background. Uses Skia BackdropBlur and ClipPath.',
    difficulty: 'advanced',
    category: 'gestures',
    tags: ['skia', 'blur', 'ripple', 'mask'],
    dependencies: ['@shopify/react-native-skia'],
    component: FrostedRipple,
    sourceCode: `<ClipPath clip={<Circle cx={tapX} cy={tapY} r={radius} />}>
  <BackdropBlur blur={20}>
    <Fill color="rgba(255, 255, 255, 0.1)" />
  </BackdropBlur>
</ClipPath>`,
  },

  {
    id: 'dynamic-island-morph',
    title: 'Dynamic Island Morph',
    description:
      'Seamlessly morphing a pill-shaped island into an expanded notification. Synchronized dimension and content interpolation.',
    difficulty: 'advanced',
    category: 'modals',
    tags: ['morph', 'interpolation', 'layout', 'spring'],
    dependencies: ['react-native-reanimated'],
    component: DynamicIslandMorph,
    sourceCode: `const width = interpolate(progress.value, [0, 1], [140, 320]);
const height = interpolate(progress.value, [0, 1], [36, 80]);
const borderRadius = interpolate(progress.value, [0, 1], [18, 30]);`,
  },

  {
    id: 'collapsible-accordion',
    title: 'Collapsible Accordion',
    description:
      'A premium accordion using Layout Animations. LinearTransition smoothly handles the layout shift of surrounding elements.',
    difficulty: 'intermediate',
    category: 'transitions',
    tags: ['accordion', 'layout', 'transition', 'spring'],
    dependencies: ['react-native-reanimated', 'lucide-react-native'],
    component: AccordionCollapsible,
    sourceCode: `// Fix 1: Smoothly animate the chevron rotation on the UI thread
const iconStyle = useAnimatedStyle(() => ({
  transform: [{ rotate: withTiming(isOpen ? '180deg' : '0deg') }]
}));

// Fix 2: useCallback prevents recreating functions on every render
const handleToggle = useCallback((index: number) => {
  setOpenIndex((prev) => (prev === index ? null : index));
}, []);`,
  },

  {
    id: 'sticky-header',
    title: 'Spotify Sticky Header',
    description:
      'A synchronized scroll header that scales and fades based on scroll position. Includes a sticky navbar that fades in at a specific threshold.',
    difficulty: 'intermediate',
    category: 'scroll',
    tags: ['scroll', 'sticky', 'header', 'spotify', 'parallax'],
    dependencies: ['react-native-reanimated', 'lucide-react-native'],
    component: StickyHeader,
    sourceCode: `const headerStyle = useAnimatedStyle(() => {
  const scale = interpolate(scrollY.value, [-100, 0], [1.5, 1], Extrapolation.CLAMP);
  const opacity = interpolate(scrollY.value, [0, 210], [1, 0], Extrapolation.CLAMP);
  return { transform: [{ scale }], opacity };
});

const navbarStyle = useAnimatedStyle(() => {
  const opacity = interpolate(scrollY.value, [170, 210], [0, 1], Extrapolation.CLAMP);
  return { opacity };
});`,
  },

  {
    id: 'circular-progress',
    title: 'Circular Progress Ring',
    description:
      'GPU-accelerated Skia progress ring. Uses strokeDashoffset interpolation to animate the drawing of the circle path.',
    difficulty: 'intermediate',
    category: 'loaders',
    tags: ['skia', 'progress', 'loader', 'svg', 'math'],
    dependencies: ['@shopify/react-native-skia', 'react-native-reanimated'],
    component: CircularProgress,
    sourceCode: `const circumference = 2 * Math.PI * RADIUS;
const pathProps = useDerivedValue(() => ({
  strokeDashoffset: circumference * (1 - progress.value),
}));

<Path
  path={path}
  strokeDasharray={[circumference, circumference]}
  strokeDashoffset={pathProps.value.strokeDashoffset}
/>`,
  },

  {
    id: 'swipe-action-row',
    title: 'Swipe-to-Delete Row',
    description:
      'Authentic swipe gestures with resistance and snap-back logic. Demonstrates gesture-driven UI state management.',
    difficulty: 'intermediate',
    category: 'gestures',
    tags: ['gesture', 'pan', 'swipe', 'delete', 'haptics'],
    dependencies: ['react-native-gesture-handler', 'react-native-reanimated', 'lucide-react-native'],
    component: SwipeActionRow,
    sourceCode: `const gesture = Gesture.Pan()
  .onUpdate((e) => {
    'worklet';
    translateX.value = e.translationX + context.value.x;
  })
  .onEnd(() => {
    'worklet';
    if (translateX.value < THRESHOLD) {
      translateX.value = withSpring(THRESHOLD, SPRINGS.snappy);
    } else {
      translateX.value = withSpring(0, SPRINGS.snappy);
    }
  });`,
  },

  {
    id: 'parallax-carousel',
    title: 'Cover Flow Carousel',
    description:
      'A horizontal carousel where items scale and rotate based on their proximity to the center of the screen.',
    difficulty: 'intermediate',
    category: 'carousels',
    tags: ['carousel', 'parallax', 'depth', 'center-focused'],
    dependencies: ['react-native-reanimated'],
    component: ParallaxCarousel,
    sourceCode: `const rStyle = useAnimatedStyle(() => {
  const scale = interpolate(scrollX.value, inputRange, [0.85, 1, 0.85]);
  const rotate = interpolate(scrollX.value, inputRange, [-10, 0, 10]);
  return {
    transform: [{ scale }, { rotateY: \`\${rotate}deg\` }],
    opacity: interpolate(scrollX.value, inputRange, [0.5, 1, 0.5]),
  };
});`,
  },

  {
    id: 'grid-list-morph',
    title: 'Grid-to-List Morph',
    description:
      'Seamlessly transition between grid and list layouts. Reanimated automatically handles the complex path interpolation for all items.',
    difficulty: 'intermediate',
    category: 'transitions',
    tags: ['layout', 'morph', 'grid', 'list', 'transition'],
    dependencies: ['react-native-reanimated', 'lucide-react-native'],
    component: GridListMorph,
    sourceCode: `<Animated.View 
  layout={LinearTransition.springify().damping(15)}
  style={{ 
    width: isGrid ? 180 : 350,
    height: isGrid ? 180 : 100 
  }}
/>`,
  },

  {
    id: 'hideaway-tabs',
    title: 'Scroll-Reactive Tabs',
    description:
      'Maximize screen real estate by hiding the navigation bar during active scrolling. Reappears instantly on scroll-up.',
    difficulty: 'intermediate',
    category: 'scroll',
    tags: ['scroll', 'navigation', 'tabbar', 'ui-pattern'],
    dependencies: ['react-native-reanimated', 'lucide-react-native'],
    component: HideawayTabs,
    sourceCode: `const scrollHandler = useAnimatedScrollHandler((e) => {
  const diff = e.contentOffset.y - lastScrollY.value;
  if (diff > 5) translateY.value = withSpring(120);
  else if (diff < -5) translateY.value = withSpring(0);
  lastScrollY.value = e.contentOffset.y;
});`,
  },

  {
    id: 'staggered-waterfall',
    title: 'Waterfall Entrance',
    description:
      'A premium entrance animation for lists. Items cascade into view with a staggered delay, creating a fluid waterfall effect.',
    difficulty: 'intermediate',
    category: 'transitions',
    tags: ['stagger', 'entrance', 'list', 'waterfall'],
    dependencies: ['react-native-reanimated', 'lucide-react-native'],
    component: StaggeredWaterfall,
    sourceCode: `// Use index to stagger entry animations
{DATA.map((item, index) => (
  <Animated.View 
    entering={FadeInDown.delay(index * 100).springify()}
  >
    <Card item={item} />
  </Animated.View>
))}`,
  },

  {
    id: 'expandable-product-carousel',
    title: 'Expandable Carousel',
    description:
      'A high-fidelity product interaction featuring scroll-locked nested navigation, parallax hero images, and a fading blur header.',
    difficulty: 'advanced',
    category: 'carousels',
    tags: ['carousel', 'scroll-lock', 'parallax', 'blur', 'query'],
    dependencies: [
      'react-native-reanimated',
      '@tanstack/react-query',
      'expo-blur',
      'expo-linear-gradient',
      '@react-native-masked-view/masked-view',
    ],
    component: ExpandableProductCarousel,
    sourceCode: `// Pillar 1: Dynamic Horizontal Scroll Locking
const isHorizontalEnabled = useSharedValue(true);
const animatedProps = useAnimatedProps(() => ({
  scrollEnabled: isHorizontalEnabled.value,
}));

// Pillar 2: Inner Vertical Scroll & Parallax
const scrollHandler = useAnimatedScrollHandler({
  onScroll: (event) => {
    scrollY.value = event.contentOffset.y;
    isHorizontalEnabled.value = event.contentOffset.y <= 0;
  },
});

// Pillar 3: Fading Blur Header
const blurHeaderStyle = useAnimatedStyle(() => ({
  opacity: interpolate(scrollY.value, [0, 100], [0, 1], Extrapolation.CLAMP)
}));`,
  },

  {
    id: 'floating-bubbles',
    title: 'Floating Reactions',
    description:
      'A self-orchestrating notification system where each bubble manages its own entrance, duration, and exit lifecycle.',
    difficulty: 'intermediate',
    category: 'modals',
    tags: ['lifecycle', 'spring', 'notification', 'micro-interaction'],
    dependencies: ['react-native-reanimated', 'lucide-react-native'],
    component: FloatingBubbles,
    sourceCode: `// The autonomous state machine
useEffect(() => {
  currentScale.value = withSequence(
    withSpring(scale, SPRINGS.elastic),
    withDelay(duration, withTiming(0, { duration: 300 }, (isFinished) => {
      if (isFinished) runOnJS(onDone)();
    }))
  );
}, []);`,
  },

  {
    id: 'arc-carousel',
    title: 'Arc Carousel',
    description:
      'A trigonometric layout that maps vertical items onto a curved path using atan2 and cosine-based translation.',
    difficulty: 'advanced',
    category: 'carousels',
    tags: ['trigonometry', 'math', 'carousel', 'curved', 'path'],
    dependencies: ['react-native-reanimated', 'lucide-react-native'],
    component: ArcCarousel,
    sourceCode: `// 3D Rotating Drum Architecture
const relativePosition = (index * FULL_SIZE - scrollOffset) / FULL_SIZE;
const theta = relativePosition * 0.4;

return {
  transform: [
    { perspective: 1000 },
    { translateY: RADIUS * Math.sin(theta) },
    { translateX: -RADIUS * (1 - Math.cos(theta)) },
    { rotateX: \`\${-theta * 1.1}rad\` }, // Vertical Drum Wrapping
    { rotateY: \`\${-theta * 0.4}rad\` }, // Side-arc bowing
  ],
};`,
  },

  {
    id: 'apple-invites',
    title: 'Apple Invites Carousel',
    description:
      'A horizontal interactive marquee carousel inspired by Apple Event invites. Features looped scrolling, perspective rotation, and morphing background blur effects.',
    difficulty: 'advanced',
    category: 'carousels',
    tags: ['carousel', 'marquee', 'apple', 'perspective', 'blur', 'morph'],
    dependencies: [
      'react-native-reanimated',
      '@animatereactnative/marquee',
      '@animatereactnative/stagger',
    ],
    component: AppleInvites,
    sourceCode: `// Horizontal Looped Marquee with Rotation
const animatedStyle = useAnimatedStyle(() => {
  const rotation = interpolate(
    range,
    [-ITEM_SIZE, midpoint, width],
    [-3, 0, 3]
  );
  return {
    transform: [{ rotate: \`\${rotation}deg\` }],
  };
});

// Interactive Orchestration
<Marquee
  position={offset}
  direction="horizontal"
>
  {/* Staggered Entrance */}
  <Stagger stagger={100}>
    <Text>Apple Invites</Text>
  </Stagger>
</Marquee>`,
  },

  {
    id: 'circular-slider',
    title: 'Circular Slider',
    description:
      'A curved carousel with a cross-fade backdrop. Uses proximity-based interpolation for border colors and Y-translation to create a circular flow effect.',
    difficulty: 'intermediate',
    category: 'carousels',
    tags: ['carousel', 'slider', 'circular', 'interpolation', 'backdrop'],
    dependencies: ['react-native-reanimated'],
    component: CircularSlider,
    sourceCode: `// Curve effect calculation via Y translation
const translateY = interpolate(
  scrollX.value,
  inputRange,
  [ITEM_SIZE / 3, 0, ITEM_SIZE / 3]
);

// Fade border outline based on focus
const borderColor = interpolateColor(
  scrollX.value,
  inputRange,
  ['transparent', '#ffffff', 'transparent']
);`,
  },

  {
    id: 'scheduler',
    title: 'Weekly Scheduler',
    description:
      'A dynamic scheduling interface with layout transitions. Accordion-style day cards expand to reveal time slots that can be added or removed with fluid structural reflow.',
    difficulty: 'intermediate',
    category: 'transitions',
    tags: ['layout', 'accordion', 'scheduler', 'list', 'entry-exit'],
    dependencies: ['react-native-reanimated'],
    component: Scheduler,
    sourceCode: `// Layout Transitions for fluid reflow
<Animated.View 
  layout={LinearTransition.springify().damping(15)}
  entering={FadeInUp.duration(300)}
  exiting={FadeOutDown.duration(250)}
>
  <TimeSlotRow />
</Animated.View>`,
  },

  {
    id: 'pexels-wallpaper',
    title: 'Pexels Wallpaper Carousel',
    description:
      'A high-fidelity wallpaper browser with parallax depth and rotational tilting. Features a synchronized backdrop cross-fade and real-time data fetching via TanStack Query.',
    difficulty: 'advanced',
    category: 'carousels',
    tags: ['carousel', 'parallax', 'api', 'query', 'backdrop', 'depth'],
    dependencies: [
      'react-native-reanimated',
      '@tanstack/react-query',
    ],
    component: PexelsWallpaper,
    sourceCode: `// Parallax Image Shift
const animatedImageStyle = useAnimatedStyle(() => {
  const translateX = interpolate(
    scrollX.value,
    [cardPosition - SNAP, cardPosition, cardPosition + SNAP],
    [-width * 0.15, 0, width * 0.15]
  );
  return { transform: [{ translateX }, { scale: 1.2 }] };
});

// Structural Card Tilting
const animatedCardStyle = useAnimatedStyle(() => {
  const rotate = interpolate(
    scrollX.value,
    [cardPosition - SNAP, cardPosition, cardPosition + SNAP],
    [15, 0, -15]
  );
  return { transform: [{ rotate: \`\${rotate}deg\` }] };
});`,
  },

  {
    id: 'onboarding-flow',
    title: 'Onboarding Flow',
    description:
      'A multi-step onboarding sequence with synchronized pagination dots. Buttons and text elements use layout transitions to reflow naturally as steps progress.',
    difficulty: 'beginner',
    category: 'transitions',
    tags: ['onboarding', 'pagination', 'layout', 'spring', 'dots'],
    dependencies: ['react-native-reanimated'],
    component: Onboarding,
    sourceCode: `// Synchronized Pagination Dots
const animation = useDerivedValue(() => {
  return withSpring(selectedIndex, SPRINGS.snappy);
});

// Dot color interpolation
const bgColor = interpolateColor(
  animation.value,
  [index - 1, index, index + 1],
  [INACTIVE, ACTIVE, INACTIVE]
);`,
  },

  {
    id: 'tiktok-messages',
    title: 'TikTok Messages List',
    description:
      'A high-performance message stream with vertical layout transitions. Older messages automatically fade and scale down as new ones enter, maintaining a focused visual hierarchy.',
    difficulty: 'intermediate',
    category: 'transitions',
    tags: ['list', 'messages', 'tiktok', 'layout', 'fading', 'scaling'],
    dependencies: ['react-native-reanimated'],
    component: TikTokMessages,
    sourceCode: `// Synchronized Scaling & Fading
const animatedStyle = useAnimatedStyle(() => {
  const opacity = interpolate(index, [0, 1], [1, 0.85]);
  const scale = interpolate(index, [0, 1], [1, 0.95]);
  return { opacity, transform: [{ scale }] };
});

// Layout Animation
<Animated.FlatList 
  itemLayoutAnimation={LinearTransition.springify()} 
/>`,
  },

  {
    id: 'perplexity-carousel',
    title: 'Perplexity Search Carousel',
    description:
      'A vertical snapping carousel inspired by Perplexity. Items scale up and reach full opacity only when perfectly centered, creating a focused selection experience.',
    difficulty: 'intermediate',
    category: 'carousels',
    tags: ['carousel', 'vertical', 'snapping', 'center-focused', 'perplexity'],
    dependencies: ['react-native-reanimated'],
    component: PerplexityCarousel,
    sourceCode: `// Center-focused Interpolation
const animatedStyle = useAnimatedStyle(() => {
  const scale = interpolate(
    scrollY.value,
    inputRange,
    [0.85, 1, 0.85],
    Extrapolation.CLAMP
  );
  const opacity = interpolate(
    scrollY.value,
    inputRange,
    [0.3, 1, 0.3],
    Extrapolation.CLAMP
  );
  return { opacity, transform: [{ scale }] };
});`,
  },

  {
    id: 'availability-shuffles',
    title: 'Availability Shuffles',
    description:
      'A dynamic availability indicator with overlapping tiles. Uses layout transitions to reflow images and text as search results load, featuring a physics-driven shuffle effect.',
    difficulty: 'intermediate',
    category: 'transitions',
    tags: ['shuffles', 'availability', 'layout', 'spring', 'skeleton'],
    dependencies: ['react-native-reanimated'],
    component: AvailabilityAnimation,
    sourceCode: `// Overlapping Tiles with Layout Transitions
<Animated.View
  entering={FadeInRight.delay(index * 100).springify()}
  layout={LinearTransition.springify().damping(15)}
  style={[
    styles.imageWrapper,
    { marginLeft: index === 0 ? 0 : -20 }
  ]}
/>`,
  },

  {
    id: 'animated-tabs',
    title: 'Animated Tab Bar',
    description:
      'A fluid tab bar with expanding active states. Features icon scaling, sliding labels with enter/exit transitions, and notification badges.',
    difficulty: 'beginner',
    category: 'transitions',
    tags: ['tabs', 'navigation', 'layout', 'badge', 'sliding'],
    dependencies: ['react-native-reanimated', 'lucide-react-native'],
    component: AnimatedTabs,
    sourceCode: `// Active Tab Transition
<AnimatedPressable
  style={[styles.tab, isActive && styles.tabActive]}
>
  {/* Icon Scaling */}
  <Animated.View style={animatedIconStyle}>
    <Icon color={isActive ? '#fff' : '#888'} />
  </Animated.View>

  {/* Label Sliding */}
  {isActive && (
    <Animated.Text
      entering={FadeIn.duration(200)}
      exiting={FadeOut.duration(150)}
    >
      {tab.label}
    </Animated.Text>
  )}
</AnimatedPressable>`,
  },

  {
    id: 'animated-ticker',
    title: 'Animated Currency Ticker',
    description:
      'A vertical scrolling digit ticker for financial and data dashboards. Features tabular-num alignment and automatic font-size scaling to fit the layout width.',
    difficulty: 'intermediate',
    category: 'transitions',
    tags: ['ticker', 'finance', 'numbers', 'scrolling', 'tabular-nums'],
    dependencies: ['react-native-reanimated'],
    component: AnimatedTicker,
    sourceCode: `// Vertical Digit Scroll
const animatedStyle = useAnimatedStyle(() => ({
  transform: [{ 
    translateY: withTiming(-(fontSize * 1.1) * number) 
  }]
}));

// Tabular Numbers for alignment
<Tick style={{ fontVariant: ['tabular-nums'] }}>
  {num}
</Tick>`,
  },

  {
    id: 'leaderboard-bars',
    title: 'Animated Leaderboard',
    description:
      'A staggered bar chart with profile avatars. Features a two-phase animation where avatars enter first, followed by a synchronized spring expansion of the scores.',
    difficulty: 'intermediate',
    category: 'transitions',
    tags: ['leaderboard', 'charts', 'staggered', 'spring', 'avatars'],
    dependencies: ['react-native-reanimated'],
    component: Leaderboard,
    sourceCode: `// Staggered Bar Expansion
const barStyle = useAnimatedStyle(() => {
  const height = interpolate(expand.value, [0, 1], [MIN, TARGET]);
  const backgroundColor = interpolateColor(
    expand.value, [0, 1], [GRAY, IS_FIRST ? GOLD : GRAY]
  );
  return { height, backgroundColor };
});

// Entrance Callback
entering={FadeInRight.withCallback((finished) => {
  if (finished) runOnJS(onFinish)();
})}`,
  },

  {
    id: 'pin-unlock',
    title: 'Pin Unlock Interface',
    description:
      'A reactive pin entry screen with jumping dot indicators. Features a clean dialpad and spring-driven animations for each digit entered.',
    difficulty: 'beginner',
    category: 'gestures',
    tags: ['pin', 'unlock', 'security', 'dots', 'spring', 'dialpad'],
    dependencies: ['react-native-reanimated', '@expo/vector-icons'],
    component: PinUnlock,
    sourceCode: `// Jumping Pin Dots
const animatedStyle = useAnimatedStyle(() => ({
  width: size.value,
  height: size.value,
  backgroundColor: isSelected ? color : \`\${color}66\`,
  transform: [{ translateY: translateY.value }],
}));

// Spring Transitions
size.value = withSpring(isSelected ? ACTIVE : INACTIVE);
translateY.value = withSpring(isSelected ? -10 : 0);`,
  },
  {
    id: 'liquid-onboarding',
    title: 'Liquid Onboarding',
    description:
      'A beautiful backdrop liquid color morphing onboarding carousel. Features rotating, shifting shapes, dynamic dot indicators, and full UI-thread Reanimated v4 integration.',
    difficulty: 'advanced',
    category: 'transitions',
    tags: ['onboarding', 'carousel', 'liquid', 'backdrop', 'interpolations'],
    dependencies: ['react-native-reanimated', 'expo-image'],
    component: LiquidOnboarding,
    sourceCode: `// Backdrop Background Interpolation
const backdropStyle = useAnimatedStyle(() => {
  const backgroundColor = interpolateColor(
    scrollX.value,
    bgs.map((_, i) => i * width),
    bgs
  );
  return { backgroundColor };
});

// Dynamic Shifting Square
const animatedStyle = useAnimatedStyle(() => {
  return {
    transform: [
      { rotate: rotate.value },
      { translateX: translateX.value },
    ],
  };
});`,
  },
  {
    id: 'zara-carousel',
    title: 'Zara Loafers Carousel',
    description:
      'A luxury Zara-inspired vertical image detail carousel with overlay indicator and slide-up bottom sheet details. Fully integrated with Reanimated v4 and @gorhom/bottom-sheet.',
    difficulty: 'intermediate',
    category: 'carousels',
    tags: ['carousel', 'bottom-sheet', 'vertical', 'indicator', 'clothing', 'retail'],
    dependencies: ['react-native-reanimated', '@gorhom/bottom-sheet', 'expo-image'],
    component: ZaraCarousel,
    sourceCode: `// Scroll Offset Tracker
const scrollY = useSharedValue(0);
const scrollHandler = useAnimatedScrollHandler({
  onScroll: (event) => {
    scrollY.value = event.contentOffset.y;
  },
});

// Vertical Indicator Pill Translation
const indicatorStyle = useAnimatedStyle(() => {
  const translateY = (scrollY.value / ITEM_HEIGHT) * DOT_INDICATOR_SIZE;
  return {
    transform: [{ translateY }],
  };
});`,
  },
  {
    id: 'volkswagen-cars',
    title: 'Volkswagen Shared Transition',
    description:
      'A beautiful Volkswagen cars showcase with absolute detail overlays, dynamic color matching backgrounds, and staggered spring entrances.',
    difficulty: 'advanced',
    category: 'transitions',
    tags: ['shared-element', 'transitions', 'details', 'stagger', 'cars', 'automotive'],
    dependencies: ['react-native-reanimated', 'expo-image', 'lucide-react-native'],
    component: VolkswagenCars,
    sourceCode: `// Detail Entrance Interpolations
const overlayStyle = useAnimatedStyle(() => {
  const opacity = interpolate(transitionProgress.value, [0, 0.1, 1], [0, 1, 1]);
  const scale = interpolate(transitionProgress.value, [0, 1], [0.95, 1]);
  return {
    opacity,
    transform: [{ scale }],
    backgroundColor: detailBgColor.value,
  };
});`,
  },
  {
    id: 'dynamic-scroll-list',
    title: 'Dynamic Scroll FlatList',
    description:
      'An interactive horizontal items list utilizing standard FlatList.scrollToIndex and declarative Moti state animations.',
    difficulty: 'intermediate',
    category: 'transitions',
    tags: ['scroll', 'flatlist', 'moti', 'list', 'navigation'],
    dependencies: ['moti', '@faker-js/faker'],
    component: DynamicScrollList,
    sourceCode: `// Imperative Scroll Navigation
listRef.current?.scrollToIndex({
  index,
  animated: true,
  viewPosition,
  viewOffset,
});

// Declarative MotiView active-state transitions
<MotiView
  animate={{
    backgroundColor: isActive ? item.color : 'rgba(255, 255, 255, 0.08)',
    scale: isActive ? 1.05 : 0.95,
  }}
  transition={{
    type: 'timing',
    duration: 400,
  }}
/>`,
  },
  {
    id: 'apple-stocks-ticker',
    title: 'Apple Stocks Ticker',
    description:
      'A vertical crypto list that morphs into a horizontal infinite marquee ticker as a bottom sheet is dragged upward — a pixel-perfect recreation of the Apple Stocks app handoff transition.',
    difficulty: 'advanced',
    category: 'transitions',
    tags: ['stocks', 'ticker', 'marquee', 'bottom-sheet', 'morph', 'crypto', 'finance', 'apple'],
    dependencies: ['react-native-reanimated', '@gorhom/bottom-sheet', '@animatereactnative/marquee', '@faker-js/faker'],
    component: AppleStocksTicker,
    sourceCode: `// Sheet progress drives the entire animation
const animatedIndex = useSharedValue(0);

// Each row converges to a horizontal strip
const rStyle = useAnimatedStyle(() => ({
  transform: [
    { translateY: interpolate(progress.value, [0,1], [0, -(index * ITEM_HEIGHT)], CLAMP) },
    { translateX: interpolate(progress.value, [0,1], [0, targetX], CLAMP) },
    { scale: interpolate(progress.value, [0,1], [1, 0.72]) },
  ],
}));

// Crossfade static list → infinite Marquee at 82% progress
const rMarquee = useAnimatedStyle(() => ({
  opacity: interpolate(progress.value, [0.82, 1], [0, 1], CLAMP),
}));`,
  },
  {
    id: 'split-button',
    title: 'Split Button',
    description:
      'A morphing button that splits into two independent actions. Width, opacity, and background color animate in sync via withTiming — driven by a PressableScale tap gesture.',
    difficulty: 'intermediate',
    category: 'gestures',
    tags: ['button', 'split', 'morph', 'gesture', 'pressable', 'animation', 'withTiming'],
    dependencies: ['react-native-reanimated', 'react-native-gesture-handler'],
    component: SplitButton,
    sourceCode: `// Width morphs between full and half
const rMainButtonStyle = useAnimatedStyle(() => ({
  width: withTiming(splitted ? halfWidth : fullWidth),
  marginLeft: withTiming(splitted ? gap : 0),
  backgroundColor: withTiming(
    splitted ? rightAction.backgroundColor : mainAction.backgroundColor
  ),
}), [splitted]);

// PressableScale — UI-thread tap gesture with scale feedback
const gesture = Gesture.Tap()
  .onTouchesDown(() => { scale.value = withTiming(0.93); })
  .onTouchesUp(() => { runOnJS(onPress)(); })
  .onFinalize(() => { scale.value = withTiming(1); });`,
  },
  {
    id: 'cuisine-selector',
    title: 'Cuisine Selector Grid',
    description:
      'A fluid tag-selection grid featuring morphing layout checkboxes. Uses Reanimated spring layout transitions and checkcircle entering/exiting animations to animate spacing and elements smoothly.',
    difficulty: 'beginner',
    category: 'gestures',
    tags: ['checkbox', 'grid', 'morph', 'layout-animations', 'gestures', 'food', 'cuisines'],
    dependencies: ['react-native-reanimated', '@expo/vector-icons'],
    component: CuisineSelector,
    sourceCode: `// Morphing padding and color values
const rContainerStyle = useAnimatedStyle(() => ({
  backgroundColor: withTiming(
    checked ? fadedActiveColor : 'rgba(255, 255, 255, 0.04)',
    TimingConfig
  ),
  borderColor: withTiming(
    checked ? ACTIVE_COLOR : 'rgba(255, 255, 255, 0.08)',
    TimingConfig
  ),
  paddingLeft: 20,
  paddingRight: withTiming(checked ? 14 : 20, TimingConfig),
}));

// Automatic layout transitions for sibling grid items
<Animated.View
  layout={LinearTransition.springify().mass(0.7).damping(12)}
  style={[styles.checkboxContainer, rContainerStyle]}
/>`,
  },
  {
    id: 'range-slider',
    title: 'Range Slider Dual Thumb',
    description:
      'A high-performance dual-thumb price filter slider built with Reanimated and Gesture Handler. Uses whitelisted native text props on AnimatedTextInput to animate value bubbles directly on the UI thread without re-rendering components.',
    difficulty: 'intermediate',
    category: 'gestures',
    tags: ['slider', 'filter', 'price', 'dual-thumb', 'gestures', 'reanimated', 'gesture-handler'],
    dependencies: ['react-native-reanimated', 'react-native-gesture-handler'],
    component: RangeSlider,
    sourceCode: `// Bind animated text values directly to the UI thread
const minLabelProps = useAnimatedProps(() => {
  const val = getValueFromPosition(position.value);
  return { text: \`$\${val}\` };
});

// Gesture recognizers for both thumbs
const pan = Gesture.Pan()
  .onBegin(() => {
    context.value = position.value;
    scale1.value = withTiming(1.25);
    labelOpacity1.value = withTiming(1);
  })
  .onUpdate((e) => {
    let nextPos = context.value + e.translationX;
    position.value = Math.max(0, Math.min(nextPos, position2.value));
  })
  .onEnd(() => {
    scale1.value = withTiming(1);
    labelOpacity1.value = withTiming(0);
    notifyChange();
  });`,
  },
  {
    id: 'onboarding-moti',
    title: 'Staggered Onboarding (Moti)',
    description:
      'A beautiful staggered entry onboarding screen leveraging Motis declarative syntax. Custom spring setups drive the entry of hero artwork, typography, and interactive button.',
    difficulty: 'beginner',
    category: 'transitions',
    tags: ['onboarding', 'moti', 'staggered', 'spring', 'illustration', 'introduction', 'welcome'],
    dependencies: ['moti', 'react-native-reanimated', 'react-native-safe-area-context'],
    component: OnboardingMoti,
    sourceCode: `// Staggered MotiImage entry
<MotiImage
  source={{ uri: illustrationUri }}
  from={{ opacity: 0, translateY: 40, scale: 0.95 }}
  animate={{ opacity: 1, translateY: 0, scale: 1 }}
  transition={{ type: 'spring', damping: 15, delay: 150 }}
/>

// Staggered text content container
<MotiView
  from={{ opacity: 0, translateY: 40 }}
  animate={{ opacity: 1, translateY: 0 }}
  transition={{ type: 'spring', damping: 16, delay: 300 }}
/>`,
  },
  {
    id: 'onboarding-carousel',
    title: 'Parallax Onboarding Carousel',
    description:
      'A multi-step paging onboarding flow with interactive parallax image transforms, dynamic active dot resizing, and animated spring morphing CTA button.',
    difficulty: 'intermediate',
    category: 'transitions',
    tags: ['onboarding', 'flatlist', 'parallax', 'interpolation', 'paging', 'button-morph'],
    dependencies: ['react-native-reanimated', 'react-native-safe-area-context', '@expo/vector-icons'],
    component: OnboardingCarousel,
    sourceCode: `// Parallax stagger effect based on scroll position
const imageAnimationStyle = useAnimatedStyle(() => {
  const opacityAnimation = interpolate(
    x.value,
    [(index - 1) * SCREEN_WIDTH, index * SCREEN_WIDTH, (index + 1) * SCREEN_WIDTH],
    [0, 1, 0],
    Extrapolation.CLAMP
  );
  const translateYAnimation = interpolate(
    x.value,
    [(index - 1) * SCREEN_WIDTH, index * SCREEN_WIDTH, (index + 1) * SCREEN_WIDTH],
    [80, 0, 80],
    Extrapolation.CLAMP
  );
  return {
    opacity: opacityAnimation,
    transform: [{ translateY: translateYAnimation }, { scale: scaleAnimation }],
  };
});

// Custom Morphing Button (Circle with Arrow -> Capsule with Get Started text)
const buttonAnimationStyle = useAnimatedStyle(() => {
  const isLast = flatListIndex.value === dataLength - 1;
  return {
    width: isLast ? withSpring(150) : withSpring(64),
    height: 64,
  };
});`,
  },
  {
    id: 'fab-collection',
    title: 'Interactive FAB Presets',
    description:
      'A collection of 4 distinct animated Floating Action Button menu paradigms. Showcases vertical spreading, horizontal label extensions, fan-out, and elastic scale morphing driven by Reanimated springs and Lucide vector icons.',
    difficulty: 'advanced',
    category: 'gestures',
    tags: ['fab', 'floating-action-button', 'presets', 'springs', 'stagger', 'menu', 'morphing'],
    dependencies: ['react-native-reanimated', 'lucide-react-native', 'react-native-safe-area-context'],
    component: FabCollection,
    sourceCode: `// Type 4: Elastic Morphing Layout (Floating Action Button -> Full Menu Card)
const handlePress = () => {
  if (!isOpen.value) {
    width.value = withSpring(220, { damping: 15 });
    height.value = withSpring(260, { damping: 15 });
    borderRadius.value = withSpring(24, { damping: 15 });
    isOpen.value = true;
  } else {
    width.value = withTiming(60);
    height.value = withTiming(60);
    borderRadius.value = withTiming(30);
    isOpen.value = false;
  }
};

const animatedStyle = useAnimatedStyle(() => ({
  width: width.value,
  height: height.value,
  borderRadius: borderRadius.value,
}));`,
  },
  {
    id: 'lottie-showcase',
    title: 'Lottie Motion Studio',
    description:
      'A premium showcase for high-fidelity vector animation paradigms. Renders an offline-capable detailed Character Eating Ramen and a remotely loaded Tennis Robot. Integrates speed factors, loops, play controls, haptics, and telemetry diagnostics.',
    difficulty: 'advanced',
    category: 'transitions',
    tags: ['lottie', 'vector', 'telemetry', 'haptics', 'player', 'controls'],
    dependencies: ['lottie-react-native', 'expo-haptics', 'lucide-react-native', 'react-native-reanimated'],
    component: LottieShowcase,
    sourceCode: `// Dual Preset Telemetry Lottie Controller
const [activePreset, setActivePreset] = useState<'ramen' | 'tennis'>('ramen');
const [isPlaying, setIsPlaying] = useState(true);
const [speed, setSpeed] = useState(1);

const currentPreset = PRESETS[activePreset];

<LottieView
  ref={lottieRef}
  source={currentPreset.source}
  autoPlay={isPlaying}
  loop={loop}
  speed={speed}
/>`,
  },
  //   {
  //     id: 'three-d-onboarding',
  //     title: '3D Distorted Onboarding',
  //     description:
  //       'An immersive multi-slide onboarding carousel featuring a 3D distorted sphere drawn dynamically in GPU using React Three Fiber. Incorporates real-time color interpolation on swipe, spring-based button morphs, and fluid layout transitions.',
  //     difficulty: 'advanced',
  //     category: 'transitions',
  //     tags: ['3d', 'three-js', 'canvas', 'mesh-distortion', 'onboarding', 'interpolation'],
  //     dependencies: ['three', '@react-three/fiber', '@react-three/drei', 'r3f-native-orbitcontrols', 'react-native-reanimated'],
  //     component: ThreeDOnboarding,
  //     sourceCode: `// 3D Distorted Mesh color interpolation inside useFrame
  // useFrame(() => {
  //   const backgroundColor = interpolateColor(
  //     x.value,
  //     [0, SCREEN_WIDTH, 2 * SCREEN_WIDTH],
  //     ['#109a78', '#1e2169', '#F15937']
  //   );
  //   const material = meshRef.current.material as MeshStandardMaterial;
  //   material.color.set(backgroundColor);
  // });`,
  //   },
  {
    id: 'shared-element-demo',
    title: 'Shared Element Transition',
    description:
      'A native-grade Shared Element Transition screen showcasing elastic beach-card expansions. Features smooth cross-screen morphs of hero images driven natively by Reanimated 3 sharedTransitionTag props across standard react-navigation layers.',
    difficulty: 'intermediate',
    category: 'transitions',
    tags: ['shared-element', 'transitions', 'cross-screen', 'card-expansion', 'springs'],
    dependencies: ['@react-navigation/native', '@react-navigation/native-stack', 'react-native-reanimated', 'lucide-react-native'],
    component: SharedElementDemo,
    sourceCode: `// Shared transition tag morphs image across screens elastically
<Animated.Image
  sharedTransitionTag={item.name}
  source={{ uri: item.image }}
/>`,
  },
  {
    id: 'skia-donut-chart',
    title: 'Skia Segmented Donut Chart',
    description:
      'A high-performance Fintech investment dashboard displaying segmented donut charts rendered completely in GPU using Shopify React Native Skia. Features real-time asset rebalancing, fluid segment timing interpolations, and live total cost updates.',
    difficulty: 'advanced',
    category: 'transitions',
    tags: ['skia', 'canvas', 'charts', 'donut', 'timing', 'interpolation', 'fintech'],
    dependencies: ['@shopify/react-native-skia', 'react-native-reanimated', 'react-native-safe-area-context', 'lucide-react-native'],
    component: SkiaDonutChart,
    sourceCode: `// Shopify Skia dynamic Path rendering segment start and end offsets
<Path
  path={path}
  color={color}
  style="stroke"
  strokeWidth={strokeWidth}
  start={start}
  end={end}
/>`,
  },
  {
    id: 'skia-circular-progress',
    title: 'Skia Savings Progress Gauge',
    description:
      'An elegant savings progress meter rendered in GPU using Shopify React Native Skia. Features glowing electric paths, responsive percentage text interpolation using SpaceMono fonts, and real-time spring deposit simulations.',
    difficulty: 'beginner',
    category: 'transitions',
    tags: ['skia', 'progress', 'circle', 'timing', 'interpolation', 'fintech'],
    dependencies: ['@shopify/react-native-skia', 'react-native-reanimated', 'react-native-safe-area-context', 'lucide-react-native'],
    component: SkiaCircularProgress,
    sourceCode: `// Shopify Skia dynamic Path rendering gauge start and end offsets
<Path
  path={path}
  strokeWidth={strokeWidth}
  color="#C2ECFF"
  style="stroke"
  start={0}
  end={end}
/>`,
  },
  {
    id: 'disney-carousel',
    title: 'Disney Movie Showcase',
    description:
      'An elegant movie slideshow matching Disney+ UX. Features high-fidelity crossfades on backdrop imagery, custom title logo transformations, and metadata text animations synced elastically with a continuous autoplaying horizontal reel.',
    difficulty: 'intermediate',
    category: 'carousels',
    tags: ['carousel', 'disney', 'fade', 'parallax', 'timing', 'slider'],
    dependencies: ['react-native-reanimated', 'expo-linear-gradient'],
    component: DisneyCarousel,
    sourceCode: `// Dynamic crossfade backdrop opacity based on horizontal scroll offset
const animatedStyle = useAnimatedStyle(() => {
  const opacityAnim = interpolate(
    x.value,
    [(index - 1) * width, index * width, (index + 1) * width],
    [-0.6, 1, -0.6],
    Extrapolation.CLAMP
  );
  return { opacity: opacityAnim };
});`,
  },
  {
    id: 'card-swipe-demo',
    title: 'Card Swipe Screen',
    description:
      'A luxury, interactive card swiping interface showcasing credit card stack cycles and transaction lists. Features elastic UI-thread rotations on drag and dynamic merchant category colorations using vector Lucide icons.',
    difficulty: 'advanced',
    category: 'gestures',
    tags: ['cards', 'gestures', 'swipe', 'stack', 'lucide', 'rotations'],
    dependencies: ['react-native-reanimated', 'react-native-gesture-handler', 'lucide-react-native', 'react-native-safe-area-context'],
    component: CardSwipeDemo,
    sourceCode: `// Elastic UI-thread rotation on drag using Gesture Pan
const pan = Gesture.Pan()
  .onUpdate(e => {
    translateX.value = e.translationX;
    animatedValue.value = interpolate(
      Math.abs(e.translationX),
      [0, width],
      [index, index + 1]
    );
  })
  .onEnd(e => {
    translateX.value = withTiming(width * direction.value, {duration: 300});
  });`,
  },
  {
    id: 'custom-drawer-demo',
    title: 'Custom Drawer Navigation',
    description:
      'A Telegram-inspired chat UI with a bespoke animated drawer. Uses Reanimated-driven 3D perspective transforms (scale, translateX, rotateY) on the main screen panel to reveal the nav drawer, with a full nested stack navigator.',
    difficulty: 'intermediate',
    category: 'gestures',
    tags: ['drawer', 'navigation', 'reanimated', 'perspective', 'stack', '3d'],
    dependencies: ['react-native-reanimated', 'react-native-safe-area-context', '@react-navigation/native-stack'],
    component: CustomDrawerDemo,
    sourceCode: `// 3D perspective push when drawer opens
const animatedStyle = useAnimatedStyle(() => {
  const rotateY = interpolate(progress.value, [0, 1], [0, -15], Extrapolation.CLAMP);
  return {
    transform: [
      {scale: active.value ? withTiming(0.8) : withTiming(1)},
      {translateX: active.value ? withSpring(240) : withTiming(0)},
      {rotateY: \`\${rotateY}deg\`},
    ],
    borderRadius: active.value ? withTiming(28) : withTiming(0),
  };
});`,
  },

  {
    id: 'wallet-provisioning',
    title: 'Wallet Card Provisioning',
    description:
      'Apple Wallet "Adding Card" particle dissolve effect. 350 Skia particles shimmer on the UI thread via useFrameCallback, then dissolve in a staggered wave as the card fades in beneath. Transitions to an NFC tap screen with a pulsing illustration.',
    difficulty: 'advanced',
    category: 'transitions',
    tags: ['skia', 'particles', 'dissolve', 'wallet', 'apple', 'sequence', 'nfc'],
    dependencies: ['react-native-reanimated', '@shopify/react-native-skia'],
    component: WalletProvisioningDemo,
    sourceCode: `// All particle math runs in a useFrameCallback worklet — UI thread only
useFrameCallback((info) => {
  'worklet';
  clock.value = info.timestamp ?? 0;
});

// Dissolve particles with a staggered wave by x-position
dissolve.value = withTiming(1, { duration: 2000, easing: Easing.inOut(Easing.quad) });

// Card fade-in beneath the particle layer
cardOpacity.value = withDelay(400, withTiming(1, { duration: 700 }));
cardScale.value   = withDelay(400, withSpring(1, SPRINGS.smooth));

// Skia particle: per-frame shimmer + staggered fall
const animProps = useAnimatedProps(() => {
  'worklet';
  const shimmer  = 0.5 + 0.5 * Math.sin((clock.value / shimSpeed) * Math.PI * 2);
  const stagger  = data.x / CARD_WIDTH;
  const localD   = Math.max(0, Math.min(1, (dissolve.value - stagger * 0.4) / 0.6));
  return {
    cy:      data.y + data.fallDist * localD,
    opacity: (0.3 + shimmer * 0.7) * (1 - localD),
  };
});`,
  },

  {
    id: 'plastic-peel',
    title: 'Wrap & Peel Studio',
    description:
      'Skeuomorphic protective wrap transitions. Switch between: 1) "Plastic Wrap" (peels back glossy wrap with S-curve bending, sliding reflection highlights, and dynamic creases) and 2) "Packing Paper" (2D page-curl math, perpendicular bisector crease, drop shadow, and fold highlights).',
    difficulty: 'advanced',
    category: 'transitions',
    tags: ['skia', 'gestures', 'skeuomorphism', 'page-curl', 'perpendicular-bisector', 'shadows', 'springs'],
    dependencies: ['react-native-reanimated', 'react-native-gesture-handler', '@shopify/react-native-skia', 'lucide-react-native'],
    component: PlasticPeelDemo,
    sourceCode: `// Dynamic Bezier curved edge that bends inward as you drag
const peelPath = useDerivedValue(() => {
  const x = dragX.value;
  const progress = x / CARD_W;
  const lag = 45 * Math.sin(progress * Math.PI);
  
  const path = Skia.Path.Make();
  path.moveTo(CARD_W, 0);
  path.lineTo(x - lag, 0);
  path.cubicTo(
    x - lag + lag * 0.2, CARD_H * 0.25,
    x - lag * 0.1, CARD_H * 0.25,
    x, CARD_H * 0.5
  );
  path.cubicTo(
    x - lag * 0.1, CARD_H * 0.75,
    x - lag + lag * 0.2, CARD_H * 0.75,
    x - lag, CARD_H
  );
  path.lineTo(CARD_W, CARD_H);
  path.close();
  return path;
});

// Reflections translate at 0.4x drag speed to create gloss depth
const startVec = useDerivedValue(() => {
  const rx = dragX.value * 0.4;
  return { x: rx - 60, y: 0 };
});`,
  },
  {
    id: 'adobe-card-flip',
    title: 'Adobe-Style 3D Card Flip',
    description:
      'High-fidelity skeuomorphic card flip featuring 3D perspective transforms, dynamic shadows, scale compensation, parallax depth, and responsive spring physics.',
    difficulty: 'advanced',
    category: 'gestures',
    tags: ['3D', 'perspective', 'shadow', 'skia', 'flip', 'parallax', 'lighting'],
    dependencies: ['react-native-reanimated', 'react-native-gesture-handler', '@shopify/react-native-skia', 'lucide-react-native'],
    component: AdobeCardFlip,
    sourceCode: `// Scale shrinks as the card rotates to create camera depth illusion
const containerStyle = useAnimatedStyle(() => {
  const scale = interpolate(modRot.value, [0, 90, 180], [1, 0.92, 1], Extrapolation.CLAMP);
  return {
    transform: [{ scale }],
  };
});

// Rotate front face 0 to 180
const frontStyle = useAnimatedStyle(() => {
  return {
    transform: [
      { perspective: 1200 },
      { rotateY: \`\${rotation.value}deg\` }
    ],
    backfaceVisibility: 'hidden',
    zIndex: modRot.value < 90 ? 2 : 1,
  };
});`,
  },
  {
    id: 'shared-element-flip',
    title: 'Shared Element 3D Flip',
    description:
      'Cinematic card expansion where selected grid items scale, translate, and flip 3D in-place into detailed modal views, with custom interpolation constraints.',
    difficulty: 'advanced',
    category: 'transitions',
    tags: ['3D', 'shared-element', 'scale-compensation', 'modal', 'flip', 'skia'],
    dependencies: ['react-native-reanimated', 'react-native-gesture-handler', '@shopify/react-native-skia', 'lucide-react-native'],
    component: SharedElementFlip,
    sourceCode: `// Scale card dimensions dynamically on GPU only when rotation is in the back-face range [0.5, 1]
const scaleXVal = interpolate(p, [0, 0.5, 1], [originW.value / CARD_W, originW.value / CARD_W, 1], Extrapolation.CLAMP);
const scaleYVal = interpolate(p, [0, 0.5, 1], [originH.value / CARD_H, originH.value / CARD_H, 1], Extrapolation.CLAMP);

const tx = interpolate(p, [0, 0.5, 1], [deltaX, deltaX, 0], Extrapolation.CLAMP);
const ty = interpolate(p, [0, 0.5, 1], [deltaY, deltaY, 0], Extrapolation.CLAMP);`,
  },
  {
    id: 'book-page-curl',
    title: 'Book Page Curl',
    description:
      'Realistic, physics-driven 10-page book page-turn interaction. Drag the right edge/corner leftward to curl pages, showcasing perpendicular bisector math, Skia clipping masks, GPU mirror reflection matrices, and crease lighting overlays.',
    difficulty: 'advanced',
    category: 'transitions',
    tags: ['page-curl', 'perpendicular-bisector', 'reflection', 'masking', 'skia', 'physics'],
    dependencies: ['react-native-reanimated', 'react-native-gesture-handler', '@shopify/react-native-skia', 'lucide-react-native'],
    component: BookPageCurlAnimation,
    sourceCode: `// 2D Reflection Matrix to map unpeeled page contents to the flap
const reflectionMatrix = useDerivedValue(() => {
  const w = PAGE_W;
  const h = PAGE_H;
  const x = dragX.value;
  const y = dragY.value;
  
  if (x >= w - 1 && y >= h - 1) return [1, 0, 0, 0, 1, 0, 0, 0, 1];
  
  const a = w - x;
  const b = h - y;
  const ab2 = a * a + b * b;
  if (ab2 < 0.01) return [1, 0, 0, 0, 1, 0, 0, 0, 1];
  
  const c = ab2 / 2 + a * x + b * y;
  
  const m00 = 1 - (2 * a * a) / ab2;
  const m01 = -(2 * a * b) / ab2;
  const m02 = (2 * a * c) / ab2;
  
  const m10 = -(2 * a * b) / ab2;
  const m11 = 1 - (2 * b * b) / ab2;
  const m12 = (2 * b * c) / ab2;
  
  return [
    m00, m01, m02,
    m10, m11, m12,
    0,   0,   1
  ];
});`,
  },
  {
    id: 'custom-flatlist',
    title: 'Virtualized FlatList',
    description:
      'High-performance custom virtualized list simulating flatlist windowed rendering. Dynamically computes visible item subsets on the UI thread and dispatches updates cleanly.',
    difficulty: 'intermediate',
    category: 'transitions',
    tags: ['performance', 'virtualization', 'scroll', 'reanimated'],
    dependencies: ['react-native-reanimated'],
    component: CustomFlatList,
    sourceCode: `// High Performance Scroll Handler
const scrollHandler = useAnimatedScrollHandler({
  onScroll: (event) => {
    const y = event.contentOffset.y;
    scrollY.value = y;

    if (viewportHeight === 0) return;

    // Calculate sliding scale indices
    const calcStart = Math.max(0, Math.floor((y - OVERSCAN_BUFFER * ITEM_HEIGHT) / ITEM_HEIGHT));
    const calcEnd = Math.min(MOCK_DATA.length, Math.ceil((y + viewportHeight + OVERSCAN_BUFFER * ITEM_HEIGHT) / ITEM_HEIGHT));

    // Only jump to JS thread if the window range actually shifts
    if (calcStart !== activeStartIndex.value || calcEnd !== activeEndIndex.value) {
      activeStartIndex.value = calcStart;
      activeEndIndex.value = calcEnd;
      runOnJS(setWindowRange)({ startIndex: calcStart, endIndex: calcEnd });
    }
  },
});`,
  },
  {
    id: 'synthwave-space-game',
    title: 'Voidwave Space Game',
    description:
      'Full synthwave spaceship game. Tilt your phone to navigate a spaceship through neon obstacles on a procedural perspective grid. Features gyroscope controls, lives, shield pickups, difficulty scaling, pause/resume, and high score tracking.',
    difficulty: 'advanced',
    category: 'transitions',
    tags: ['game', 'accelerometer', 'sensors', 'skia', 'procedural', 'frame-callback', 'collision'],
    dependencies: ['react-native-reanimated', '@shopify/react-native-skia', 'expo-sensors'],
    component: SynthwaveSpaceGame,
    sourceCode: `// Game loop — pure UI-thread execution at 60fps
useFrameCallback(() => {
  'worklet';
  if (phaseRef.current !== 'playing') return;

  const tiltDelta = accelX.value * -14;
  shipX.value = Math.max(SHIP_W / 2 + 4,
    Math.min(SW - SHIP_W / 2 - 4, shipX.value + tiltDelta));

  // AABB Collision
  for (const o of obstaclesRef.current) {
    o.y += o.speed;
    const hit =
      shipX.value > o.x - SHIP_W / 2 && shipX.value < o.x + o.w + SHIP_W / 2 &&
      shipY.value > o.y - SHIP_H / 2 && shipY.value < o.y + o.h + SHIP_H / 2;
    if (hit && !o.isShield && shieldFrames.value <= 0) {
      runOnJS(jsLoseLife)();
    }
  }
});`,
  },
];

