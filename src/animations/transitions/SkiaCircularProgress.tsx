import React, { useState, useEffect, memo } from 'react';
import { StyleSheet, View, Text, Pressable, StatusBar } from 'react-native';
import Animated, {
  useSharedValue,
  useDerivedValue,
  withTiming,
  SharedValue,
  FadeInDown,
} from 'react-native-reanimated';
import { Canvas, Path, SkFont, Skia, Text as SkiaText, useFont } from '@shopify/react-native-skia';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Target, TrendingUp, RefreshCw, Zap } from 'lucide-react-native';

// ─── Utilities ──────────────────────────────────────────────────────────────
export function calculatePercentage(randomValue: number, maxValue: number): number {
  return Math.round((randomValue / maxValue) * 100);
}

export function formatNumberWithCommas(number: number): string {
  return number.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function generateRandomNumber(maxValue: number): number {
  const randomMultiplier = Math.floor(Math.random() * (maxValue / 1000 + 1));
  return randomMultiplier * 1000;
}

// ─── Circular Progress Gauge Component ─────────────────────────────────────────
type CircularProgressBarProps = {
  strokeWidth: number;
  radius: number;
  percentage: SharedValue<number>;
  end: SharedValue<number>;
  font: SkFont;
};

const CircularProgressBar: React.FC<CircularProgressBarProps> = memo(({
  radius,
  strokeWidth,
  percentage,
  end,
  font,
}) => {
  const innerRadius = radius - strokeWidth / 2;

  const path = Skia.Path.Make();
  path.addCircle(radius, radius, innerRadius);

  const targetText = useDerivedValue(() => {
    return `${Math.round(percentage.value)}%`;
  });

  const fontSize = font.measureText('00%');

  const textX = useDerivedValue(() => {
    const _fontSize = font.measureText(targetText.value);
    return radius - _fontSize.width / 2;
  });

  return (
    <View style={{ width: radius * 2, height: radius * 2 }}>
      <Canvas style={styles.canvasContainer}>
        {/* Base tracker circle underlay */}
        <Path
          path={path}
          strokeWidth={strokeWidth}
          color="#23232C"
          style="stroke"
          strokeJoin="round"
          strokeCap="round"
          start={0}
          end={1}
        />
        {/* Glowing animated progress path */}
        <Path
          path={path}
          strokeWidth={strokeWidth}
          color="#C2ECFF"
          style="stroke"
          strokeJoin="round"
          strokeCap="round"
          start={0}
          end={end}
        />
        {/* Inner percentage string */}
        <SkiaText
          x={textX}
          y={radius + fontSize.height / 2}
          text={targetText}
          font={font}
          color="white"
        />
      </Canvas>
    </View>
  );
});

// ─── Main Screen Component ───────────────────────────────────────────────────
const RADIUS = 110;
const STROKE_WIDTH = 22;
const GOALS = 100000;

const SkiaCircularProgress: React.FC = () => {
  const percentage = useSharedValue(0);
  const [balance, setBalance] = useState(0);
  const end = useSharedValue(0);
  const inset = useSafeAreaInsets();

  // Pre-load custom typography SpaceMono font
  const font = useFont(require('../../../assets/fonts/SpaceMono-Regular.ttf'), 48);

  const handlePress = () => {
    const generateRandomValue = generateRandomNumber(GOALS);
    const generatePercentage = calculatePercentage(generateRandomValue, GOALS);
    
    setBalance(generateRandomValue);
    percentage.value = withTiming(generatePercentage, { duration: 1000 });
    end.value = withTiming(generatePercentage / 100, { duration: 1000 });
  };

  // Pre-fill metrics on mount
  useEffect(() => {
    if (font) {
      handlePress();
    }
  }, [font]);

  if (!font) {
    return (
      <View className="flex-1 bg-zinc-950 items-center justify-center">
        <Text className="text-zinc-500 text-sm font-bold">Loading Engine Fonts...</Text>
      </View>
    );
  }

  return (
    <View style={styles.rootWrapper} className="bg-zinc-950 flex-1">
      <StatusBar barStyle="light-content" />

      {/* Header section */}
      <View style={{ paddingTop: inset.top || 16 }} className="px-6 pb-2">
        <View className="flex-row items-center justify-between">
          <View>
            <Text className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-0.5">Fintech Hub</Text>
            <Text className="text-white text-2xl font-black tracking-tight">Active Savings Goal</Text>
          </View>
          <View className="w-10 h-10 bg-zinc-900 border border-zinc-800 rounded-full items-center justify-center">
            <Zap size={18} color="#C2ECFF" fill="#C2ECFF" />
          </View>
        </View>
      </View>

      <View className="flex-1 justify-center px-6">
        <Animated.View 
          entering={FadeInDown.delay(100)}
          className="bg-zinc-900 border border-zinc-800/80 rounded-[36px] p-8 shadow-xl items-center"
        >
          {/* Circular progress canvas */}
          <View style={styles.gaugeContainer}>
            <CircularProgressBar
              radius={RADIUS}
              strokeWidth={STROKE_WIDTH}
              font={font}
              percentage={percentage}
              end={end}
            />
          </View>

          {/* Goal & balance indicators layout grid */}
          <View className="w-full mt-6 space-y-4">
            <View className="flex-row items-center justify-between bg-zinc-950/50 border border-zinc-800/40 px-5 py-4 rounded-2xl">
              <View className="flex-row items-center">
                <TrendingUp size={16} color="#10B981" />
                <Text className="text-zinc-400 text-sm font-bold ml-2">Current Balance</Text>
              </View>
              <Text className="text-white text-lg font-black tracking-tight">${formatNumberWithCommas(balance)}</Text>
            </View>

            <View className="flex-row items-center justify-between bg-zinc-950/50 border border-zinc-800/40 px-5 py-4 rounded-2xl">
              <View className="flex-row items-center">
                <Target size={16} color="#C2ECFF" />
                <Text className="text-zinc-400 text-sm font-bold ml-2">Target Goal</Text>
              </View>
              <Text className="text-white text-lg font-black tracking-tight">${formatNumberWithCommas(GOALS)}</Text>
            </View>
          </View>
        </Animated.View>
      </View>

      {/* Springy Pressable CTA Action Button */}
      <View style={{ marginBottom: inset.bottom || 24 }} className="px-6">
        <Pressable
          onPress={handlePress}
          style={({ pressed }) => [
            styles.actionButton,
            pressed && styles.actionButtonPressed,
          ]}
          className="flex-row items-center justify-center py-5 bg-zinc-900 border border-zinc-800 rounded-3xl active:bg-zinc-800"
        >
          <RefreshCw size={18} color="white" />
          <Text className="text-white text-base font-black ml-2 tracking-tight">Simulate Deposit</Text>
        </Pressable>
      </View>
    </View>
  );
};

export default memo(SkiaCircularProgress);

// ─── Stylesheet ──────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  rootWrapper: {
    flex: 1,
    backgroundColor: '#09090B',
  },
  gaugeContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  canvasContainer: {
    flex: 1,
  },
  actionButton: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 4,
  },
  actionButtonPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
});
