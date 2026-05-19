import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { SPRINGS } from '@/src/theme/springs';

const TABS = ['Home', 'Search', 'Settings'];
const TAB_WIDTH = 100;

export default function TabBarIndicator() {
  const [selected, setSelected] = useState(0);
  const activeIndex = useSharedValue(0);

  const handlePress = (index: number) => {
    setSelected(index);
    activeIndex.value = withSpring(index, SPRINGS.snappy);
  };

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: activeIndex.value * TAB_WIDTH },
    ],
  }));

  return (
    <View style={styles.container}>
      <View style={styles.tabBar}>
        {/* Animated Indicator Pill */}
        <Animated.View
          style={[
            styles.indicator,
            indicatorStyle,
            { width: TAB_WIDTH - 8 }, // Small gap
          ]}
        />

        {/* Tab Items */}
        {TABS.map((tab, index) => (
          <Pressable
            key={tab}
            onPress={() => handlePress(index)}
            style={[styles.tab, { width: TAB_WIDTH }]}
          >
            <Text
              style={[
                styles.tabText,
                selected === index && styles.activeText,
              ]}
            >
              {tab}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0A0A12',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#1E1E28',
    borderRadius: 100,
    padding: 4,
    position: 'relative',
  },
  tab: {
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  tabText: {
    color: '#94A3B8',
    fontSize: 14,
    fontWeight: '600',
  },
  activeText: {
    color: '#FFFFFF',
  },
  indicator: {
    position: 'absolute',
    top: 4,
    left: 4,
    height: 48,
    backgroundColor: '#3B82F6',
    borderRadius: 100,
  },
});
