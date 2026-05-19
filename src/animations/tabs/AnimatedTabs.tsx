import React, { useState, useEffect, useRef } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withSpring,
  LayoutAnimationConfig,
  FadeIn,
  FadeOut,
  ZoomIn,
  ZoomOut,
  useSharedValue,
} from 'react-native-reanimated';
import { Home, Bell, Search, Bookmark, User } from 'lucide-react-native';
import { SPRINGS } from '@/src/theme/springs';

const TABS = [
  { key: 'home',    label: 'Home',    Icon: Home },
  { key: 'alerts',  label: 'Alerts',  Icon: Bell,     badge: true },
  { key: 'search',  label: 'Search',  Icon: Search },
  { key: 'saved',   label: 'Saved',   Icon: Bookmark },
  { key: 'profile', label: 'Profile', Icon: User },
];

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type TabItemProps = {
  tab: typeof TABS[0];
  isActive: boolean;
  onPress: () => void;
  skipEntering?: boolean;
  onLayout: (x: number, width: number) => void;
};

function TabItem({ tab, isActive, onPress, skipEntering, onLayout }: TabItemProps) {
  const { Icon } = tab;
  const scale = useSharedValue(1);

  useEffect(() => {
    scale.value = withSpring(isActive ? 1.15 : 1, SPRINGS.snappy);
  }, [isActive]);

  const animatedIconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <LayoutAnimationConfig skipEntering={skipEntering}>
      <AnimatedPressable
        onPress={onPress}
        onLayout={(event) => {
          const { x, width } = event.nativeEvent.layout;
          onLayout(x, width);
        }}
        style={[styles.tab, isActive && styles.tabActive]}
      >
        <Animated.View style={animatedIconStyle}>
          <Icon
            size={22}
            color={isActive ? '#fff' : '#888'}
            strokeWidth={isActive ? 2.2 : 1.8}
          />
        </Animated.View>

        {/* Label slides in/out with entering/exiting */}
        {isActive && (
          <Animated.Text
            entering={FadeIn.duration(200).delay(80)}
            exiting={FadeOut.duration(150)}
            style={styles.label}
          >
            {tab.label}
          </Animated.Text>
        )}

        {/* Notification badge */}
        {tab.badge && !isActive && (
          <Animated.View
            entering={ZoomIn.springify().damping(12)}
            exiting={ZoomOut.duration(150)}
            style={styles.badge}
          />
        )}
      </AnimatedPressable>
    </LayoutAnimationConfig>
  );
}

export default function AnimatedTabs() {
  const [activeTab, setActiveTab] = useState('home');
  const tabLayouts = useRef<{ [key: string]: { x: number; width: number } }>({});
  
  const indicatorX = useSharedValue(0);
  const indicatorWidth = useSharedValue(0);

  const onTabLayout = (key: string, x: number, width: number) => {
    tabLayouts.current[key] = { x, width };
    
    // Smoothly synchronize the indicator coordinates if it's the active tab
    if (key === activeTab) {
      indicatorX.value = withSpring(x, SPRINGS.smooth);
      indicatorWidth.value = withSpring(width, SPRINGS.smooth);
    }
  };

  const handlePress = (key: string) => {
    setActiveTab(key);
    const layout = tabLayouts.current[key];
    if (layout) {
      indicatorX.value = withSpring(layout.x, SPRINGS.smooth);
      indicatorWidth.value = withSpring(layout.width, SPRINGS.smooth);
    }
  };

  const indicatorStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: indicatorX.value }],
      width: indicatorWidth.value,
    };
  });

  return (
    <View style={styles.container}>
      <View style={styles.tabBar}>
        {/* Animated Background Indicator Pill */}
        <Animated.View style={[styles.indicator, indicatorStyle]} />

        {TABS.map((tab, i) => (
          <TabItem
            key={tab.key}
            tab={tab}
            isActive={activeTab === tab.key}
            onPress={() => handlePress(tab.key)}
            skipEntering={i === 0} // skip enter animation on first render
            onLayout={(x, width) => onTabLayout(tab.key, x, width)}
          />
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
    backgroundColor: '#f5f5f5',
  },
  tabBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#fff',
    borderRadius: 999,
    padding: 6,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
    position: 'relative',
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 0,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 999,
    overflow: 'hidden',
    zIndex: 1,
  },
  tabActive: {
    gap: 8,
  },
  label: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  badge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#e24b4a',
    borderWidth: 1.5,
    borderColor: '#fff',
  },
  indicator: {
    position: 'absolute',
    top: 6,
    bottom: 6,
    backgroundColor: '#1a1a1a',
    borderRadius: 999,
  },
});
