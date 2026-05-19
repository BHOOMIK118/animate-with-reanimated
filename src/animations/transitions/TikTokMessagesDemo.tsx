import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, Pressable, Dimensions } from 'react-native';
import Animated, {
  useDerivedValue,
  useAnimatedStyle,
  withSpring,
  interpolate,
  Extrapolation,
  FadeInDown,
  LinearTransition,
} from 'react-native-reanimated';

// Animation Constants
const MAX_MESSAGES = 7;
const { width } = Dimensions.get('window');

type SpeedPreset = {
  label: string;
  damping: number;
  stiffness: number;
};

const SPEED_PRESETS: SpeedPreset[] = [
  { label: 'slow', damping: 20, stiffness: 50 },
  { label: 'medium', damping: 20, stiffness: 100 },
  { label: 'fast', damping: 15, stiffness: 150 },
  { label: 'insane 🚀', damping: 10, stiffness: 300 },
];

// Reusable Animated Item Wrapper Container
type AnimatedItemProps = {
  index: number;
  children: React.ReactNode;
  damping: number;
  stiffness: number;
};

const AnimatedItem = ({ index, children, damping, stiffness }: AnimatedItemProps) => {
  const newIndex = useDerivedValue(() => {
    return withSpring(index, { damping, stiffness });
  });

  const animatedStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      newIndex.value,
      [0, 2, 4],
      [1, 0.8, 0.4],
      Extrapolation.CLAMP
    );

    const scale = interpolate(
      newIndex.value,
      [0, 5],
      [1, 0.9],
      Extrapolation.CLAMP
    );

    return {
      opacity,
      transform: [{ scale }],
    };
  });

  return (
    <Animated.View
      entering={FadeInDown.springify()
        .damping(damping)
        .stiffness(stiffness)}
      style={animatedStyle}
    >
      {children}
    </Animated.View>
  );
};

// Internal Mock Data
const MOCK_USERS = [
  { name: 'Jacynthe37', color: '#ff4d4d' },
  { name: 'Hilda.McDermott41', color: '#4d79ff' },
  { name: 'Madie.Kiehn', color: '#9933ff' },
  { name: 'Nelda_Shields', color: '#33cc33' },
  { name: 'Maxwell.Greenfelder', color: '#ff9933' },
  { name: 'Candida2', color: '#cc0066' },
];

const MOCK_MESSAGES = [
  "Subvenio volup suus minus vulariter ratione turba.",
  "Virgo videlicet varietas culpa arguo depopulo.",
  "Verumtamen curatio virgo neque coniecto. Talio undique adsum constans cometes perferendis.",
  "Unus clarus tolero balbus debilito excepturi. Supellex suppono corroboro suppono.",
  "Provident spes usus comes curvo conitor tantum. Carbo teres corrigo vomer admoveo aestus umquam eos cur.",
  "Ut solum in vesper animus tabernus vociferor vilitas. Tero astrum arma substantia tamen vulgivagus caterva comprehendo ambitus addo.",
];

type MessageType = {
  id: string;
  user: typeof MOCK_USERS[0];
  text: string;
};

export default function TikTokMessagesDemo() {
  const [messages, setMessages] = useState<MessageType[]>([]);
  const [speed, setSpeed] = useState(SPEED_PRESETS[0]); // Default to 'insane' as per screenshot

  const addMessage = useCallback(() => {
    setMessages(prev => {
      const user = MOCK_USERS[Math.floor(Math.random() * MOCK_USERS.length)];
      const text = MOCK_MESSAGES[Math.floor(Math.random() * MOCK_MESSAGES.length)];
      const newMessage = { id: Math.random().toString(), user, text };
      return [newMessage, ...prev].slice(0, MAX_MESSAGES);
    });
  }, []);

  useEffect(() => {
    const interval = setInterval(addMessage, 2000);
    return () => clearInterval(interval);
  }, [addMessage]);

  return (
    <View style={styles.container}>
      <View style={styles.listWrapper}>
        <Animated.FlatList
          data={messages}
          inverted
          keyExtractor={(item) => item.id}
          itemLayoutAnimation={LinearTransition.springify()
            .damping(speed.damping)
            .stiffness(speed.stiffness)}
          showsVerticalScrollIndicator={false}
          scrollEnabled={false}
          renderItem={({ item, index }) => (
            <AnimatedItem
              index={index}
              damping={speed.damping}
              stiffness={speed.stiffness}
            >
              <View style={styles.messageContainer}>
                <View style={styles.userRow}>
                  <View style={[styles.avatar, { backgroundColor: item.user.color }]} />
                  <Text style={styles.userName}>{item.user.name}</Text>
                </View>
                <View style={styles.messageBubble}>
                  <Text style={styles.messageText}>{item.text}</Text>
                </View>
              </View>
            </AnimatedItem>
          )}
        />
      </View>

      {/* Speed Presets Controls */}
      <View style={styles.controls}>
        {SPEED_PRESETS.map((preset) => (
          <Pressable
            key={preset.label}
            onPress={() => setSpeed(preset)}
            style={[
              styles.speedButton,
              speed.label === preset.label && styles.speedButtonActive
            ]}
          >
            <Text style={[
              styles.speedText,
              speed.label === preset.label && styles.speedTextActive
            ]}>
              {preset.label}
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
    backgroundColor: '#ffffff', // Light background as seen in screenshot
    paddingHorizontal: 20,
    paddingTop: 60,
  },
  listWrapper: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: 40,
  },
  messageContainer: {
    marginBottom: 16,
    width: '100%',
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
    gap: 8,
  },
  avatar: {
    width: 20,
    height: 20,
    borderRadius: 6,
  },
  userName: {
    fontSize: 14,
    color: '#a1a1aa',
    fontWeight: '500',
  },
  messageBubble: {
    backgroundColor: '#f4f4f5', // Light gray bubble
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    alignSelf: 'flex-start',
    maxWidth: '95%',
  },
  messageText: {
    color: '#3f3f46',
    fontSize: 15,
    lineHeight: 20,
  },
  controls: {
    flexDirection: 'row',
    backgroundColor: '#f4f4f5',
    borderRadius: 12,
    padding: 4,
    marginBottom: 40,
    alignSelf: 'center',
  },
  speedButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
  },
  speedButtonActive: {
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  speedText: {
    fontSize: 14,
    color: '#71717a',
    fontWeight: '600',
  },
  speedTextActive: {
    color: '#18181b',
  },
});
