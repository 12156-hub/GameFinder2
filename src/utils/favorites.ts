import AsyncStorage from '@react-native-async-storage/async-storage';

const FAVORITES_KEY = 'gamefinder:favorites';

const safeParse = (value: string | null): string[] => {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === 'string') : [];
  } catch {
    return [];
  }
};

export const getFavoriteIds = async (): Promise<string[]> => {
  const stored = await AsyncStorage.getItem(FAVORITES_KEY);
  return safeParse(stored);
};

const setFavoriteIds = (ids: string[]) => AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(ids));

export const addFavoriteId = async (id: string) => {
  const existing = await getFavoriteIds();
  if (existing.includes(id)) {
    return existing;
  }
  const updated = [...existing, id];
  await setFavoriteIds(updated);
  return updated;
};

export const removeFavoriteId = async (id: string) => {
  const existing = await getFavoriteIds();
  const updated = existing.filter((entry) => entry !== id);
  await setFavoriteIds(updated);
  return updated;
};

export const toggleFavoriteId = async (id: string): Promise<boolean> => {
  const existing = await getFavoriteIds();
  if (existing.includes(id)) {
    await setFavoriteIds(existing.filter((entry) => entry !== id));
    return false;
  }
  await setFavoriteIds([...existing, id]);
  return true;
};

export const isFavoriteId = async (id: string): Promise<boolean> => {
  const existing = await getFavoriteIds();
  return existing.includes(id);
};

