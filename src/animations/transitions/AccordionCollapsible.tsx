import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { ChevronDown } from 'lucide-react-native';

const SECTIONS = [
  {
    title: 'What is Reanimated?',
    content: 'React Native Reanimated is a powerful animation library that runs animations on the UI thread, achieving butter-smooth 60fps performance even on complex interactions.',
  },
  {
    title: 'Why use Shared Values?',
    content: 'Shared values live on the UI thread and bypass the JS bridge entirely. This means your gesture callbacks and animation updates never compete with React renders.',
  },
  {
    title: 'What about Skia?',
    content: 'React Native Skia provides GPU-accelerated 2D graphics. Combined with Reanimated, you can build shader effects, particle systems, and liquid physics that feel native.',
  },
];

interface AccordionItemProps {
  title: string;
  content: string;
  isOpen: boolean;
  index: number;
  onToggle: (index: number) => void;
}

const AccordionItem = React.memo(({ title, content, isOpen, index, onToggle }: AccordionItemProps) => {
  // Fix 1: Smoothly animate the chevron rotation on the UI thread
  const iconStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          rotate: withTiming(isOpen ? '180deg' : '0deg', { duration: 250 })
        }
      ],
    };
  });

  return (
    <Animated.View style={styles.item} layout={LinearTransition.springify().damping(25).stiffness(200)}>
      <Pressable onPress={() => onToggle(index)} style={styles.header}>
        <Text style={styles.title}>{title}</Text>

        {/* Applied the animated style here */}
        <Animated.View style={iconStyle}>
          <ChevronDown size={20} color="#94A3B8" />
        </Animated.View>
      </Pressable>

      {isOpen && (
        <Animated.View
          entering={FadeIn.duration(300)}
          exiting={FadeOut.duration(200)}
        >
          <Text style={styles.content}>{content}</Text>
        </Animated.View>
      )}
    </Animated.View>
  );
});

AccordionItem.displayName = 'AccordionItem';

export default function AccordionCollapsible() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  // Fix 2: useCallback prevents recreating this function on every render,
  // ensuring AccordionItem's React.memo() actually works.
  const handleToggle = useCallback((index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>FAQ</Text>
      {SECTIONS.map((section, index) => (
        <AccordionItem
          key={section.title}
          index={index}
          title={section.title}
          content={section.content}
          isOpen={openIndex === index}
          onToggle={handleToggle}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A12',
    padding: 20,
    justifyContent: 'center',
  },
  heading: {
    color: '#F8FAFC',
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 20,
    letterSpacing: -0.5,
  },
  item: {
    backgroundColor: '#1E1E2A',
    borderRadius: 14,
    marginBottom: 10,
    overflow: 'hidden', // Crucial for layout animations so text doesn't bleed during collapse
    borderWidth: 1,
    borderColor: '#2D2D3D',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  title: {
    color: '#E2E8F0',
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
    marginRight: 12,
  },
  content: {
    color: '#94A3B8',
    fontSize: 14,
    lineHeight: 22,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
});