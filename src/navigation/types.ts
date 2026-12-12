import type {NavigatorScreenParams} from '@react-navigation/native';

export type MainTabParamList = {
  Home: undefined;
  Library: undefined;
  Playlists: undefined;
  Search: undefined;
};

export type RootStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  NowPlaying: undefined;
  CollectionDetail: {
    title: string;
    subtitle?: string;
    trackIds: string[];
    playlistId?: string;
  };
  PermissionOnboarding: undefined;
  Settings: undefined;
};
