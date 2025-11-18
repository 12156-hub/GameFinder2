import AsyncStorage from '@react-native-async-storage/async-storage';
import type { RouteProp } from '@react-navigation/native';
import axios from 'axios';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ImageBackground,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import YoutubePlayer from 'react-native-youtube-iframe';
import type { RootStackParamList } from '../types/navigation';
import { RAWG_API_KEY } from '../constants/rawg';

type GameDetailRouteProp = RouteProp<RootStackParamList, 'GameDetail'>;

type GameDetailScreenProps = {
  route: GameDetailRouteProp;
};

type RawgGameDetail = {
  id: number;
  name: string;
  description?: string;
  description_raw?: string;
  released?: string;
  metacritic?: number;
  rating?: number;
  background_image?: string;
  background_image_additional?: string;
  genres?: { name: string }[];
  platforms?: { platform: { name: string } }[];
  clip?: { video?: string; clip?: string };
};

type RawgScreenshot = {
  id: number;
  image: string;
};

type RawgMovie = {
  id: number;
  external_id?: string;
  data?: Record<string, string>;
};

const FAVORITES_KEY = 'gamefinder:favorites';

const extractYoutubeId = (url?: string | null) => {
  if (!url) return null;
  const regex =
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/i;
  const match = url.match(regex);
  if (match?.[1]) {
    return match[1];
  }
  const queryMatch = url.match(/[?&]v=([A-Za-z0-9_-]{11})/);
  return queryMatch?.[1] ?? null;
};

const stripHtml = (input?: string | null) => {
  if (!input) return '';
  return input.replace(/<[^>]*>/g, '');
};

export const GameDetailScreen: React.FC<GameDetailScreenProps> = ({ route }) => {
  const { id, title, summary } = route.params;
  const [detail, setDetail] = useState<RawgGameDetail | null>(null);
  const [screenshots, setScreenshots] = useState<RawgScreenshot[]>([]);
  const [trailerId, setTrailerId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [isUpdatingFavorite, setIsUpdatingFavorite] = useState(false);

  const gameId = route.params.id;

  const heroImage = useMemo(() => {
    return (
      detail?.background_image_additional ||
      detail?.background_image ||
      screenshots[0]?.image ||
      null
    );
  }, [detail, screenshots]);

  const formattedReleaseDate = useMemo(() => {
    if (!detail?.released) return 'Unknown';
    try {
      return new Date(detail.released).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return detail.released;
    }
  }, [detail?.released]);

  const genreList = detail?.genres?.map((g) => g.name).join(' • ') ?? '—';
  const platformList =
    detail?.platforms?.map((item) => item.platform?.name).filter(Boolean).join(' • ') ||
    '—';

  const favoriteLabel = isFavorite ? 'Remove from favorites' : 'Add to favorites';

  const loadFavoriteState = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem(FAVORITES_KEY);
      if (!stored) {
        setIsFavorite(false);
        return;
      }
      const parsed: string[] = JSON.parse(stored);
      setIsFavorite(parsed.includes(gameId));
    } catch {
      // ignore read errors
    }
  }, [gameId]);

  const persistFavorite = useCallback(
    async (nextState: boolean) => {
      setIsUpdatingFavorite(true);
      try {
        const stored = await AsyncStorage.getItem(FAVORITES_KEY);
        const parsed: string[] = stored ? JSON.parse(stored) : [];
        let updated: string[];
        if (nextState) {
          updated = Array.from(new Set([...parsed, gameId]));
        } else {
          updated = parsed.filter((entry) => entry !== gameId);
        }
        await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
        setIsFavorite(nextState);
      } catch {
        // ignore write errors
      } finally {
        setIsUpdatingFavorite(false);
      }
    },
    [gameId],
  );

  const toggleFavorite = useCallback(() => {
    persistFavorite(!isFavorite);
  }, [isFavorite, persistFavorite]);

  const fetchGameData = useCallback(async () => {
    if (!RAWG_API_KEY) {
      setError('RAWG API key missing. Update your environment configuration.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const [detailResponse, screenshotResponse, trailerResponse] = await Promise.all([
        axios.get<RawgGameDetail>(`https://api.rawg.io/api/games/${gameId}`, {
          params: { key: RAWG_API_KEY },
        }),
        axios.get<{ results: RawgScreenshot[] }>(
          `https://api.rawg.io/api/games/${gameId}/screenshots`,
          { params: { key: RAWG_API_KEY } },
        ),
        axios.get<{ results: RawgMovie[] }>(
          `https://api.rawg.io/api/games/${gameId}/movies`,
          { params: { key: RAWG_API_KEY } },
        ),
      ]);

      setDetail(detailResponse.data);
      setScreenshots(screenshotResponse.data?.results ?? []);

      const movieResult = trailerResponse.data?.results?.[0];
      const trailerFromMovie =
        extractYoutubeId(movieResult?.external_id) ??
        extractYoutubeId(movieResult?.data?.max ?? movieResult?.data?.['480']);
      const trailerFromClip =
        extractYoutubeId(detailResponse.data?.clip?.video) ||
        extractYoutubeId(detailResponse.data?.clip?.clip);

      setTrailerId(trailerFromMovie ?? trailerFromClip ?? null);
    } catch (err) {
      console.error('Failed to load RAWG data', err);
      setError('Unable to load game details. Pull to refresh later.');
    } finally {
      setLoading(false);
    }
  }, [gameId]);

  useEffect(() => {
    fetchGameData();
    loadFavoriteState();
  }, [fetchGameData, loadFavoriteState]);

  const descriptionText =
    detail?.description_raw ?? stripHtml(detail?.description) ?? summary ?? 'No description.';

  if (loading) {
    return (
      <View style={styles.loadingState}>
        <ActivityIndicator size="large" color="#00D4FF" />
        <Text style={styles.loadingText}>Loading details...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorState}>
        <Text style={styles.errorTitle}>Something went wrong</Text>
        <Text style={styles.errorSubtitle}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchGameData}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!detail) {
    return null;
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      {heroImage && (
        <ImageBackground source={{ uri: heroImage }} style={styles.heroImage} blurRadius={2}>
          <View style={styles.heroOverlay} />
          <Text style={styles.heroTitle}>{detail.name ?? title}</Text>
        </ImageBackground>
      )}
      <View style={styles.section}>
        <Text style={styles.heading}>Overview</Text>
        <View style={styles.metaGrid}>
          <View style={styles.metaCard}>
            <Text style={styles.metaLabel}>Release Date</Text>
            <Text style={styles.metaValue}>{formattedReleaseDate}</Text>
          </View>
          <View style={styles.metaCard}>
            <Text style={styles.metaLabel}>Metacritic</Text>
            <Text style={styles.metaValue}>
              {detail.metacritic ? `${detail.metacritic}` : 'N/A'}
            </Text>
          </View>
          <View style={styles.metaCard}>
            <Text style={styles.metaLabel}>RAWG Rating</Text>
            <Text style={styles.metaValue}>
              {detail.rating ? detail.rating.toFixed(1) : 'N/A'}
            </Text>
          </View>
        </View>
        <View style={styles.metaRow}>
          <Text style={styles.metaLabel}>Genres</Text>
          <Text style={styles.metaValue}>{genreList}</Text>
        </View>
        <View style={styles.metaRow}>
          <Text style={styles.metaLabel}>Platforms</Text>
          <Text style={styles.metaValue}>{platformList}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.heading}>Description</Text>
        <Text style={styles.description}>{descriptionText}</Text>
      </View>

      {screenshots.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.heading}>Screenshots</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.screenshotRow}>
            {screenshots.map((shot) => (
              <Image key={shot.id} source={{ uri: shot.image }} style={styles.screenshot} />
            ))}
          </ScrollView>
        </View>
      )}

      {trailerId && (
        <View style={styles.section}>
          <Text style={styles.heading}>Trailer</Text>
          <View style={styles.trailer}>
            <YoutubePlayer
              height={210}
              play={false}
              videoId={trailerId}
              webViewProps={{
                allowsFullscreenVideo: true,
              }}
            />
          </View>
        </View>
      )}

      <TouchableOpacity
        style={[styles.favoriteButton, isFavorite && styles.favoriteButtonActive]}
        onPress={toggleFavorite}
        disabled={isUpdatingFavorite}>
        <Text style={styles.favoriteButtonText}>
          {isUpdatingFavorite ? 'Updating...' : favoriteLabel}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#0F1115',
  },
  container: {
    paddingBottom: 40,
  },
  heroImage: {
    height: 240,
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#00000066',
    borderBottomWidth: 1,
    borderColor: '#252934',
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '700',
    zIndex: 1,
  },
  section: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  heading: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 12,
  },
  metaGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  metaCard: {
    flex: 1,
    backgroundColor: '#161922',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: '#1F2937',
  },
  metaLabel: {
    color: '#9CA3AF',
    fontSize: 12,
    marginBottom: 4,
  },
  metaValue: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  metaRow: {
    marginBottom: 12,
  },
  description: {
    color: '#E5E7EB',
    fontSize: 15,
    lineHeight: 22,
  },
  screenshotRow: {
    gap: 12,
  },
  screenshot: {
    width: 220,
    height: 130,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#1F2937',
  },
  trailer: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#1F2937',
  },
  favoriteButton: {
    marginHorizontal: 20,
    marginTop: 12,
    paddingVertical: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#00D4FF',
    alignItems: 'center',
  },
  favoriteButtonActive: {
    backgroundColor: '#00D4FF22',
  },
  favoriteButtonText: {
    color: '#00D4FF',
    fontSize: 16,
    fontWeight: '600',
  },
  loadingState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0F1115',
    gap: 12,
  },
  loadingText: {
    color: '#9CA3AF',
    fontSize: 14,
  },
  errorState: {
    flex: 1,
    backgroundColor: '#0F1115',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    gap: 12,
  },
  errorTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '600',
  },
  errorSubtitle: {
    color: '#9CA3AF',
    fontSize: 14,
    textAlign: 'center',
  },
  retryButton: {
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#00D4FF',
  },
  retryButtonText: {
    color: '#00D4FF',
    fontWeight: '600',
  },
});

