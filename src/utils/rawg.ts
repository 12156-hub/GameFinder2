import type { TrendingGame } from '../types/navigation';

export type RawgGame = {
  id: number;
  name: string;
  rating: number;
  background_image?: string;
  platforms?: { platform?: { name?: string } }[];
};

export const mapRawgGameToTrending = (raw: RawgGame): TrendingGame => {
  const platforms =
    raw.platforms
      ?.map((item) => item.platform?.name)
      .filter((name): name is string => Boolean(name)) ?? [];

  return {
    id: String(raw.id),
    title: raw.name ?? 'Unknown Title',
    rating: typeof raw.rating === 'number' ? raw.rating : null,
    backgroundImage: raw.background_image ?? null,
    platforms,
  };
};

