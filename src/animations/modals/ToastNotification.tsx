import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withDelay,
  withSequence,
} from 'react-native-reanimated';
import { SPRINGS } from '@/src/theme/springs';

export default function ToastNotification() {
  const translateY = useSharedValue(-120);

  const showToast = () => {
    // Sequence: Spring down -> Wait 2 seconds -> Spring back up
    translateY.value = withSequence(
      withSpring(60, SPRINGS.snappy),
      withDelay(2500, withSpring(-120, SPRINGS.snappy))
    );
  };

  const toastStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <View style={styles.container}>
      <Pressable onPress={showToast} style={styles.trigger}>
        <Text style={styles.triggerText}>Trigger Toast</Text>
      </Pressable>

      <Animated.View style={[styles.toast, toastStyle]}>
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>✨</Text>
        </View>
        <View style={styles.content}>
          <Text style={styles.title}>Notification</Text>
          <Text style={styles.message}>This is a snappy toast effect!</Text>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0A0A12',
  },
  trigger: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#1E1E28',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#313142',
  },
  triggerText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  toast: {
    position: 'absolute',
    top: 0,
    width: '90%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  iconContainer: {
    width: 40,
    height: 40,
    backgroundColor: '#F3F4F6',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  icon: {
    fontSize: 20,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
  },
  message: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
});
