import axios from 'axios';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import type { TrendingGame } from '../types/navigation';
import { RAWG_API_KEY } from '../constants/rawg';
import { mapRawgGameToTrending, RawgGame } from '../utils/rawg';
import { FadeInView } from '@/components/fade-in-view';
import { ErrorModal } from '@/components/error-modal';

type HomeScreenProps = {
  onOpenDetail?: (game: TrendingGame) => void;
};
const RAWG_ENDPOINT =
  'https://api.rawg.io/api/games/lists/greatest?discover=true&ordering=-added&page_size=20';

export const HomeScreen: React.FC<HomeScreenProps> = ({ onOpenDetail }) => {
  const [games, setGames] = useState<TrendingGame[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isErrorModalVisible, setErrorModalVisible] = useState(false);

  const fetchTrendingGames = useCallback(
    async (options: { refreshing?: boolean } = {}) => {
      try {
        if (!RAWG_API_KEY) {
          const message = 'RAWG API key is missing. Please add one to continue.';
          setError(message);
          setErrorModalVisible(true);
          setGames([]);
          return;
        }

        setError(null);
        setErrorModalVisible(false);
        if (options.refreshing) {
          setIsRefreshing(true);
        } else {
          setIsLoading(true);
        }

        const response = await axios.get<{ results: RawgGame[] }>(RAWG_ENDPOINT, {
          params: { key: RAWG_API_KEY },
        });

        const mappedGames =
          response.data?.results?.map(mapRawgGameToTrending).filter(Boolean) ?? [];
        setGames(mappedGames);
      } catch (err) {
        setError('Unable to load trending games. Pull to refresh and try again.');
        setErrorModalVisible(true);
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [],
  );

  useEffect(() => {
    fetchTrendingGames();
  }, [fetchTrendingGames]);

  const handlePress = useCallback(
    (game: TrendingGame) => {
      onOpenDetail?.(game);
    },
    [onOpenDetail],
  );

  const handleRefresh = useCallback(() => {
    fetchTrendingGames({ refreshing: true });
  }, [fetchTrendingGames]);

  const renderCard = useCallback(
    ({ item }: { item: TrendingGame }) => (
      <TouchableOpacity style={styles.card} onPress={() => handlePress(item)}>
        {item.backgroundImage ? (
          <Image source={{ uri: item.backgroundImage }} style={styles.cardImage} />
        ) : (
          <View style={styles.placeholderImage}>
            <Text style={styles.placeholderText}>No image</Text>
          </View>
        )}
        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>{item.title}</Text>
          <Text style={styles.cardRating}>
            ⭐ {item.rating !== null ? item.rating.toFixed(1) : 'N/A'}
          </Text>
          {item.platforms.length > 0 ? (
            <Text style={styles.cardPlatforms} numberOfLines={2}>
              {item.platforms.join(' • ')}
            </Text>
          ) : (
            <Text style={styles.cardPlatformsMuted}>Platforms unavailable</Text>
          )}
          <Text style={styles.cardLink}>View details</Text>
        </View>
      </TouchableOpacity>
    ),
    [handlePress],
  );

  const dismissError = useCallback(() => {
    setError(null);
    setErrorModalVisible(false);
  }, []);

  const listEmptyComponent = useMemo(() => {
    if (isLoading) {
      return null;
    }

    return (
      <View style={styles.emptyState}>
        <Text style={styles.emptyTitle}>{error ? 'Something went wrong' : 'No games found'}</Text>
        <Text style={styles.emptySubtitle}>
          {error ?? 'Check back later for the most popular games on RAWG.'}
        </Text>
      </View>
    );
  }, [error, isLoading]);

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Trending Games</Text>
      <Text style={styles.subheading}>Swipe down to refresh the latest RAWG picks</Text>
      {isLoading && games.length === 0 ? (
        <FadeInView style={styles.loadingState}>
          <ActivityIndicator size="large" color="#00D4FF" />
          <Text style={styles.loadingText}>Fetching games…</Text>
        </FadeInView>
      ) : (
        <FadeInView style={{ flex: 1 }}>
          <FlatList
          data={games}
          keyExtractor={(item) => item.id}
          renderItem={renderCard}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          contentContainerStyle={[
            styles.listContent,
            games.length === 0 && styles.listContentEmpty,
          ]}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor="#00D4FF"
              colors={['#00D4FF']}
            />
          }
          ListEmptyComponent={listEmptyComponent}
        />
        </FadeInView>
      )}
      <ErrorModal
        visible={isErrorModalVisible}
        message={error}
        onDismiss={dismissError}
        title="Unable to fetch games"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  heading: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '600',
    marginBottom: 4,
  },
  subheading: {
    color: '#9CA3AF',
    fontSize: 14,
    marginBottom: 20,
  },
  listContent: {
    paddingBottom: 16,
  },
  listContentEmpty: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  separator: {
    height: 16,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: '#1F1F1F',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1F2937',
  },
  cardImage: {
    width: 90,
    height: 120,
    borderRadius: 14,
    marginRight: 16,
  },
  placeholderImage: {
    width: 90,
    height: 120,
    borderRadius: 14,
    marginRight: 16,
    backgroundColor: '#111827',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#1F2937',
  },
  placeholderText: {
    color: '#6B7280',
    fontSize: 12,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  cardRating: {
    color: '#FBBF24',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  cardPlatforms: {
    color: '#9CA3AF',
    fontSize: 13,
    marginBottom: 12,
  },
  cardPlatformsMuted: {
    color: '#6B7280',
    fontSize: 13,
    marginBottom: 12,
  },
  cardLink: {
    color: '#00D4FF',
    fontSize: 14,
    fontWeight: '600',
  },
  loadingState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    color: '#9CA3AF',
    fontSize: 14,
  },
  emptyState: {
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtitle: {
    color: '#9CA3AF',
    fontSize: 14,
    textAlign: 'center',
  },
});

