import {StyleSheet, Text, View} from 'react-native';
import React from 'react';
import DrawerLayout from '../components/DrawerLayout';

const Contacts = () => {
  return (
    <DrawerLayout>
      <View style={styles.content}>
        <Text style={styles.text}>Contacts Screen</Text>
      </View>
    </DrawerLayout>
  );
};

export default Contacts;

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
