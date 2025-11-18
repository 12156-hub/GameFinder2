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
import { RAWG_API_KEY } from '../constants/rawg';
import type { TrendingGame } from '../types/navigation';
import { removeFavoriteId, getFavoriteIds } from '../utils/favorites';
import { mapRawgGameDetailToTrending, RawgGameDetail } from '../utils/rawg';
import { FadeInView } from '@/components/fade-in-view';
import { ErrorModal } from '@/components/error-modal';

type FavoritesScreenProps = {
  onOpenDetail?: (game: TrendingGame) => void;
};

export const FavoritesScreen: React.FC<FavoritesScreenProps> = ({ onOpenDetail }) => {
  const [favorites, setFavorites] = useState<TrendingGame[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isErrorModalVisible, setErrorModalVisible] = useState(false);

  const fetchFavoriteGames = useCallback(
    async (options: { refreshing?: boolean } = {}) => {
      if (!RAWG_API_KEY) {
        setError('RAWG API key missing.');
        setErrorModalVisible(true);
        setFavorites([]);
        setLoading(false);
        setRefreshing(false);
        return;
      }

      if (options.refreshing) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      try {
        const ids = await getFavoriteIds();
        if (ids.length === 0) {
          setFavorites([]);
          return;
        }

        const requests = ids.map((favoriteId) =>
          axios.get<RawgGameDetail>(`https://api.rawg.io/api/games/${favoriteId}`, {
            params: { key: RAWG_API_KEY },
          }),
        );
        const responses = await Promise.all(requests);
        const mapped = responses.map((res) => mapRawgGameDetailToTrending(res.data));
        setFavorites(mapped);
        setError(null);
        setErrorModalVisible(false);
      } catch (err) {
        setError('Unable to load favorites. Pull to refresh.');
        setErrorModalVisible(true);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [],
  );

  useEffect(() => {
    fetchFavoriteGames();
  }, [fetchFavoriteGames]);

  const handleRemove = useCallback(
    async (gameId: string) => {
      await removeFavoriteId(gameId);
      setFavorites((prev) => prev.filter((game) => game.id !== gameId));
    },
    [],
  );

  const handleOpen = useCallback(
    (game: TrendingGame) => {
      onOpenDetail?.(game);
    },
    [onOpenDetail],
  );

  const handleRefresh = useCallback(() => {
    fetchFavoriteGames({ refreshing: true });
  }, [fetchFavoriteGames]);

  const dismissError = useCallback(() => {
    setError(null);
    setErrorModalVisible(false);
  }, []);

  const renderCard = useCallback(
    ({ item }: { item: TrendingGame }) => (
      <TouchableOpacity style={styles.card} onPress={() => handleOpen(item)}>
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
          <TouchableOpacity style={styles.removeButton} onPress={() => handleRemove(item.id)}>
            <Text style={styles.removeButtonText}>Remove</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    ),
    [handleOpen, handleRemove],
  );

  const emptyContent = useMemo(() => {
    if (loading) {
      return null;
    }
    if (error) {
      return (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>Unable to load favorites</Text>
          <Text style={styles.emptySubtitle}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={handleRefresh}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      );
    }
    return (
      <View style={styles.emptyState}>
        <Text style={styles.emptyTitle}>No favorites yet</Text>
        <Text style={styles.emptySubtitle}>
          Add games from the Home or Search tabs to see them here.
        </Text>
      </View>
    );
  }, [error, handleRefresh, loading]);

  if (loading && !refreshing) {
    return (
      <FadeInView style={styles.loadingState}>
        <ActivityIndicator size="large" color="#00D4FF" />
        <Text style={styles.loadingText}>Loading favorites...</Text>
      </FadeInView>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Favorites</Text>
      <Text style={styles.subheading}>Jump back into your saved RAWG picks</Text>
      <FadeInView style={{ flex: 1 }}>
        <FlatList
          data={favorites}
          keyExtractor={(item) => item.id}
          renderItem={renderCard}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          contentContainerStyle={[
            styles.listContent,
            favorites.length === 0 && styles.listContentEmpty,
          ]}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor="#00D4FF"
              colors={['#00D4FF']}
            />
          }
          ListEmptyComponent={emptyContent}
        />
      </FadeInView>
      <ErrorModal
        visible={isErrorModalVisible}
        message={error}
        onDismiss={dismissError}
        title="Favorites error"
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
    paddingBottom: 24,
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
  removeButton: {
    alignSelf: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#FF3B30',
  },
  removeButtonText: {
    color: '#FF3B30',
    fontSize: 13,
    fontWeight: '600',
  },
  emptyState: {
    borderWidth: 1,
    borderColor: '#1F2937',
    borderRadius: 16,
    padding: 24,
    backgroundColor: '#1F1F1F',
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  emptySubtitle: {
    color: '#9CA3AF',
    fontSize: 14,
    textAlign: 'center',
  },
  retryButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#00D4FF',
  },
  retryButtonText: {
    color: '#00D4FF',
    fontWeight: '600',
  },
  loadingState: {
    flex: 1,
    backgroundColor: '#121212',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    color: '#9CA3AF',
    fontSize: 14,
  },
});

