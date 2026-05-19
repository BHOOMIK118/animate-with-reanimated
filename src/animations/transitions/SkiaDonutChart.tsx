import React, {useState, useEffect} from 'react';
import {ScrollView, StyleSheet, Text, View, Pressable} from 'react-native';
import {useSharedValue, withTiming} from 'react-native-reanimated';
import {useFont} from '@shopify/react-native-skia';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {Landmark, RefreshCw} from 'lucide-react-native';

import DonutChart from './SkiaDonutChart/components/DonutChart';
import RenderItem, {ChartItemData} from './SkiaDonutChart/components/RenderItem';
import {calculatePercentage} from './SkiaDonutChart/utils/calculatePercentage';
import {generateRandomNumbers} from './SkiaDonutChart/utils/generateRandomNumbers';

const RADIUS = 140;
const STROKE_WIDTH = 22;
const OUTER_STROKE_WIDTH = 34;
const GAP = 0.035;

const SkiaDonutChart = () => {
  const n = 5;
  const [data, setData] = useState<ChartItemData[]>([]);
  const totalValue = useSharedValue(0);
  const decimals = useSharedValue<number[]>([]);
  const progress = useSharedValue(0);
  const colors = ['#fe769c', '#46a0f8', '#c3f439', '#88dabc', '#e43433'];
  const inset = useSafeAreaInsets();

  const generateData = () => {
    const generateNumbers = generateRandomNumbers(n);
    const total = generateNumbers.reduce(
      (acc, currentValue) => acc + currentValue,
      0,
    );
    const generatePercentages = calculatePercentage(generateNumbers, total);
    const generateDecimals = generatePercentages.map(
      number => Number(number.toFixed(0)) / 100,
    );
    totalValue.value = withTiming(total, {duration: 1000});
    decimals.value = [...generateDecimals];
    progress.value = 0;
    progress.value = withTiming(1, {duration: 1000});

    const arrayOfObjects = generateNumbers.map((value, index) => ({
      value,
      percentage: generatePercentages[index],
      color: colors[index],
    }));

    setData(arrayOfObjects);
  };

  const font = useFont(
    require('../../../assets/fonts/SpaceMono-Regular.ttf'),
    46,
  );
  const smallFont = useFont(
    require('../../../assets/fonts/SpaceMono-Regular.ttf'),
    16,
  );

  useEffect(() => {
    if (font && smallFont) {
      generateData();
    }
  }, [font, smallFont]);

  if (!font || !smallFont) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading fonts...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, {paddingTop: inset.top}]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerLabel}>Fintech Dashboard</Text>
          <Text style={styles.headerTitle}>Investments Overview</Text>
        </View>
        <View style={styles.headerIcon}>
          <Landmark size={18} color="#A1A1AA" />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollPadding}
        showsVerticalScrollIndicator={false}>
        {/* Chart */}
        <View style={styles.chartStage}>
          <View style={styles.chartContainer}>
            <DonutChart
              radius={RADIUS}
              gap={GAP}
              strokeWidth={STROKE_WIDTH}
              outerStrokeWidth={OUTER_STROKE_WIDTH}
              font={font}
              smallFont={smallFont}
              totalValue={totalValue}
              n={n}
              decimals={decimals}
              colors={colors}
              progress={progress}
            />
          </View>
        </View>

        {/* Rebalance button */}
        <View style={styles.buttonRow}>
          <Pressable
            onPress={generateData}
            style={({pressed}) => [
              styles.actionButton,
              pressed && styles.actionButtonPressed,
            ]}>
            <RefreshCw size={16} color="white" />
            <Text style={styles.buttonText}>Rebalance Wallet</Text>
          </Pressable>
        </View>

        {/* Asset list */}
        <View style={styles.listSection}>
          <Text style={styles.listLabel}>Asset Breakdown</Text>
          {data.map((item, index) => (
            <RenderItem item={item} key={index} index={index} />
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

export default SkiaDonutChart;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#09090B',
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#09090B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: '#71717A',
    fontSize: 14,
    fontWeight: 'bold',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  headerLabel: {
    color: '#71717A',
    fontSize: 11,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: 2,
  },
  headerTitle: {
    color: 'white',
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  headerIcon: {
    width: 40,
    height: 40,
    backgroundColor: '#18181B',
    borderWidth: 1,
    borderColor: '#27272A',
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollPadding: {
    paddingBottom: 40,
  },
  chartStage: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 32,
  },
  chartContainer: {
    width: RADIUS * 2,
    height: RADIUS * 2,
  },
  buttonRow: {
    paddingHorizontal: 20,
    marginBottom: 32,
    alignItems: 'center',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingVertical: 16,
    backgroundColor: '#18181B',
    borderWidth: 1,
    borderColor: '#27272A',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 3,
  },
  actionButtonPressed: {
    opacity: 0.85,
    transform: [{scale: 0.98}],
  },
  buttonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '900',
    marginLeft: 8,
    letterSpacing: -0.3,
  },
  listSection: {
    paddingHorizontal: 20,
  },
  listLabel: {
    color: '#71717A',
    fontSize: 11,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: 16,
  },
});
