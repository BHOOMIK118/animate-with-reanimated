import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet, Dimensions, ScrollView } from 'react-native';
import Animated, { LinearTransition } from 'react-native-reanimated';
import { LayoutGrid, List } from 'lucide-react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const DATA = [
  { id: '1', title: 'Abstract Waves', category: 'Digital Art', color: '#7C3AED' },
  { id: '2', title: 'Neon Forest', category: 'Photography', color: '#10B981' },
  { id: '3', title: 'Minimalist Dream', category: 'Illustration', color: '#F59E0B' },
  { id: '4', title: 'Urban Jungle', category: 'Architecture', color: '#3B82F6' },
  { id: '5', title: 'Cyber Drift', category: 'Motion', color: '#EC4899' },
  { id: '6', title: 'Golden Hour', category: 'Photography', color: '#F43F5E' },
];

// ✨ 1. Create a reusable, tight spring configuration
// Higher stiffness (speed) + Higher damping (no bounce) = Premium feel
const MORPH_TRANSITION = LinearTransition.springify().damping(24).stiffness(200);

const GalleryCard = React.memo(({ item, isGrid }: { item: typeof DATA[0], isGrid: boolean }) => {
  return (
    <Animated.View
      layout={MORPH_TRANSITION}
      style={[
        styles.card,
        {
          width: isGrid ? (SCREEN_WIDTH - 60) / 2 : SCREEN_WIDTH - 48,
          height: isGrid ? 180 : 100,
          flexDirection: isGrid ? 'column' : 'row',
        }
      ]}
      className="bg-white/5 border border-white/10 rounded-3xl mb-4 overflow-hidden"
    >
      {/* ✨ 2. The inner block MUST be animated so it morphs with the outer container */}
      <Animated.View
        layout={MORPH_TRANSITION}
        style={{
          backgroundColor: item.color,
          width: isGrid ? '100%' : 100, // Slightly widened for better row proportions
          height: isGrid ? '60%' : '100%',
        }}
      />

      {/* ✨ 3. The text container also needs layout to gracefully handle the column -> row reflow */}
      <Animated.View
        layout={MORPH_TRANSITION}
        className="p-4 flex-1 justify-center"
      >
        <Text className="text-white font-bold text-base" numberOfLines={1}>{item.title}</Text>
        <Text className="text-white/40 text-xs mt-1">{item.category}</Text>
      </Animated.View>
    </Animated.View>
  );
});

GalleryCard.displayName = 'GalleryCard';

export const GridListMorph = React.memo(() => {
  const [isGrid, setIsGrid] = useState(true);

  const toggleLayout = React.useCallback(() => {
    setIsGrid(prev => !prev);
  }, []);

  return (
    <View className="flex-1 bg-[#0A0A12] p-6">
      <View className="flex-row justify-between items-center mb-8 mt-12">
        <View>
          <Text className="text-white text-3xl font-black">Gallery</Text>
          <Text className="text-white/40 font-medium">Layout Morphing</Text>
        </View>
        <Pressable
          onPress={toggleLayout}
          className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 items-center justify-center active:bg-white/10"
        >
          {isGrid ? <List color="white" size={20} /> : <LayoutGrid color="white" size={20} />}
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* ✨ 4. Removed the layout transition from this parent. 
            The flexWrap + the children animating themselves is all we need. */}
        <View
          style={[
            styles.container,
            { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }
          ]}
        >
          {DATA.map((item) => (
            <GalleryCard key={item.id} item={item} isGrid={isGrid} />
          ))}
        </View>
      </ScrollView>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  card: {
    // Reduced shadow weight slightly to help GPU performance during layout calculations
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  }
});

GridListMorph.displayName = 'GridListMorph';

export default GridListMorph;