import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Difficulty } from '@/src/constants/animationSchema';

interface DifficultyBadgeProps {
  difficulty: Difficulty;
}

const CONFIG: Record<Difficulty, { label: string; bg: string; text: string }> = {
  beginner:     { label: 'Beginner',     bg: '#D1FAE5', text: '#065F46' },
  intermediate: { label: 'Intermediate', bg: '#EDE9FE', text: '#5B21B6' },
  advanced:     { label: 'Advanced',     bg: '#FFE4E6', text: '#BE123C' },
};

export const DifficultyBadge = React.memo(({ difficulty }: DifficultyBadgeProps) => {
  const { label, bg, text } = CONFIG[difficulty];
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.label, { color: text }]}>{label}</Text>
    </View>
  );
});
DifficultyBadge.displayName = 'DifficultyBadge';

const styles = StyleSheet.create({
  badge: {
    borderRadius: 100,
    paddingHorizontal: 10,
    paddingVertical: 3,
    alignSelf: 'flex-start',
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
  },
});
