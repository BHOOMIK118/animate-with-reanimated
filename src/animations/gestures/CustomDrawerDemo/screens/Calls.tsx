import {StyleSheet, Text, View} from 'react-native';
import React from 'react';
import DrawerLayout from '../components/DrawerLayout';

const Calls = () => {
  return (
    <DrawerLayout>
      <View style={styles.content}>
        <Text style={styles.text}>Calls Screen</Text>
      </View>
    </DrawerLayout>
  );
};

export default Calls;

const styles = StyleSheet.create({
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    fontSize: 20,
    color: 'white',
    fontWeight: 'bold',
  },
});
