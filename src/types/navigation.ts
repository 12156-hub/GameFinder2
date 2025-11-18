export type RootStackParamList = {
  RootTabs: undefined;
  GameDetail: {
    id: string;
    title: string;
    summary?: string;
  };
};

export type TabParamList = {
  Home: undefined;
  Search: undefined;
  Favorites: undefined;
};

export type TrendingGame = {
  id: string;
  title: string;
  rating: number | null;
  backgroundImage: string | null;
  platforms: string[];
};

