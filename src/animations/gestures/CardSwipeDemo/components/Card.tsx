import {StyleSheet, Text, View, useWindowDimensions} from 'react-native';
import React from 'react';
import Animated, {
  SharedValue,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import {DataType} from '../data/data';
import {Gesture, GestureDetector} from 'react-native-gesture-handler';

type Props = {
  newData: DataType[];
  setNewData: React.Dispatch<React.SetStateAction<DataType[]>>;
  maxVisibleItems: number;
  item: DataType;
  index: number;
  dataLength: number;
  animatedValue: SharedValue<number>;
  currentIndex: number;
  setCurrentIndex: React.Dispatch<React.SetStateAction<number>>;
};

const Card = ({
  newData,
  setNewData,
  maxVisibleItems,
  item,
  index,
  dataLength,
  animatedValue,
  currentIndex,
  setCurrentIndex,
}: Props) => {
  const {width} = useWindowDimensions();
  const translateX = useSharedValue(0);
  const direction = useSharedValue(0);

  const pan = Gesture.Pan()
    .onUpdate(e => {
      const isSwipeRight = e.translationX > 0;
      direction.value = isSwipeRight ? 1 : -1;

      if (currentIndex === index) {
        translateX.value = e.translationX;
        animatedValue.value = interpolate(
          Math.abs(e.translationX),
          [0, width],
          [index, index + 1],
        );
      }
    })
    .onEnd(e => {
      if (currentIndex === index) {
        if (Math.abs(e.translationX) > 150 || Math.abs(e.velocityX) > 1000) {
          translateX.value = withTiming(width * direction.value, {duration: 300}, () => {
            runOnJS(setNewData)([...newData, newData[currentIndex]]);
            runOnJS(setCurrentIndex)(currentIndex + 1);
          });
          animatedValue.value = withTiming(currentIndex + 1, {duration: 300});
        } else {
          translateX.value = withTiming(0, {duration: 400});
          animatedValue.value = withTiming(currentIndex, {duration: 400});
        }
      }
    });

  const animatedStyle = useAnimatedStyle(() => {
    const currentItem = index === currentIndex;

    const translateY = interpolate(
      animatedValue.value,
      [index - 1, index],
      [-30, 0],
    );

    const scale = interpolate(
      animatedValue.value,
      [index - 1, index],
      [0.9, 1],
    );

    const rotateZ = interpolate(
      Math.abs(translateX.value),
      [0, width],
      [0, 20],
    );

    const opacity = interpolate(
      animatedValue.value + maxVisibleItems,
      [index, index + 1],
      [0, 1],
    );

    return {
      transform: [
        {translateY: currentItem ? 0 : translateY},
        {scale: currentItem ? 1 : scale},
        {translateX: translateX.value},
        {
          rotateZ: currentItem ? `${direction.value * rotateZ}deg` : '0deg',
        },
      ] as any,
      opacity: index < currentIndex + maxVisibleItems ? 1 : opacity,
    };
  });

  const renderCardBrand = () => {
    if (item.type === 'mastercard') {
      return (
        <View style={styles.mastercardContainer}>
          <View style={[styles.circle, {backgroundColor: '#eb001b', marginRight: -8}]} />
          <View style={[styles.circle, {backgroundColor: '#f79e1b', opacity: 0.85}]} />
        </View>
      );
    } else {
      return (
        <Text style={styles.visaText}>VISA</Text>
      );
    }
  };

  return (
    <GestureDetector gesture={pan}>
      <Animated.View
        style={[
          styles.container,
          {backgroundColor: item.backgroundColor, zIndex: dataLength - index},
          animatedStyle,
        ]}>
        <View style={styles.top}>
          <Text style={styles.textName}>{item.name}</Text>
          {renderCardBrand()}
        </View>
        <View style={styles.middle}>
          <Text style={styles.textNumber}>{item.number}</Text>
        </View>
        <View style={styles.bottom}>
          <View style={styles.metaCol}>
            <Text style={styles.metaLabel}>VALID THRU</Text>
            <Text style={styles.metaValue}>{item.exp}</Text>
          </View>
          <View style={styles.metaCol}>
            <Text style={styles.metaLabel}>CVV</Text>
            <Text style={styles.metaValue}>{item.cvv}</Text>
          </View>
        </View>
      </Animated.View>
    </GestureDetector>
  );
};

export default Card;

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    width: 340,
    height: 200,
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 10},
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 8,
  },
  top: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  textName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    letterSpacing: 0.5,
  },
  mastercardContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  circle: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  visaText: {
    color: 'white',
    fontSize: 20,
    fontWeight: '900',
    fontStyle: 'italic',
    letterSpacing: 0.5,
  },
  middle: {
    flex: 2,
    justifyContent: 'center',
  },
  textNumber: {
    fontSize: 22,
    fontWeight: 'bold',
    color: 'white',
    letterSpacing: 1.5,
  },
  bottom: {
    flex: 1,
    flexDirection: 'row',
    gap: 48,
  },
  metaCol: {
    flexDirection: 'column',
  },
  metaLabel: {
    fontSize: 9,
    color: 'rgba(255, 255, 255, 0.6)',
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 4,
  },
  metaValue: {
    fontSize: 14,
    color: 'white',
    fontWeight: '600',
  },
});
