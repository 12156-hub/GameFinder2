const FALLBACK_KEY = 'c3523a6cffa14b08ae002b8b87fe7eed';

export const RAWG_API_KEY =
  process.env.EXPO_PUBLIC_RAWG_API_KEY && process.env.EXPO_PUBLIC_RAWG_API_KEY.length > 0
    ? process.env.EXPO_PUBLIC_RAWG_API_KEY
    : FALLBACK_KEY;

