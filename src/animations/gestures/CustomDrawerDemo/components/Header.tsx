import {Pressable, StyleSheet, View} from 'react-native';
import React from 'react';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {SharedValue} from 'react-native-reanimated';
import {Menu} from 'lucide-react-native';

type Props = {
  active: SharedValue<boolean>;
};

const Header = ({active}: Props) => {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.container, {paddingTop: insets.top}]}>
      <Pressable
        style={styles.ham}
        onPress={() => {
          active.value = true;
        }}>
        <Menu size={28} color="white" />
      </Pressable>
    </View>
  );
};

export default Header;

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#252d3a',
    padding: 20,
  },
  ham: {
    width: 34,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
