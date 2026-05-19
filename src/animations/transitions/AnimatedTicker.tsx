import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, TextProps, Pressable, Dimensions } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withTiming,
  useSharedValue,
} from 'react-native-reanimated';

const { width } = Dimensions.get('window');

// Base text component to standardize styling (monospaced tabular numbers)
type TickProps = TextProps & {
  children: React.ReactNode;
  fontSize: number;
};

const Tick = ({ children, fontSize, style, ...rest }: TickProps) => {
  return (
    <Text
      style={[
        style,
        {
          fontSize,
          lineHeight: fontSize,
          fontVariant: ['tabular-nums'], // Prevents layout shifts during digit transitions
          fontWeight: 'bold',
          color: '#1c1c1e',
          textAlign: 'center',
        },
      ]}
      {...rest}
    >
      {children}
    </Text>
  );
};

// Vertical list handling the scroll animation for an individual digit
type TickerListProps = {
  number: number;
  fontSize: number;
};

const numbersArray = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

const TickerList = ({ number, fontSize }: TickerListProps) => {
  const translateY = useSharedValue(0);

  useEffect(() => {
    translateY.value = withTiming(-fontSize * number, { duration: 450 });
  }, [number, fontSize]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <View style={{ height: fontSize, overflow: 'hidden', width: fontSize * 0.55 }}>
      <Animated.View style={animatedStyle}>
        {numbersArray.map((num, index) => (
          <View key={index} style={{ height: fontSize, justifyContent: 'center', alignItems: 'center' }}>
            <Tick fontSize={fontSize}>
              {num}
            </Tick>
          </View>
        ))}
      </Animated.View>
    </View>
  );
};

// Core Animated Ticker Component
type AnimatedTickerProps = {
  value: number;
  maxFontSize?: number;
};

export const AnimatedTickerContent = ({ value, maxFontSize = 52 }: AnimatedTickerProps) => {
  // Format value into currency structure (ex: $1,234.56)
  const formattedValue = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value);

  const splitValue = formattedValue.split('');

  // Mathematically calculate the perfect font size to fit the screen width
  // Tabular numbers typically occupy ~0.55 to 0.6 of font size in width.
  // We use 0.58 for a safe, snug, perfectly aligned fit on any device width.
  const paddingOffset = 48; // Left/Right margin padding
  const calculatedFontSize = Math.min(
    maxFontSize,
    (width - paddingOffset) / (splitValue.length * 0.58)
  );

  return (
    <View style={styles.tickerContainer}>
      {/* Rendered Animated Row */}
      <View style={[styles.rowWrapper, { height: calculatedFontSize }]}>
        {splitValue.map((char, index) => {
          const parsedNumber = parseInt(char, 10);
          const isNumber = !isNaN(parsedNumber);

          // If the character is a digit (0-9), render the animated scrolling vertical list
          if (isNumber) {
            return (
              <TickerList
                key={`tick-${index}`}
                number={parsedNumber}
                fontSize={calculatedFontSize}
              />
            );
          }

          // If the character is a symbol ($ , .), render it statically in a height-controlled container
          // matching the exact calculatedFontSize to align baseline perfectly with the digits.
          const isCommaOrDot = char === ',' || char === '.';
          return (
            <View
              key={`symbol-${index}`}
              style={{
                height: calculatedFontSize,
                width: calculatedFontSize * (isCommaOrDot ? 0.25 : 0.45),
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <Tick
                fontSize={calculatedFontSize}
                style={{ opacity: 0.3 }}
              >
                {char}
              </Tick>
            </View>
          );
        })}
      </View>
    </View>
  );
};

// Application Data Simulator Wrapper
export default function AnimatedTickerDemo() {
  const [value, setValue] = useState(1234.57);

  const randomize = () => {
    setValue(Math.random() * 10000);
  };

  return (
    <View style={styles.container}>
      <AnimatedTickerContent value={value} />
      
      <Pressable onPress={randomize} style={styles.button}>
        <Text style={styles.buttonText}>Randomize Value</Text>
      </Pressable>
    </View>
  );
}

// Base Component Styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    padding: 20,
  },
  tickerContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  rowWrapper: {
    flexDirection: 'row',
    flexWrap: 'nowrap',
    alignItems: 'center',
    justifyContent: 'center',
  },
  button: {
    marginTop: 60,
    backgroundColor: '#1c1c1e',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});
