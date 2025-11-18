import type { TrendingGame } from '../types/navigation';

export type RawgPlatform = { platform?: { name?: string } };

export type RawgGameBase = {
  id: number;
  name: string;
  rating?: number | null;
  background_image?: string | null;
  platforms?: RawgPlatform[];
};

export type RawgGame = RawgGameBase;

export type RawgGameDetail = RawgGameBase & {
  description?: string;
  description_raw?: string;
  released?: string;
  metacritic?: number;
  background_image_additional?: string;
  genres?: { name: string }[];
  clip?: { video?: string; clip?: string };
};

const normalizePlatforms = (platforms?: RawgPlatform[]): string[] =>
  platforms
    ?.map((item) => item.platform?.name)
    .filter((name): name is string => Boolean(name)) ?? [];

export const mapRawgGameToTrending = (raw: RawgGame): TrendingGame => ({
  id: String(raw.id),
  title: raw.name ?? 'Unknown Title',
  rating: typeof raw.rating === 'number' ? raw.rating : null,
  backgroundImage: raw.background_image ?? null,
  platforms: normalizePlatforms(raw.platforms),
});

export const mapRawgGameDetailToTrending = (raw: RawgGameDetail): TrendingGame => ({
  id: String(raw.id),
  title: raw.name ?? 'Unknown Title',
  rating: typeof raw.rating === 'number' ? raw.rating : null,
  backgroundImage: raw.background_image ?? raw.background_image_additional ?? null,
  platforms: normalizePlatforms(raw.platforms),
});

