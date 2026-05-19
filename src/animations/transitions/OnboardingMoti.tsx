import React from 'react';
import { StyleSheet, Text, View, Platform, StatusBar, useWindowDimensions, Pressable } from 'react-native';
import { MotiView, MotiImage } from 'moti';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function OnboardingMoti() {
  const navigation = useNavigation();
  const { width } = useWindowDimensions();

  // Premium, highly curated warm illustration URL
  const illustrationUri = 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800';

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom', 'left', 'right']}>
      <StatusBar barStyle="dark-content" />

      {/* Stagger 1: Hero Image entry from top */}
      <View style={styles.imageContainer}>
        <MotiImage
          source={{ uri: illustrationUri }}
          style={[styles.image, { width: width * 0.8, height: width * 0.8 }]}
          from={{ opacity: 0, translateY: 40, scale: 0.95 }}
          animate={{ opacity: 1, translateY: 0, scale: 1 }}
          transition={{
            type: 'spring',
            damping: 15,
            mass: 0.9,
            delay: 150,
          }}
        />
      </View>

      {/* Stagger 2: Title and Body Copy */}
      <MotiView
        from={{ opacity: 0, translateY: 40 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{
          type: 'spring',
          damping: 16,
          delay: 300,
        }}
        style={styles.textContainer}
      >
        <Text style={styles.title}>Geometric Spaces</Text>
        <Text style={styles.text}>
          Immerse yourself in beautiful, physics-driven interaction paradigms generated entirely on the native UI thread.
        </Text>
      </MotiView>

      {/* Stagger 3: Action Button with Touch Scale Feedback */}
      <MotiView
        from={{ opacity: 0, translateY: 40 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{
          type: 'spring',
          damping: 17,
          delay: 450,
        }}
        style={styles.buttonWrapper}
      >
        <Pressable
          style={({ pressed }) => [
            styles.button,
            { width: width * 0.8 },
            pressed && styles.buttonPressed,
          ]}
          onPress={() => {
            if (navigation.canGoBack()) {
              navigation.goBack();
            }
          }}
        >
          <Text style={styles.textButton}>Get Started</Text>
        </Pressable>
      </MotiView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#FCF9F2', // Elegant premium warm linen background
  },
  imageContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#1A1D26',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 8,
  },
  image: {
    borderRadius: 36,
  },
  textContainer: {
    alignItems: 'center',
    paddingHorizontal: 28,
  },
  title: {
    textAlign: 'center',
    fontSize: 28,
    fontWeight: '900',
    marginBottom: 12,
    color: '#1A1D26', // Premium deep navy/charcoal
    letterSpacing: -0.5,
  },
  text: {
    textAlign: 'center',
    color: '#4B4E56',
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '500',
  },
  buttonWrapper: {
    width: '100%',
    alignItems: 'center',
  },
  button: {
    backgroundColor: '#F3C137', // Deep warm gold accent
    paddingVertical: 18,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#F3C137',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 6,
  },
  buttonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  textButton: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1A1D26',
    letterSpacing: -0.2,
  },
});
