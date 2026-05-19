import React from 'react';
import {User, Phone, Bookmark, Settings, Users} from 'lucide-react-native';

export interface MessageType {
  name: string;
  avatarColor: string;
  message: string;
}

export interface DrawerListType {
  name: string;
  Icon: React.ComponentType<{size?: number; color?: string}>;
  navigate: string;
}

export const drawerList: DrawerListType[] = [
  {name: 'My Profile', Icon: User, navigate: 'MyProfile'},
  {name: 'Contacts', Icon: Users, navigate: 'Contacts'},
  {name: 'Calls', Icon: Phone, navigate: 'Calls'},
  {name: 'Saved Message', Icon: Bookmark, navigate: 'SavedMessage'},
  {name: 'Settings', Icon: Settings, navigate: 'Settings'},
];

export const message: MessageType[] = [];

const avatarColors: string[] = [
  '#E91E63', '#9C27B0', '#673AB7', '#3F51B5', '#2196F3',
  '#00BCD4', '#009688', '#4CAF50', '#FF9800', '#F44336',
];

const names: string[] = [
  'Peter Parker', 'Tony Stark', 'Steve Rogers', 'Thor', 'Bruce Banner',
  'Natasha Romanoff', 'Clint Barton', 'Loki', 'Stephen Strange', 'Carol Danvers',
  'Scott Lang', 'Hope van Dyne', 'Wanda Maximoff', 'Vision', 'Sam Wilson',
  'Bucky Barnes', 'Peter Quill', 'Gamora', 'Drax', 'Rocket',
];

const greetings: string[] = [
  'Hello', 'Hi there', 'Hey', 'Greetings', 'Dear', 'Good day',
];

const feelings: string[] = [
  'I hope you are well today.', "How's your day going?",
  'I wanted to say hello.', "I've always admired your work.",
];

const hopes: string[] = [
  "I hope you're having a fantastic day.", 'Wishing you a wonderful day ahead.',
  'I hope life is treating you kindly.', 'Keep shining!',
];

for (let i = 1; i <= 20; i++) {
  const randomColorIndex = Math.floor(Math.random() * avatarColors.length);
  const randomNameIndex = Math.floor(Math.random() * names.length);
  const randomGreeting = greetings[Math.floor(Math.random() * greetings.length)];
  const randomFeeling = feelings[Math.floor(Math.random() * feelings.length)];
  const randomHope = hopes[Math.floor(Math.random() * hopes.length)];

  const messages = `${randomGreeting}, it's ${names[randomNameIndex]}. ${randomFeeling} ${randomHope}`;

  message.push({
    name: names[randomNameIndex],
    avatarColor: avatarColors[randomColorIndex],
    message: messages,
  });
}
