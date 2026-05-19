import { HeartButton } from '@/src/components/AnimationCard/HeartButton';
import { PreviewThumbnail } from '@/src/components/AnimationCard/PreviewThumbnail';
import { TagPills } from '@/src/components/AnimationCard/TagPills';
import { AnimationMeta } from '@/src/constants/animationSchema';
import { useAppNavigation } from '@/src/hooks/useAppNavigation';
import { Share2 } from 'lucide-react-native';
import React, { useCallback } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

interface AnimationCardProps {
  meta: AnimationMeta;
}

export const AnimationCard = React.memo(({ meta }: AnimationCardProps) => {
  const { goToAnimation } = useAppNavigation();


  const handlePress = useCallback(() => {
    goToAnimation(meta)
  }, [])

  return (
    <Pressable
      onPress={handlePress}
      style={styles.container}
    >
      <View style={styles.card}>
        <View style={styles.thumbContainer}>
          <PreviewThumbnail id={meta.id} />
        </View>

        <View style={styles.content}>
          <View style={styles.topRow}>
            <Text style={styles.title} numberOfLines={2}>
              {meta.title}
            </Text>
            <Pressable hitSlop={8} style={styles.shareBtn}>
              <Share2 color="#9CA3AF" size={18} />
            </Pressable>
          </View>

          <View style={styles.tagSection}>
            <TagPills tags={meta.tags} max={4} />
          </View>

          <View style={styles.bottomRow}>
            <Pressable
              onPress={handlePress}
              style={styles.codeBtn}
              hitSlop={4}
            >
              <Text style={styles.codeBtnText}>See code</Text>
            </Pressable>
            <HeartButton metaId={meta.id} />
          </View>
        </View>
      </View>
    </Pressable>
  );
});

AnimationCard.displayName = 'AnimationCard';

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginVertical: 8,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 12,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },
  thumbContainer: {
    width: 120,
    aspectRatio: 9 / 19.5,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#0A0A12',
  },
  content: {
    flex: 1,
    marginLeft: 16,
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  title: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    lineHeight: 24,
    marginRight: 8,
  },
  shareBtn: {
    padding: 4,
  },
  tagSection: {
    marginVertical: 8,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 'auto',
  },
  codeBtn: {
    backgroundColor: '#000000',
    borderRadius: 100,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  codeBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});
