import { GalleryCategory, useGalleryStore } from '@/src/store/useGalleryStore';
import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

const CATEGORIES: GalleryCategory[] = ['All', 'Reanimated', 'Skia', 'Gestures', 'Shaders'];

export const CategoryPillList = () => {
  const { activeCategory, setActiveCategory } = useGalleryStore();

  return (
    <View style={styles.container}>
      <FlatList
        data={CATEGORIES}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        keyExtractor={(item) => item}
        renderItem={({ item }) => {
          const isActive = activeCategory === item;
          return (
            <Pressable
              onPress={() => setActiveCategory(item)}
              style={[
                styles.pill,
                isActive && styles.pillActive,
              ]}
            >
              <Text
                style={[
                  styles.pillText,
                  isActive && styles.pillTextActive,
                ]}
              >
                {item}
              </Text>
            </Pressable>
          );
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 12,
    backgroundColor: '#F3F4F6',
  },
  listContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  pill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 100,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  pillActive: {
    backgroundColor: '#111827',
    borderColor: '#111827',
  },
  pillText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  pillTextActive: {
    color: '#FFFFFF',
  },
});
