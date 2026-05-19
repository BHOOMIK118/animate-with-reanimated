import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { Image } from 'expo-image';
import { THUMBNAILS } from '@/src/data/thumbnails';
import { ImageIcon } from 'lucide-react-native';

interface PreviewThumbnailProps {
  id: string;
}

export const PreviewThumbnail = ({ id }: PreviewThumbnailProps) => {
  const imageSource = THUMBNAILS[id];

  return (
    <View style={styles.clip}>
      {imageSource ? (
        <Image
          source={imageSource}
          style={styles.image}
          contentFit="cover"
          transition={200}
        />
      ) : (
        <View style={styles.placeholder}>
          <ImageIcon color="#4B5563" size={32} />
          <Text style={styles.placeholderText}>No preview</Text>
        </View>
      )}
    </View>
  );
}
PreviewThumbnail.displayName = 'PreviewThumbnail';

const styles = StyleSheet.create({
  clip: {
    width: '100%',
    height: '100%',
    overflow: 'hidden',
    backgroundColor: '#0A0A12', // Match the thumbContainer background in AnimationCard
    borderRadius: 12,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1F2937', // A slightly lighter dark gray for the placeholder
  },
  placeholderText: {
    color: '#9CA3AF',
    fontSize: 10,
    marginTop: 8,
    fontWeight: '500',
  },
});
