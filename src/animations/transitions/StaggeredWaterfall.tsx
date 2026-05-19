import React, { useState, useEffect } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import Animated, { 
  FadeInDown, 
  Layout, 
  LinearTransition 
} from 'react-native-reanimated';
import { RefreshCw, Play } from 'lucide-react-native';

const DATA = Array.from({ length: 12 }, (_, i) => ({
  id: i.toString(),
  title: `Premium Item ${i + 1}`,
  description: 'Handcrafted animation experience',
  duration: `${Math.floor(Math.random() * 5) + 1}m`,
}));

const WaterfallItem = ({ item, index }: { item: any, index: number }) => {
  return (
    <Animated.View
      entering={FadeInDown.delay(index * 100).springify().damping(12)}
      className="mb-4 bg-white/5 border border-white/10 rounded-3xl p-4 flex-row items-center"
    >
      <View className="w-14 h-14 rounded-2xl bg-[#7C3AED]/20 items-center justify-center mr-4">
        <Play fill="#7C3AED" color="#7C3AED" size={20} />
      </View>
      <View className="flex-1">
        <Text className="text-white font-bold text-lg">{item.title}</Text>
        <Text className="text-white/40 text-sm">{item.description}</Text>
      </View>
      <View className="bg-white/10 px-3 py-1 rounded-full">
        <Text className="text-white/60 text-xs font-bold">{item.duration}</Text>
      </View>
    </Animated.View>
  );
};

export const StaggeredWaterfall = React.memo(() => {
  const [key, setKey] = useState(0);

  const reset = () => setKey(prev => prev + 1);

  return (
    <View className="flex-1 bg-[#0A0A12] p-6">
      <View className="flex-row justify-between items-center mb-8 mt-12">
        <View>
          <Text className="text-white text-3xl font-black">Waterfall</Text>
          <Text className="text-white/40 font-medium">Staggered Entrance</Text>
        </View>
        <Pressable 
          onPress={reset}
          className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 items-center justify-center active:bg-white/10"
        >
          <RefreshCw color="white" size={20} />
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} key={key}>
        {DATA.map((item, index) => (
          <WaterfallItem key={`${key}-${item.id}`} item={item} index={index} />
        ))}
      </ScrollView>
    </View>
  );
});

StaggeredWaterfall.displayName = 'StaggeredWaterfall';

export default StaggeredWaterfall;
