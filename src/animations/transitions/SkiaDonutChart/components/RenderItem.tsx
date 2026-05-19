import {StyleSheet, Text, View, useWindowDimensions} from 'react-native';
import React from 'react';
import Animated, {FadeInDown, FadeOutDown} from 'react-native-reanimated';

export interface ChartItemData {
  value: number;
  percentage: number;
  color: string;
}

type Props = {
  item: ChartItemData;
  index: number;
};

const RenderItem = ({item, index}: Props) => {
  const {width} = useWindowDimensions();
  return (
    <Animated.View
      style={[styles.container, {width: width * 0.9}]}
      entering={FadeInDown.delay(index * 200)}
      exiting={FadeOutDown}>
      <View style={styles.contentContainer}>
        <View style={[styles.color, {backgroundColor: item.color}]} />
        <Text style={styles.text}>{item.percentage}%</Text>
        <Text style={styles.text}>${item.value}</Text>
      </View>
    </Animated.View>
  );
};

export default RenderItem;

const styles = StyleSheet.create({
  container: {
    paddingVertical: 20,
    marginBottom: 10,
    backgroundColor: '#1a1a22',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  contentContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 20,
  },
  color: {
    width: 44,
    height: 44,
    borderRadius: 10,
  },
  text: {
    fontSize: 22,
    fontWeight: 'bold',
    color: 'white',
  },
});
