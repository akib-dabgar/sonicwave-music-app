import React from 'react';
import {StyleSheet, View} from 'react-native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {Home, Library, ListMusic, Search} from 'lucide-react-native';
import {FloatingMiniPlayer} from '../components';
import {useAppTheme} from '../hooks';
import {
  HomeScreen,
  LibraryScreen,
  PlaylistsScreen,
  SearchScreen,
} from '../screens';
import type {MainTabParamList, RootStackParamList} from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

function renderTabIcon(
  routeName: keyof MainTabParamList,
  color: string,
  size: number,
): React.ReactNode {
  switch (routeName) {
    case 'Home':
      return <Home size={size} color={color} />;
    case 'Library':
      return <Library size={size} color={color} />;
    case 'Playlists':
      return <ListMusic size={size} color={color} />;
    case 'Search':
      return <Search size={size} color={color} />;
  }
}

export const MainTabNavigator: React.FC = () => {
  const insets = useSafeAreaInsets();
  const rootNav =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {colors, layout} = useAppTheme();

  const tabBarTotalHeight = layout.tabBarHeight + insets.bottom;

  return (
    <View style={styles.root}>
      <Tab.Navigator
        screenOptions={({route}) => ({
          headerShown: false,
          tabBarActiveTintColor: colors.accent,
          tabBarInactiveTintColor: colors.textMuted,
          tabBarLabelStyle: styles.tabLabel,
          tabBarIcon: ({color, size}) => renderTabIcon(route.name, color, size),
          tabBarStyle: {
            position: 'absolute',
            backgroundColor: colors.tabBarBg,
            borderTopColor: colors.glassBorder,
            borderTopWidth: 1,
            height: tabBarTotalHeight,
            paddingTop: 6,
            paddingBottom: Math.max(insets.bottom, 8),
            elevation: 0,
          },
        })}>
        <Tab.Screen name="Home" component={HomeScreen} />
        <Tab.Screen name="Library" component={LibraryScreen} />
        <Tab.Screen name="Playlists" component={PlaylistsScreen} />
        <Tab.Screen name="Search" component={SearchScreen} />
      </Tab.Navigator>

      <FloatingMiniPlayer
        bottomOffset={tabBarTotalHeight + 10}
        onExpand={() => rootNav.navigate('NowPlaying')}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
});
