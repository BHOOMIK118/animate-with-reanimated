import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface TagPillsProps {
  tags: string[];
  max?: number;
}

export const TagPills = ({ tags, max = 4 }: TagPillsProps) => (
  <View style={styles.row}>
    {tags.slice(0, max).map((tag) => (
      <View key={tag} style={styles.pill}>
        <Text style={styles.label}>{tag}</Text>
      </View>
    ))}
    {tags.length > max && (
      <View style={styles.pill}>
        <Text style={styles.label}>+{tags.length - max}</Text>
      </View>
    )}
  </View>
)
TagPills.displayName = 'TagPills';

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  pill: {
    backgroundColor: '#F9FAFB',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  label: {
    fontSize: 11,
    color: '#6B7280',
    fontWeight: '600',
  },
});
