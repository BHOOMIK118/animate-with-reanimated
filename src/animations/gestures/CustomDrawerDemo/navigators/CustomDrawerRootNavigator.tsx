import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import Chat from '../screens/Chat';
import MyProfile from '../screens/MyProfile';
import Contacts from '../screens/Contacts';
import Calls from '../screens/Calls';
import SavedMessage from '../screens/SavedMessage';
import Settings from '../screens/Settings';

export type RootStackParamList = {
  Chat: undefined;
  MyProfile: undefined;
  Contacts: undefined;
  Calls: undefined;
  SavedMessage: undefined;
  Settings: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const CustomDrawerRootNavigator = () => {
  return (
    <Stack.Navigator
      initialRouteName="Chat"
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        contentStyle: {backgroundColor: '#1d2733'},
      }}>
      <Stack.Screen name="Chat" component={Chat} />
      <Stack.Screen name="MyProfile" component={MyProfile} />
      <Stack.Screen name="Contacts" component={Contacts} />
      <Stack.Screen name="Calls" component={Calls} />
      <Stack.Screen name="SavedMessage" component={SavedMessage} />
      <Stack.Screen name="Settings" component={Settings} />
    </Stack.Navigator>
  );
};

export default CustomDrawerRootNavigator;
