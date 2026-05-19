import {FlatList} from 'react-native';
import React from 'react';
import {message} from '../data/data';
import Message from '../components/Message';
import DrawerLayout from '../components/DrawerLayout';

const Chat = () => {
  return (
    <DrawerLayout>
      <FlatList
        showsVerticalScrollIndicator={false}
        data={message}
        renderItem={({item, index}) => {
          return <Message item={item} key={index} />;
        }}
      />
    </DrawerLayout>
  );
};

export default Chat;
