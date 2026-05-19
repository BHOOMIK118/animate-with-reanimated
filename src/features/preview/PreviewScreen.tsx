import React, { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ANIMATIONS } from '@/src/data/animations';
import {
  ChevronLeft,
  Heart,
} from 'lucide-react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

type RootStackParamList = {
  AnimationDetail: { id: string };
};

export default function PreviewScreen() {
  const route = useRoute<RouteProp<RootStackParamList, 'AnimationDetail'>>();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const [liked, setLiked] = useState(false);

  const { id } = route.params;
  const meta = ANIMATIONS.find((a) => a.id === id);

  if (!meta) {
    return (
      <View style={[styles.root, { paddingTop: insets.top }]}>
        <Text style={styles.notFound}>Animation not found: {id}</Text>
      </View>
    );
  }

  const Component = meta.component;

  return (
    <View style={styles.root}>
      {/* Full Screen Animation Section */}
      <View style={styles.fullscreenContainer}>
        <Component />
      </View>

      {/* Side Overlay Controls */}
      <View style={styles.sideControls}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={styles.iconSquare}
          hitSlop={12}
        >
          <ChevronLeft color="black" size={20} />
        </Pressable>
        <Pressable
          onPress={() => setLiked(!liked)}
          style={styles.iconSquare}
          hitSlop={12}
        >
          <Heart
            color={liked ? '#EF4444' : 'black'}
            fill={liked ? '#EF4444' : 'transparent'}
            size={20}
          />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0A0A12', // Match the animation dark theme by default
  },
  notFound: {
    color: '#EF4444',
    fontSize: 14,
    padding: 20,
    textAlign: 'center',
  },
  fullscreenContainer: {
    flex: 1,
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
  },
  sideControls: {
    position: 'absolute',
    left: 20,
    top: '20%',
    zIndex: 30,
  },
  iconSquare: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    // shadowColor: '#000',
    // shadowOffset: { width: 0, height: 4 },
    // shadowOpacity: 0.2,
    // shadowRadius: 8,
    // elevation: 5,
  },
});
