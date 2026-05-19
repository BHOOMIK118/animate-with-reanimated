import {StyleSheet, Text, View} from 'react-native';
import React from 'react';
import {MessageType} from '../data/data';

type Props = {
  item: MessageType;
};

const Message = ({item}: Props) => {
  const initials = item.name
    .split(' ')
    .map(n => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <View style={styles.container}>
      <View style={[styles.avatar, {backgroundColor: item.avatarColor}]}>
        <Text style={styles.initials}>{initials}</Text>
      </View>
      <View style={styles.textContainer}>
        <Text style={styles.textName}>{item.name}</Text>
        <Text style={styles.textMessage} numberOfLines={1} ellipsizeMode="tail">
          {item.message}
        </Text>
      </View>
    </View>
  );
};

export default Message;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 20,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  textContainer: {
    flex: 1,
    gap: 6,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  textName: {
    fontWeight: 'bold',
    color: 'white',
    fontSize: 18,
  },
  textMessage: {
    color: 'rgba(255,255,255,0.55)',
  },
});
