import React, { useMemo, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  StatusBar,
  ScrollView,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  interpolate,
  Extrapolation,
  SharedValue,
} from 'react-native-reanimated';
import BottomSheet, { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { Marquee } from '@animatereactnative/marquee';
import { faker } from '@faker-js/faker';

const { width, height } = Dimensions.get('window');

// ─── Constants ───────────────────────────────────────────────────────────────
const ITEM_HEIGHT = 64;
const TICKER_ITEM_WIDTH = 130;
const CRYPTO_COLORS = [
  '#F7931A', // BTC orange
  '#627EEA', // ETH purple
  '#26A17B', // USDT green
  '#F3BA2F', // BNB yellow
  '#00AAE4', // XRP blue
  '#9945FF', // SOL purple
  '#2775CA', // USDC blue
  '#00A3FF', // STETH blue
  '#0033AD', // ADA blue
  '#E84142', // AVAX red
];
const CRYPTO_SYMBOLS = ['BTC', 'ETH', 'USDT', 'BNB', 'XRP', 'SOL', 'USDC', 'STETH', 'ADA', 'AVAX'];
const CRYPTO_NAMES = ['Bitcoin', 'Ethereum', 'Tether', 'BNB', 'XRP', 'Solana', 'USD Coin', 'Lido Staked Ether', 'Cardano', 'Avalanche'];

// ─── Fake Data ────────────────────────────────────────────────────────────────
interface CryptoItem {
  id: string;
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  color: string;
  sparkline: number[]; // 12 data points for sparkline
}

const generateCryptoData = (): CryptoItem[] =>
  CRYPTO_SYMBOLS.map((symbol, i) => {
    const price = parseFloat(faker.finance.amount({ min: 0.5, max: 50000, dec: 2 }));
    const change = parseFloat(faker.finance.amount({ min: -500, max: 500, dec: 2 }));
    return {
      id: faker.string.uuid(),
      symbol,
      name: CRYPTO_NAMES[i],
      price,
      change,
      changePercent: parseFloat(((change / price) * 100).toFixed(2)),
      color: CRYPTO_COLORS[i],
      // Generate plausible sparkline data points around the price
      sparkline: Array.from({ length: 12 }, () =>
        price + parseFloat(faker.finance.amount({ min: -price * 0.08, max: price * 0.08, dec: 2 }))
      ),
    };
  });

const CRYPTO_DATA = generateCryptoData();

// ─── Sparkline SVG-less renderer using Views ─────────────────────────────────
const Sparkline = React.memo(({ data, color, width: w, height: h }: {
  data: number[];
  color: string;
  width: number;
  height: number;
}) => {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const segW = w / (data.length - 1);

  return (
    <View style={{ width: w, height: h, overflow: 'hidden' }}>
      {data.slice(0, -1).map((val, i) => {
        const y1 = h - ((val - min) / range) * h;
        const y2 = h - ((data[i + 1] - min) / range) * h;
        const dy = y2 - y1;
        const lineH = Math.max(1.5, Math.abs(dy));
        const topY = Math.min(y1, y2);

        return (
          <View
            key={i}
            style={{
              position: 'absolute',
              left: i * segW,
              top: topY,
              width: segW + 1,
              height: lineH,
              backgroundColor: color,
              opacity: 0.85,
              borderRadius: 1,
            }}
          />
        );
      })}
    </View>
  );
});
Sparkline.displayName = 'Sparkline';

// ─── Individual Crypto Row (morphing list item) ───────────────────────────────
type CryptoRowProps = {
  item: CryptoItem;
  index: number;
  sheetProgress: SharedValue<number>;
  totalItems: number;
};

const CryptoRow = React.memo(({ item, index, sheetProgress, totalItems }: CryptoRowProps) => {
  const isPositive = item.change >= 0;
  const priceColor = isPositive ? '#30D158' : '#FF453A';

  const rContainerStyle = useAnimatedStyle(() => {
    const progress = sheetProgress.value;

    // Each item moves to a horizontal position forming a row
    // Items splay out horizontally — earlier ones move left, later ones stay right
    const targetX = (index - (totalItems - 1) / 2) * TICKER_ITEM_WIDTH;

    const translateX = interpolate(
      progress,
      [0, 1],
      [0, targetX],
      Extrapolation.CLAMP
    );

    // All items converge to the top of the list area
    const translateY = interpolate(
      progress,
      [0, 1],
      [0, -(index * ITEM_HEIGHT)],
      Extrapolation.CLAMP
    );

    const scale = interpolate(
      progress,
      [0, 1],
      [1, 0.72],
      Extrapolation.CLAMP
    );

    return {
      transform: [
        { translateY },
        { translateX },
        { scale },
      ],
    };
  });

  // Sparkline & price change fade out as the sheet rises
  const rChartStyle = useAnimatedStyle(() => ({
    opacity: interpolate(sheetProgress.value, [0, 0.45], [1, 0], Extrapolation.CLAMP),
  }));

  // Name fades out early
  const rNameStyle = useAnimatedStyle(() => ({
    opacity: interpolate(sheetProgress.value, [0, 0.35], [1, 0], Extrapolation.CLAMP),
  }));

  // Price & change compress vertically
  const rPriceStyle = useAnimatedStyle(() => ({
    opacity: interpolate(sheetProgress.value, [0.4, 0.85], [1, 0], Extrapolation.CLAMP),
  }));

  return (
    <Animated.View style={[styles.rowContainer, rContainerStyle]}>
      {/* Left: Icon + Symbol + Name */}
      <View style={styles.rowLeft}>
        <View style={[styles.coinIcon, { backgroundColor: item.color }]}>
          <Text style={styles.coinIconText}>{item.symbol[0]}</Text>
        </View>
        <View>
          <Text style={styles.symbolText}>{item.symbol}</Text>
          <Animated.Text style={[styles.nameText, rNameStyle]}>
            {item.name}
          </Animated.Text>
        </View>
      </View>

      {/* Center: Sparkline chart */}
      <Animated.View style={[styles.chartWrapper, rChartStyle]}>
        <Sparkline
          data={item.sparkline}
          color={priceColor}
          width={80}
          height={32}
        />
      </Animated.View>

      {/* Right: Price + Change */}
      <Animated.View style={[styles.rowRight, rPriceStyle]}>
        <Text style={styles.priceText}>{item.price.toFixed(2)}</Text>
        <Text style={[styles.changeText, { color: priceColor }]}>
          {isPositive ? '+' : ''}{item.change.toFixed(2)}
        </Text>
      </Animated.View>
    </Animated.View>
  );
});
CryptoRow.displayName = 'CryptoRow';

// ─── Marquee mini-item ────────────────────────────────────────────────────────
const MarqueeItem = React.memo(({ item }: { item: CryptoItem }) => {
  const isPositive = item.change >= 0;
  const priceColor = isPositive ? '#30D158' : '#FF453A';

  return (
    <View style={styles.marqueeItem}>
      <View style={[styles.marqueeIcon, { backgroundColor: item.color }]}>
        <Text style={styles.marqueeIconText}>{item.symbol[0]}</Text>
      </View>
      <View style={styles.marqueeTextBlock}>
        <Text style={styles.marqueeSymbol}>{item.symbol}</Text>
        <Text style={styles.marqueePrice}>{item.price.toFixed(2)}</Text>
        <Text style={[styles.marqueeChange, { color: priceColor }]}>
          {isPositive ? '+' : ''}{item.changePercent.toFixed(2)}%
        </Text>
      </View>
    </View>
  );
});
MarqueeItem.displayName = 'MarqueeItem';

// ─── Header Container with list + marquee crossfade ──────────────────────────
type HeaderProps = {
  sheetProgress: SharedValue<number>;
};

const HeaderContainer = React.memo(({ sheetProgress }: HeaderProps) => {
  // Static morphing list fades out in the final stretch of the sheet rise
  const rStaticListStyle = useAnimatedStyle(() => ({
    opacity: interpolate(sheetProgress.value, [0.82, 1], [1, 0], Extrapolation.CLAMP),
  }));

  // Infinite marquee fades in as list fades out
  const rMarqueeStyle = useAnimatedStyle(() => ({
    opacity: interpolate(sheetProgress.value, [0.82, 1], [0, 1], Extrapolation.CLAMP),
  }));

  return (
    <View style={styles.headerContainer}>
      {/* Title area */}
      {/* <View style={styles.titleBlock}>
        <Text style={styles.screenTitle}>Crypto Currencies</Text>
        <Text style={styles.screenDate}>
          {new Date().toLocaleDateString('en-US', {
            day: 'numeric',
            month: 'long',
          })}
        </Text>
      </View> */}

      {/* The morphing vertical list */}
      <Animated.View style={[styles.staticListWrapper, rStaticListStyle]}>
        {CRYPTO_DATA.map((item, index) => (
          <CryptoRow
            key={item.id}
            item={item}
            index={index}
            sheetProgress={sheetProgress}
            totalItems={CRYPTO_DATA.length}
          />
        ))}
      </Animated.View>

      {/* The infinite marquee crossfaded on top */}
      <Animated.View style={[styles.marqueeWrapper, rMarqueeStyle]} pointerEvents="none">
        <Marquee speed={0.6} direction="horizontal">
          <View style={styles.marqueeRow}>
            {CRYPTO_DATA.map((item) => (
              <MarqueeItem key={item.id} item={item} />
            ))}
          </View>
        </Marquee>
      </Animated.View>
    </View>
  );
});
HeaderContainer.displayName = 'HeaderContainer';

// ─── News Placeholder inside BottomSheet ──────────────────────────────────────
const NewsItem = React.memo(({ index }: { index: number }) => (
  <View style={styles.newsCard}>
    <View style={styles.newsImagePlaceholder} />
    <View style={styles.newsContent}>
      <Text style={styles.newsSource}>{faker.company.name()}</Text>
      <Text style={styles.newsHeadline} numberOfLines={2}>
        {faker.lorem.sentence({ min: 6, max: 12 })}
      </Text>
      <Text style={styles.newsTime}>{index + 1}h ago</Text>
    </View>
  </View>
));
NewsItem.displayName = 'NewsItem';

const NEWS_DATA = Array.from({ length: 8 }, (_, i) => i);

// ─── Root Component ───────────────────────────────────────────────────────────
export default function AppleStocksTicker() {
  // animatedIndex goes from -1 (closed) → 0 (first snap) → 1 (second snap)
  // We map it to 0→1 progress for our interpolations
  const animatedIndex = useSharedValue<number>(0);

  // Normalize: snap index 0 = 0 progress, snap index 1 = 1 progress
  const sheetProgress = animatedIndex as SharedValue<number>;

  const snapPoints = useMemo(() => ['28%', '86%'], []);

  const renderBackdrop = useCallback(() => null, []);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      {/* The morphing header sits below the bottom sheet */}
      <HeaderContainer sheetProgress={sheetProgress} />

      {/* Bottom Sheet */}
      <BottomSheet
        index={0}
        snapPoints={snapPoints}
        animatedIndex={animatedIndex}
        backgroundStyle={styles.sheetBackground}
        handleIndicatorStyle={styles.sheetHandle}
        backdropComponent={renderBackdrop}
        style={styles.sheet}
      >
        <BottomSheetScrollView
          contentContainerStyle={styles.sheetContent}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.sheetTitle}>News</Text>
          {NEWS_DATA.map((i) => (
            <NewsItem key={i} index={i} />
          ))}
        </BottomSheetScrollView>
      </BottomSheet>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#000000',
  },

  // ── Header ──
  headerContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: height * 0.72,
    paddingTop: 52,
    overflow: 'hidden',
  },
  titleBlock: {
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  screenTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  screenDate: {
    fontSize: 15,
    color: '#8E8E93',
    marginTop: 2,
  },

  // ── Static morphing list ──
  staticListWrapper: {
    flex: 1,
    paddingHorizontal: 20,
  },
  rowContainer: {
    height: ITEM_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    width: 110,
    gap: 10,
  },
  coinIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coinIconText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '900',
  },
  symbolText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  nameText: {
    color: '#8E8E93',
    fontSize: 12,
    marginTop: 1,
  },
  chartWrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowRight: {
    width: 90,
    alignItems: 'flex-end',
  },
  priceText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  changeText: {
    fontSize: 13,
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
    marginTop: 1,
  },

  // ── Marquee ticker ──
  marqueeWrapper: {
    position: 'absolute',
    top: 60,
    left: 0,
    right: 0,
    height: 64,
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  marqueeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  marqueeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 28,
    gap: 8,
  },
  marqueeIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  marqueeIconText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '900',
  },
  marqueeTextBlock: {
    gap: 1,
  },
  marqueeSymbol: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  marqueePrice: {
    color: '#EBEBF5',
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  marqueeChange: {
    fontSize: 11,
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
  },

  // ── Bottom Sheet ──
  sheet: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 20,
  },
  sheetBackground: {
    backgroundColor: '#1C1C1E',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  sheetHandle: {
    backgroundColor: '#48484A',
    width: 36,
  },
  sheetContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  sheetTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 20,
    letterSpacing: -0.5,
  },
  newsCard: {
    flexDirection: 'row',
    backgroundColor: '#2C2C2E',
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 12,
    height: 96,
  },
  newsImagePlaceholder: {
    width: 96,
    height: '100%',
    backgroundColor: '#3A3A3C',
  },
  newsContent: {
    flex: 1,
    padding: 12,
    justifyContent: 'space-between',
  },
  newsSource: {
    fontSize: 11,
    color: '#8E8E93',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  newsHeadline: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '600',
    lineHeight: 19,
  },
  newsTime: {
    fontSize: 12,
    color: '#636366',
  },
});
