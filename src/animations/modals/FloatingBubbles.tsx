import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, Dimensions, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withDelay,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { SPRINGS } from '@/src/theme/springs';
import { Play, Sparkles, Heart, Zap, Smile } from 'lucide-react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ─────────────────────────────────────────────────────────────────────────────
// 1. AnnouncementsItem — The autonomous state machine
// ─────────────────────────────────────────────────────────────────────────────

interface AnnouncementsItemProps {
  children: React.ReactNode;
  duration: number;
  scale?: number;
  y: number;
  onDone: () => void;
}

const AnnouncementsItem = React.memo(({
  children,
  duration,
  scale = 1,
  y,
  onDone,
}: AnnouncementsItemProps) => {
  const currentScale = useSharedValue(0);
  
  // Random X to scatter bubbles naturally
  const randomX = useMemo(() => 20 + Math.random() * (SCREEN_WIDTH - 180), []);

  useEffect(() => {
    currentScale.value = withSequence(
      // Entrance: Elastic pop
      withSpring(scale, SPRINGS.elastic),
      // Lifecycle Wait: Stay visible for the duration
      withDelay(
        duration,
        // Exit: Smooth shrink to zero
        withTiming(0, { duration: 300 }, (isFinished) => {
          if (isFinished) {
            // Self-Destruct: Notify parent to unmount
            runOnJS(onDone)();
          }
        })
      )
    );
  }, [duration, scale, onDone, currentScale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: currentScale.value }],
    position: 'absolute',
    top: y,
    left: randomX,
  }));

  return (
    <Animated.View style={animatedStyle}>
      {children}
    </Animated.View>
  );
});

// ─────────────────────────────────────────────────────────────────────────────
// 2. Announcements — The orchestrator wrapper
// ─────────────────────────────────────────────────────────────────────────────

interface AnnouncementsProps<T> {
  data: T[];
  renderItem: (item: T, index: number) => React.ReactNode;
}

function Announcements<T>({ data, renderItem }: AnnouncementsProps<T>) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      {data.map((item, index) => renderItem(item, index))}
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. FloatingBubbles — The implementation demo
// ─────────────────────────────────────────────────────────────────────────────

type Reaction = {
  id: string;
  name: string;
  reaction: string;
  color: string;
  icon: React.ElementType;
  y: number;
};

const REACTION_TYPES = [
  { text: 'Amazing!', icon: Sparkles, color: '#F472B6' }, // Pink
  { text: 'Love it', icon: Heart, color: '#EF4444' },    // Red
  { text: 'Zap!', icon: Zap, color: '#FBBF24' },        // Yellow
  { text: 'Wow!', icon: Smile, color: '#60A5FA' },       // Blue
];

export const FloatingBubbles = () => {
  const [reactions, setReactions] = useState<Reaction[]>([]);

  const addReaction = useCallback(() => {
    const type = REACTION_TYPES[Math.floor(Math.random() * REACTION_TYPES.length)];
    const newReaction: Reaction = {
      id: Math.random().toString(36).substring(7),
      name: ['Laurianne', 'Alex', 'Sam', 'Chris', 'Jordan'][Math.floor(Math.random() * 5)],
      reaction: type.text,
      icon: type.icon,
      color: type.color,
      y: 100 + Math.random() * 400,
    };
    
    setReactions((prev) => [...prev, newReaction]);
  }, []);

  const handleRemove = useCallback((id: string) => {
    setReactions((prev) => prev.filter((item) => item.id !== id));
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text className="text-white/40 text-xs font-bold uppercase tracking-widest mb-4">
          Autonomous Lifecycle
        </Text>
        <Text className="text-white text-4xl font-black mb-8 text-center px-12">
          Floating Reactions
        </Text>
        
        <Pressable 
          onPress={addReaction} 
          className="bg-[#7C3AED] h-20 w-20 rounded-full items-center justify-center shadow-xl shadow-[#7C3AED]/40 active:scale-95"
        >
          <Zap fill="white" size={32} color="white" />
        </Pressable>
        
        <Text className="text-white/40 font-bold mt-6">Tap to Blast</Text>
        
        <Text className="text-white/20 text-xs mt-12 text-center px-20">
          Each bubble manages its own entry, duration, and self-destruction logic.
        </Text>
      </View>

      <Announcements
        data={reactions}
        renderItem={(item) => (
          <AnnouncementsItem
            key={item.id}
            y={item.y}
            duration={2500}
            scale={1.2}
            onDone={() => handleRemove(item.id)}
          >
            <View style={styles.bubbleWrapper}>
              <View style={[styles.bubble, { backgroundColor: item.color }]}>
                <item.icon size={18} color="white" style={{ marginRight: 8 }} />
                <Text style={styles.reactionText}>{item.reaction}</Text>
              </View>
              <View style={styles.labelContainer}>
                <Text style={styles.nameText}>{item.name} reacted.</Text>
              </View>
            </View>
          </AnnouncementsItem>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A12',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bubbleWrapper: {
    alignItems: 'flex-start',
  },
  bubble: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 8,
  },
  reactionText: {
    color: '#FFF',
    fontWeight: '900',
    fontSize: 16,
  },
  labelContainer: {
    backgroundColor: '#16161E',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    marginTop: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  nameText: {
    fontSize: 11,
    color: '#94A3B8',
    fontWeight: '600',
  },
});

export default FloatingBubbles;
