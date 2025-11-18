import 'react-native-gesture-handler';
import 'react-native-url-polyfill/auto';
import React, { useCallback, useMemo, useState, useEffect } from 'react';
import { NavigationContainer, DarkTheme, Theme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { HomeScreen } from './src/screens/HomeScreen';
import { SearchScreen } from './src/screens/SearchScreen';
import { FavoritesScreen } from './src/screens/FavoritesScreen';
import { GameDetailScreen } from './src/screens/GameDetailScreen';
import { SplashScreen } from './src/screens/SplashScreen';
import type { RootStackParamList, TabParamList, TrendingGame } from './src/types/navigation';

const Stack = createStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

const ACCENT = '#00D4FF';
const BACKGROUND = '#121212';

const AppTheme: Theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: BACKGROUND,
    card: '#1F1F1F',
    primary: ACCENT,
    border: '#1F2937',
    text: '#FFFFFF',
  },
};

const createGameSummary = (game: TrendingGame) => {
  const ratingText =
    game.rating !== null ? `${game.rating.toFixed(1)}/5 on RAWG` : 'an unrated status on RAWG';
  const platformsText =
    game.platforms.length > 0 ? game.platforms.join(', ') : 'various platforms';

  return `${game.title} currently holds ${ratingText} and is available on ${platformsText}.`;
};

const TabNavigator = ({
  onNavigateToDetail,
}: {
  onNavigateToDetail: (game: TrendingGame) => void;
}) => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      headerShown: false,
      tabBarStyle: {
        backgroundColor: '#1A1A1A',
        borderTopColor: '#1F2937',
      },
      tabBarActiveTintColor: ACCENT,
      tabBarInactiveTintColor: '#6B7280',
      tabBarIcon: ({ color, size }) => {
        const iconMap: Record<keyof TabParamList, keyof typeof Ionicons.glyphMap> = {
          Home: 'game-controller',
          Search: 'search',
          Favorites: 'heart',
        };
        const iconName = iconMap[route.name];
        return <Ionicons name={iconName} size={size} color={color} />;
      },
    })}
  >
    <Tab.Screen name="Home">
      {() => <HomeScreen onOpenDetail={onNavigateToDetail} />}
    </Tab.Screen>
    <Tab.Screen name="Search">
      {() => <SearchScreen onOpenDetail={onNavigateToDetail} />}
    </Tab.Screen>
    <Tab.Screen name="Favorites">
      {() => <FavoritesScreen onOpenDetail={onNavigateToDetail} />}
    </Tab.Screen>
  </Tab.Navigator>
);

export default function App() {
  const [isSplashVisible, setIsSplashVisible] = useState(true);
  const navigationRef =
    React.useRef<import('@react-navigation/native').NavigationContainerRef<RootStackParamList>>(null);

  useEffect(() => {
    const timer = setTimeout(() => setIsSplashVisible(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  const handleNavigateToDetail = useCallback((game: TrendingGame) => {
    navigationRef.current?.navigate('GameDetail', {
      id: game.id,
      title: game.title,
      summary: createGameSummary(game),
    });
  }, []);

  const screenOptions = useMemo(
    () => ({
      headerStyle: { backgroundColor: '#1A1A1A' },
      headerTintColor: '#FFFFFF',
      headerTitleStyle: { fontWeight: '600' as const },
    }),
    [],
  );

  if (isSplashVisible) {
    return <SplashScreen />;
  }

  return (
    <NavigationContainer ref={navigationRef} theme={AppTheme}>
      <StatusBar style="light" />
      <Stack.Navigator screenOptions={screenOptions}>
        <Stack.Screen name="RootTabs" options={{ headerShown: false }}>
          {() => <TabNavigator onNavigateToDetail={handleNavigateToDetail} />}
        </Stack.Screen>
        <Stack.Screen
          name="GameDetail"
          component={GameDetailScreen}
          options={{ title: 'Game Details' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

