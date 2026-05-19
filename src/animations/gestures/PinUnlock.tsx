import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, FlatList, Pressable, Dimensions } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withSpring,
  useSharedValue,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

// Definitions & Configs
const DIAL_PAD_SIZE = width * 0.2;
const DIAL_PAD_TEXT_SIZE = DIAL_PAD_SIZE * 0.4;
const SPACING = 20;
const PIN_SIZE = 4;

const DIAL_PAD = [
  1, 2, 3, 
  4, 5, 6, 
  7, 8, 9, 
  '', 0, 'del'
] as const;

type DialpadNumber = typeof DIAL_PAD[number];

// Simple random color helper to replace 'randomcolor' dependency
const getRandomColor = () => {
  const h = Math.floor(Math.random() * 360);
  return {
    primary: `hsl(${h}, 70%, 90%)`,
    secondary: `hsl(${h}, 70%, 20%)`,
  };
};

// Dialpad Button Component Map
type DialPadProps = {
  onPress: (item: DialpadNumber) => void;
  colors: { primary: string; secondary: string };
};

const DialPad = ({ onPress, colors }: DialPadProps) => {
  return (
    <FlatList
      data={DIAL_PAD}
      keyExtractor={(_, index) => index.toString()}
      numColumns={3}
      style={{ flexGrow: 0 }}
      scrollEnabled={false}
      columnWrapperStyle={{ gap: SPACING }}
      contentContainerStyle={{ gap: SPACING }}
      renderItem={({ item }) => {
        const isEmpty = item === '';
        
        return (
          <Pressable
            disabled={isEmpty}
            onPress={() => onPress(item)}
            style={({ pressed }) => [
              { opacity: pressed ? 0.5 : 1 }
            ]}
          >
            <View
              style={[
                styles.dialPadItem,
                {
                  width: DIAL_PAD_SIZE,
                  height: DIAL_PAD_SIZE,
                  borderRadius: DIAL_PAD_SIZE / 2,
                  borderColor: isEmpty ? 'transparent' : colors.secondary,
                  borderWidth: typeof item === 'number' ? 1 : 0,
                },
              ]}
            >
              {item === 'del' ? (
                <Ionicons
                  name="backspace-outline"
                  size={DIAL_PAD_TEXT_SIZE}
                  color={colors.secondary}
                />
              ) : (
                <Text
                  style={[
                    styles.dialPadText,
                    { color: colors.secondary, fontSize: DIAL_PAD_TEXT_SIZE },
                  ]}
                >
                  {item}
                </Text>
              )}
            </View>
          </Pressable>
        );
      }}
    />
  );
};

// Single Pin Dot Component with pure Reanimated
const PinDot = ({ isSelected, color }: { isSelected: boolean; color: string }) => {
  const size = useSharedValue(DIAL_PAD_SIZE / 3);
  const translateY = useSharedValue(0);

  useEffect(() => {
    size.value = withSpring(isSelected ? DIAL_PAD_SIZE / 2 : DIAL_PAD_SIZE / 3, { damping: 14 });
    translateY.value = withSpring(isSelected ? -DIAL_PAD_SIZE / 4 : 0, { damping: 14 });
  }, [isSelected]);

  const animatedStyle = useAnimatedStyle(() => ({
    width: size.value,
    height: size.value,
    borderRadius: size.value / 2,
    backgroundColor: isSelected ? color : `${color}66`,
    transform: [{ translateY: translateY.value }],
  }));

  return <Animated.View style={[styles.pinDot, animatedStyle]} />;
};

// Main Environment Container Logic
export default function PinUnlock() {
  const [code, setCode] = useState<number[]>([]);
  const [colors] = useState(getRandomColor);

  const handlePress = (item: DialpadNumber) => {
    if (item === 'del') {
      setCode((prev) => prev.slice(0, prev.length - 1));
    } else if (typeof item === 'number') {
      if (code.length === PIN_SIZE) return;
      setCode((prev) => [...prev, item]);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.primary }]}>
      
      {/* Visual Dot Pin Indicator Wrapper Container */}
      <View style={styles.pinIndicatorContainer}>
        {Array.from({ length: PIN_SIZE }).map((_, index) => (
          <PinDot 
            key={`pin-${index}`} 
            isSelected={code.length > index} 
            color={colors.secondary}
          />
        ))}
      </View>

      {/* Main Bottom User Key Input Engine Scaffold */}
      <View style={styles.dialPadContainer}>
        <DialPad onPress={handlePress} colors={colors} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pinIndicatorContainer: {
    flexDirection: 'row',
    gap: SPACING * 1.5,
    marginBottom: SPACING * 4,
    height: DIAL_PAD_SIZE,
    alignItems: 'flex-end',
  },
  pinDot: {
    // Handled by animated style
  },
  dialPadContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  dialPadItem: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  dialPadText: {
    fontWeight: 'bold',
  },
});
