import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../navigators/CustomDrawerRootNavigator';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

function useTypeSafeNavigation() {
  const navigation = useNavigation<NavigationProp>();
  return navigation;
}

export default useTypeSafeNavigation;
