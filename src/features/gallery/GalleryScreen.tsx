import { AnimationCard } from '@/src/components/AnimationCard';
import { CategoryPillList } from '@/src/components/Gallery/CategoryPillList';
import { AnimationMeta } from '@/src/constants/animationSchema';
import { ANIMATIONS } from '@/src/data/animations';
import { useGalleryStore } from '@/src/store/useGalleryStore';
import { SearchableHeader } from '@/src/components/SearchableHeader';
import React, { useCallback, useMemo } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function GalleryScreen() {
  const insets = useSafeAreaInsets();
  const { activeCategory, searchQuery, setSearchQuery } = useGalleryStore();
  const [isFilterExpanded, setIsFilterExpanded] = React.useState(false);

  const renderItem = useCallback(({ item }: { item: AnimationMeta }) => {
    return <AnimationCard meta={item} />;
  }, []);

  const filteredAnimations = useMemo(() => {
    return ANIMATIONS.filter((anim) => {
      // Filter by Search Query (check tags and title)
      const matchesSearch =
        searchQuery === '' ||
        anim.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        anim.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));

      if (!matchesSearch) return false;

      // Filter by Category
      if (activeCategory === 'All') return true;

      // Map category pills to internal metadata
      const normalizedCategory = activeCategory.toLowerCase();

      // Check if any tag matches the category or if the primary category matches
      const matchesCategory =
        anim.category.toLowerCase() === normalizedCategory ||
        anim.tags.some(tag => tag.toLowerCase() === normalizedCategory) ||
        (normalizedCategory === 'reanimated' && anim.dependencies.includes('react-native-reanimated')) ||
        (normalizedCategory === 'skia' && anim.dependencies.includes('@shopify/react-native-skia'));

      return matchesCategory;
    });
  }, [activeCategory, searchQuery]);

  return (
    <View style={styles.root}>
      <SearchableHeader
        title="Animations"
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        isFilterExpanded={isFilterExpanded}
        onFilterToggle={() => setIsFilterExpanded(!isFilterExpanded)}
      />

      {isFilterExpanded && (
        <View style={{ paddingTop: 8, paddingBottom: 4 }}>
          <CategoryPillList />
        </View>
      )}

      <View style={styles.listContainer}>
        <FlatList
          data={filteredAnimations}
          renderItem={renderItem}
          keyExtractor={(r) => r.id}
          contentContainerStyle={{
            paddingTop: 8,
            paddingBottom: insets.bottom + 16,
          }}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  listContainer: {
    flex: 1,
  },
});
