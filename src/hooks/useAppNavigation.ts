import { useNavigation, NavigationProp } from '@react-navigation/native';
import { AnimationMeta } from '@/src/constants/animationSchema';

export type RootStackParamList = {
  HomeTabs: undefined;
  AnimationDetail: { id: string };
};

export function useAppNavigation() {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();

  return {
    goToAnimation: (meta: AnimationMeta) => {
      // component cannot survive JSON serialisation — pass only id.
      // The detail screen looks up the live component from the ANIMATIONS registry.
      navigation.navigate('AnimationDetail', { id: meta.id });
    },
    goBack: () => navigation.goBack(),
  };
}
