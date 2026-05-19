import React from 'react';
import { StyleSheet, View, Text, Image } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  interpolate,
  interpolateColor,
  FadeInRight,
  runOnJS,
} from 'react-native-reanimated';

// 1. Data Mock and System Constants
const AVATAR_SIZE = 36;
const SPACING = 4;

type User = {
  name: string;
  score: number;
};

const USERS: User[] = [
  { name: 'Alice', score: 80 },
  { name: 'Bob', score: 140 },
  { name: 'Charlie', score: 60 },
  { name: 'David', score: 110 },
  { name: 'Eve', score: 200 }, // Our target 1st place champion
  { name: 'Frank', score: 100 },
];

// 2. Individual Leaderboard Podium Profile Component
type PlaceProps = {
  user: User;
  index: number;
  animValue: Animated.SharedValue<number>;
  onFinish?: () => void;
};

const Place = ({ user, index, animValue, onFinish }: PlaceProps) => {
  
  // Drives the structural expansion height of the bar based on the user's score metric
  const barStyle = useAnimatedStyle(() => {
    // Ensures the bar never collapses smaller than the Avatar container base itself
    const minHeight = AVATAR_SIZE + SPACING * 2;
    const targetHeight = Math.max(user.score, minHeight);
    
    const height = interpolate(
      animValue.value,
      [0, 1],
      [minHeight, targetHeight]
    );

    // Apply special gold highlighting tint interpolation dynamically if the user is in 1st Place (Highest Score)
    // In our mock USERS, Eve (index 4) has 200.
    const backgroundColor = interpolateColor(
      animValue.value,
      [0, 1],
      [
        'rgba(0, 0, 0, 0.05)',
        user.score === 200 ? '#FFD700' : 'rgba(0, 0, 0, 0.05)'
      ]
    );

    return { height, backgroundColor };
  });

  // Delays score text opacity fade-in until the bar has physically grown 50% of its target path
  const textStyle = useAnimatedStyle(() => {
    const opacity = interpolate(animValue.value, [0, 0.5, 1], [0, 0, 1]);
    return { opacity };
  });

  return (
    <Animated.View
      entering={FadeInRight.delay(index * 100)
        .springify()
        .damping(20)
        .mass(0.5)
        .withCallback((finished) => {
          // If this is the final avatar animating onto the screen, trigger the layout bar expansion
          if (finished && onFinish) {
            runOnJS(onFinish)();
          }
        })}
      style={styles.placeContainer}
    >
      {/* Delayed Score Label */}
      <Animated.Text style={[styles.scoreText, textStyle]}>
        {user.score}
      </Animated.Text>

      {/* Expanding Colored Layout Bar Wrapper */}
      <Animated.View style={[styles.barWrapper, barStyle]}>
        <View style={styles.imageContainer}>
          <Image
            source={{
              uri: `https://api.dicebear.com/7.x/avataaars/png?seed=${user.name}`,
            }}
            style={styles.avatarImage}
          />
        </View>
      </Animated.View>
    </Animated.View>
  );
};

// 3. Main Presentational Hub
export default function Leaderboard() {
  // Master tracker that orchestrates the secondary bar expansion phase
  const expandAnimation = useSharedValue(0);

  // Fired when the final item finishes its layout entrance
  const handleAvatarsFinished = () => {
    expandAnimation.value = withSpring(1, { damping: 15, stiffness: 100 });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Leaderboard</Text>

      <View style={styles.row}>
        {USERS.map((user, index) => (
          <Place
            key={`${user.name}-${index}`}
            user={user}
            index={index}
            animValue={expandAnimation}
            // Only attach the trigger execution to the final user in the array map
            onFinish={index === USERS.length - 1 ? handleAvatarsFinished : undefined}
          />
        ))}
      </View>
    </View>
  );
}

// 4. Style Architectures
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 40,
    color: '#1c1c1e',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end', // Anchor items to bottom-up expanding foundation
    gap: SPACING,
    height: 250, // Static canvas boundary area
  },
  placeContainer: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    width: AVATAR_SIZE + SPACING * 2,
  },
  barWrapper: {
    width: '100%',
    borderRadius: AVATAR_SIZE,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: SPACING,
    overflow: 'hidden',
  },
  imageContainer: {
    width: AVATAR_SIZE,
    aspectRatio: 1,
    borderRadius: AVATAR_SIZE / 2,
    backgroundColor: '#ffffff',
    overflow: 'hidden',
  },
  avatarImage: {
    flex: 1,
    resizeMode: 'cover',
  },
  scoreText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#1c1c1e',
    marginBottom: 4,
  },
});
