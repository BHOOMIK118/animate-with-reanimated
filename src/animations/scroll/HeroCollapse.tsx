import React from 'react';
import { View, Text, StyleSheet, Image, Dimensions } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useScrollCollapse } from '@/src/hooks/useScrollCollapse';

const { width } = Dimensions.get('window');
const HEADER_MAX_HEIGHT = 250;
const HEADER_MIN_HEIGHT = 80;

// Dummy data for the scroll view
const DUMMY_ITEMS = Array.from({ length: 20 }, (_, i) => `List Item ${i + 1}`);

export function HeroCollapse() {
  const { scrollY, scrollHandler, headerStyle, titleStyle } = useScrollCollapse(
    HEADER_MAX_HEIGHT,
    HEADER_MIN_HEIGHT
  );

  // Parallax effect: Image moves at half the speed of the scroll
  const parallaxStyle = useAnimatedStyle(() => {
    // Only apply parallax when scrolling up (positive scrollY)
    const translateY = scrollY.value > 0 ? scrollY.value * 0.5 : 0;
    
    // Scale up slightly if pulled down (bounce effect)
    const scale = scrollY.value < 0 ? 1 - scrollY.value / HEADER_MAX_HEIGHT : 1;

    return {
      transform: [
        { translateY },
        { scale }
      ],
    };
  });

  return (
    <View style={styles.container}>
      <Animated.ScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingTop: HEADER_MAX_HEIGHT }}
        style={styles.scrollView}
      >
        <View style={styles.content}>
          <Text style={styles.contentTitle}>Scroll down to collapse the hero</Text>
          <Text style={styles.contentBody}>
            The image translates at 0.5x speed creating a parallax effect. 
            The header perfectly interpolates between max and min height, 
            driven purely by the UI thread for 60fps smoothness.
          </Text>
          {DUMMY_ITEMS.map((item, i) => (
            <View key={i} style={styles.listItem}>
              <View style={styles.avatarPlaceholder} />
              <View style={styles.textPlaceholder}>
                <Text style={styles.itemText}>{item}</Text>
                <View style={styles.subtextPlaceholder} />
              </View>
            </View>
          ))}
        </View>
      </Animated.ScrollView>

      {/* Sticky Header */}
      <Animated.View style={[styles.header, headerStyle]}>
        <Animated.View style={[styles.imageContainer, parallaxStyle]}>
          <Image
            source={{ uri: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=1000&auto=format&fit=crop' }}
            style={styles.image}
            resizeMode="cover"
          />
          <View style={styles.imageOverlay} />
        </Animated.View>
        
        {/* Expanded Title */}
        <View style={styles.headerTitleContainer}>
          <Text style={styles.expandedTitle}>Hero Collapse</Text>
        </View>

        {/* Collapsed Title (fades in) */}
        <Animated.Text style={[styles.collapsedTitle, titleStyle]}>
          Hero Collapse
        </Animated.Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A12',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    overflow: 'hidden',
    backgroundColor: '#1E1E28',
    justifyContent: 'flex-end',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    zIndex: 10,
  },
  imageContainer: {
    ...StyleSheet.absoluteFillObject,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  headerTitleContainer: {
    padding: 24,
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  expandedTitle: {
    color: '#FFF',
    fontSize: 32,
    fontWeight: '800',
  },
  collapsedTitle: {
    position: 'absolute',
    bottom: 24,
    left: 0,
    right: 0,
    textAlign: 'center',
    color: '#FFF',
    fontSize: 18,
    fontWeight: '700',
  },
  content: {
    padding: 24,
  },
  contentTitle: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
  },
  contentBody: {
    color: '#94A3B8',
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 32,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  avatarPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#1E1E28',
    marginRight: 16,
  },
  textPlaceholder: {
    flex: 1,
  },
  itemText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  subtextPlaceholder: {
    width: '60%',
    height: 12,
    backgroundColor: '#1E1E28',
    borderRadius: 6,
  },
});

export default HeroCollapse;
