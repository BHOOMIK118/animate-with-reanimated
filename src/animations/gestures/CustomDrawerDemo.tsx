import React from 'react';
import {NavigationContainer, NavigationIndependentTree} from '@react-navigation/native';
import CustomDrawerRootNavigator from './CustomDrawerDemo/navigators/CustomDrawerRootNavigator';

const CustomDrawerDemo = () => {
  return (
    <NavigationIndependentTree>
      <NavigationContainer>
        <CustomDrawerRootNavigator />
      </NavigationContainer>
    </NavigationIndependentTree>
  );
};

export default CustomDrawerDemo;
