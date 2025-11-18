import axios from 'axios';
import debounce from 'lodash.debounce';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import type { TrendingGame } from '../types/navigation';
import { RAWG_API_KEY } from '../constants/rawg';
import { mapRawgGameToTrending, RawgGame } from '../utils/rawg';
import { FadeInView } from '@/components/fade-in-view';
import { ErrorModal } from '@/components/error-modal';

type SearchScreenProps = {
  onOpenDetail?: (game: TrendingGame) => void;
};

const RAWG_SEARCH_ENDPOINT = 'https://api.rawg.io/api/games';

export const SearchScreen: React.FC<SearchScreenProps> = ({ onOpenDetail }) => {
  const [query, setQuery] = useState('');
  const [games, setGames] = useState<TrendingGame[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [isErrorModalVisible, setErrorModalVisible] = useState(false);

  const performSearch = useCallback(
    async (searchText: string) => {
      const trimmed = searchText.trim();

      if (!trimmed) {
        setGames([]);
        setError(null);
        setIsSearching(false);
        setHasSearched(false);
        return;
      }

      if (!RAWG_API_KEY) {
        setError('RAWG API key is missing.');
        setErrorModalVisible(true);
        setGames([]);
        return;
      }

      setHasSearched(true);
      setIsSearching(true);
      setError(null);

      try {
        const response = await axios.get<{ results: RawgGame[] }>(RAWG_SEARCH_ENDPOINT, {
          params: {
            key: RAWG_API_KEY,
            search: trimmed,
            page_size: 20,
          },
        });

        const mapped = response.data?.results?.map(mapRawgGameToTrending) ?? [];
        setError(null);
        setErrorModalVisible(false);
        setGames(mapped);
      } catch (err) {
        setError('Unable to search games. Please try again.');
        setErrorModalVisible(true);
      } finally {
        setIsSearching(false);
      }
    },
    [],
  );

  const debouncedSearch = useMemo(() => debounce(performSearch, 400), [performSearch]);

  useEffect(() => {
    return () => {
      debouncedSearch.cancel();
    };
  }, [debouncedSearch]);

  const handleChangeText = useCallback(
    (text: string) => {
      setQuery(text);
      debouncedSearch(text);
    },
    [debouncedSearch],
  );

  const handlePress = useCallback(
    (game: TrendingGame) => {
      onOpenDetail?.(game);
    },
    [onOpenDetail],
  );

  const renderResult = useCallback(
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
    if (!hasSearched || !query) {
      return (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>Start typing to search</Text>
          <Text style={styles.emptySubtitle}>
            Explore RAWG's catalog by entering a title, series, or platform.
          </Text>
        </View>
      );
    }

    if (isSearching) {
      return null;
    }

    return (
      <View style={styles.emptyState}>
        <Text style={styles.emptyTitle}>{error ? 'No matches found' : 'No results'}</Text>
        <Text style={styles.emptySubtitle}>
          {error ?? 'Try refining your search query and check back again.'}
        </Text>
      </View>
    );
  }, [error, hasSearched, isSearching, query]);

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Search Games</Text>
      <Text style={styles.subheading}>Find titles across the RAWG catalog in seconds</Text>
      <TextInput
        value={query}
        onChangeText={handleChangeText}
        placeholder="Search by title, franchise, or platform"
        placeholderTextColor="#6B7280"
        style={styles.input}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
      />
      {isSearching && (
        <FadeInView style={styles.loadingState}>
          <ActivityIndicator color="#00D4FF" />
          <Text style={styles.loadingText}>Searching RAWG…</Text>
        </FadeInView>
      )}
      <FadeInView style={{ flex: 1 }}>
        <FlatList
          data={games}
          keyExtractor={(item) => item.id}
          renderItem={renderResult}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          contentContainerStyle={[
            styles.listContent,
            games.length === 0 && styles.listContentEmpty,
          ]}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={listEmptyComponent}
        />
      </FadeInView>
      <ErrorModal
        visible={isErrorModalVisible}
        message={error}
        onDismiss={dismissError}
        title="Search error"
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
  input: {
    backgroundColor: '#1C1C1C',
    color: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#1F2937',
    marginBottom: 16,
  },
  listContent: {
    paddingBottom: 40,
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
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

