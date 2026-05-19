import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {
  Play,
  Music,
  Disc,
  Send,
  Play as Youtube,
  Tv,
  Gamepad2,
} from 'lucide-react-native';
import {ActivityType} from '../data/data';

type Props = {
  item: ActivityType;
};

const Activity = ({item}: Props) => {
  const getIconDetails = (iconName: string) => {
    switch (iconName) {
      case 'play':
        return {
          icon: <Play size={20} color="#ef4444" fill="#ef4444" />,
          bgColor: 'rgba(239, 68, 68, 0.1)',
        };
      case 'music':
        return {
          icon: <Music size={20} color="#10b981" />,
          bgColor: 'rgba(16, 185, 129, 0.1)',
        };
      case 'disc':
        return {
          icon: <Disc size={20} color="#ec4899" />,
          bgColor: 'rgba(236, 72, 153, 0.1)',
        };
      case 'send':
        return {
          icon: <Send size={20} color="#3b82f6" fill="#3b82f6" />,
          bgColor: 'rgba(59, 130, 246, 0.1)',
        };
      case 'youtube':
        return {
          icon: <Youtube size={20} color="#ef4444" />,
          bgColor: 'rgba(239, 68, 68, 0.15)',
        };
      case 'tv':
        return {
          icon: <Tv size={20} color="#a1a1aa" />,
          bgColor: 'rgba(161, 161, 170, 0.1)',
        };
      case 'gamepad':
        return {
          icon: <Gamepad2 size={20} color="#6366f1" />,
          bgColor: 'rgba(99, 102, 241, 0.1)',
        };
      default:
        return {
          icon: <Send size={20} color="white" />,
          bgColor: 'rgba(255, 255, 255, 0.1)',
        };
    }
  };

  const {icon, bgColor} = getIconDetails(item.iconName);

  return (
    <View style={styles.container}>
      <View style={[styles.iconWrapper, {backgroundColor: bgColor}]}>
        {icon}
      </View>
      <View style={styles.nameContainer}>
        <Text style={styles.textName}>{item.name}</Text>
        <Text style={styles.textDate}>{item.date}</Text>
      </View>
      <Text style={styles.textPrice}>{item.price}</Text>
    </View>
  );
};

export default Activity;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginVertical: 10,
    marginHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  iconWrapper: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textName: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  textDate: {
    color: '#a1a1aa',
    fontSize: 13,
    marginTop: 2,
  },
  nameContainer: {
    flex: 1,
    marginHorizontal: 16,
  },
  textPrice: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
