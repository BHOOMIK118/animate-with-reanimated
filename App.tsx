import FontAwesome from '@expo/vector-icons/FontAwesome';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { NavigationContainer, DarkTheme, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import React, { useEffect } from 'react';
import { useColorScheme } from 'react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import 'react-native-reanimated';
import './src/theme/global.css';

// Screen imports
import GalleryScreen from './src/features/gallery/GalleryScreen';
import PlaygroundScreen from './src/features/playground/PlaygroundScreen';
import { LiquidDemo } from './src/animations/shaders/LiquidDemo';
import PreviewScreen from './src/features/preview/PreviewScreen';

// Types
export type HomeTabParamList = {
  Gallery: undefined;
  Playground: undefined;
  Shader: undefined;
};

export type RootStackParamList = {
  HomeTabs: undefined;
  AnimationDetail: { id: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<HomeTabParamList>();

const queryClient = new QueryClient();

SplashScreen.preventAutoHideAsync();

function TabIcon(props: {
  name: React.ComponentProps<typeof FontAwesome>['name'];
  color: string;
}) {
  return <FontAwesome size={22} style={{ marginBottom: -3 }} {...props} />;
}

function HomeTabs() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#7C3AED',
        tabBarInactiveTintColor: isDark ? '#64748B' : '#9CA3AF',
        tabBarStyle: {
          display: 'none', // Hidden tab bar matching original TabLayout
        },
        headerStyle: {
          backgroundColor: isDark ? '#0A0A12' : '#FFFFFF',
        },
        headerTintColor: isDark ? '#F1F5F9' : '#111827',
        headerShadowVisible: false,
      }}
    >
      <Tab.Screen
        name="Gallery"
        component={GalleryScreen}
        options={{
          title: 'Animations',
          headerShown: false,
          tabBarIcon: ({ color }) => <TabIcon name="th-large" color={color} />,
        }}
      />
      <Tab.Screen
        name="Playground"
        component={PlaygroundScreen}
        options={{
          title: 'Playground',
          tabBarIcon: ({ color }) => <TabIcon name="flask" color={color} />,
        }}
      />
      <Tab.Screen
        name="Shader"
        component={LiquidDemo}
        options={{
          title: 'Shader',
          tabBarIcon: ({ color }) => <TabIcon name="magic" color={color} />,
        }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  const [loaded, error] = useFonts({
    SpaceMono: require('./assets/fonts/SpaceMono-Regular.ttf'),
    ...FontAwesome.font,
  });

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  const colorScheme = useColorScheme();

  if (!loaded) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <NavigationContainer theme={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
          <Stack.Navigator>
            <Stack.Screen
              name="HomeTabs"
              component={HomeTabs}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="AnimationDetail"
              component={PreviewScreen}
              options={{
                headerShown: false,
                animation: 'slide_from_right',
              }}
            />
          </Stack.Navigator>
        </NavigationContainer>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
