import React, { useState } from 'react';
import { StyleSheet, Text, View, LayoutChangeEvent } from 'react-native';
import Animated, {
  useAnimatedScrollHandler,
  useSharedValue,
  runOnJS,
} from 'react-native-reanimated';

// ─── Constants ───────────────────────────────────────────────────────────────
const ITEM_HEIGHT = 70; // Fixed row height for deterministic geometry
const OVERSCAN_BUFFER = 4; // Extra items to render above/below the viewport

interface ItemData {
  id: string;
  title: string;
  index: number;
}

// Generate 5,000 mock list items
const MOCK_DATA: ItemData[] = Array.from({ length: 5000 }, (_, i) => ({
  id: `item-${i}`,
  title: `List Record Item #${i + 1}`,
  index: i,
}));

export const CustomFlatList = () => {
  const [viewportHeight, setViewportHeight] = useState(0);

  // State handles windows. Updated strictly when integer boundaries cross.
  const [{ startIndex, endIndex }, setWindowRange] = useState({
    startIndex: 0,
    endIndex: 15,
  });

  // Track scroll on the UI thread
  const scrollY = useSharedValue(0);
  const activeStartIndex = useSharedValue(0);
  const activeEndIndex = useSharedValue(15);

  // Measure container height dynamically
  const onLayout = (e: LayoutChangeEvent) => {
    console.log('Layout changed:', e.nativeEvent.layout);
    setViewportHeight(e.nativeEvent.layout.height);
  };

  // ─── High Performance Scroll Handler ───────────────────────────────────────
  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      const y = event.contentOffset.y;
      scrollY.value = y;

      console.log('Scroll position:', y);

      if (viewportHeight === 0) return;

      // Calculate sliding scale indices
      const calcStart = Math.max(
        0,
        Math.floor((y - OVERSCAN_BUFFER * ITEM_HEIGHT) / ITEM_HEIGHT)
      );
      const calcEnd = Math.min(
        MOCK_DATA.length,
        Math.ceil((y + viewportHeight + OVERSCAN_BUFFER * ITEM_HEIGHT) / ITEM_HEIGHT)
      );
      console.log('Calc start:', calcStart);
      console.log('Calc end:', calcEnd);
      // Only jump to JS thread if the window range actually shifts
      if (calcStart !== activeStartIndex.value || calcEnd !== activeEndIndex.value) {
        activeStartIndex.value = calcStart;
        activeEndIndex.value = calcEnd;

        runOnJS(setWindowRange)({ startIndex: calcStart, endIndex: calcEnd });
      }
    },
  });

  // Slice the dataset down to the rendering window subset
  const visibleItems = MOCK_DATA.slice(startIndex, endIndex);

  return (
    <View style={st.container} onLayout={onLayout}>
      <Animated.ScrollView
        style={StyleSheet.absoluteFill}
        scrollEventThrottle={16} // ~60fps evaluation
        onScroll={scrollHandler}
        contentContainerStyle={{ height: MOCK_DATA.length * ITEM_HEIGHT }}
      >
        {visibleItems.map((item) => {
          return (
            <View
              key={item.id}
              style={[
                st.rowItem,
                {
                  transform: [{ translateY: item.index * ITEM_HEIGHT }],
                  backgroundColor: item.index % 2 === 0 ? '#1e1b4b' : '#0f172a',
                },
              ]}
            >
              <View style={st.avatar} />
              <View>
                <Text style={st.rowTitle}>{item.title}</Text>
                <Text style={st.rowSubtitle}>Performance Virtualized Cell</Text>
              </View>
            </View>
          );
        })}
      </Animated.ScrollView>

      {/* HUD System Overlay to check memory validation metrics */}
      <View style={st.hud}>
        <Text style={st.hudText}>Total Dataset Size: {MOCK_DATA.length}</Text>
        <Text style={st.hudText}>Active Rendered Node Tree Count: {visibleItems.length}</Text>
        <Text style={st.hudText}>Render Indices: [{startIndex} → {endIndex}]</Text>
      </View>
    </View>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────
const st = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    backgroundColor: '#020617',
  },
  rowItem: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: ITEM_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#3b82f6',
    marginRight: 14,
    opacity: 0.7,
  },
  rowTitle: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
  rowSubtitle: {
    color: '#64748b',
    fontSize: 11,
    marginTop: 2,
  },
  hud: {
    position: 'absolute',
    bottom: 24,
    left: 16,
    right: 16,
    backgroundColor: 'rgba(15, 23, 42, 0.9)',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 8,
    padding: 12,
    gap: 2,
  },
  hudText: {
    color: '#38bdf8',
    fontSize: 11,
    fontWeight: '600',
    fontFamily: 'SpaceMono-Regular', // Using preloaded space mono font style
  },
});

export default CustomFlatList;
