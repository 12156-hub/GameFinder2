import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList } from 'react-native';
import type { TrendingGame } from '../types/navigation';

const TRENDING_GAMES: TrendingGame[] = [
  { id: '1', title: 'Star Quest', genre: 'Action RPG' },
  { id: '2', title: 'Mystic Valley', genre: 'Adventure' },
  { id: '3', title: 'NeoRacer', genre: 'Racing' },
];

type HomeScreenProps = {
  onOpenDetail?: (game: TrendingGame) => void;
};

export const HomeScreen: React.FC<HomeScreenProps> = ({ onOpenDetail }) => {
  const handlePress = (game: TrendingGame) => {
    onOpenDetail?.(game);
  };

  const renderCard = ({ item }: { item: TrendingGame }) => (
    <TouchableOpacity style={styles.card} onPress={() => handlePress(item)}>
      <Text style={styles.cardTitle}>{item.title}</Text>
      <Text style={styles.cardSubtitle}>{item.genre}</Text>
      <Text style={styles.cardLink}>View details</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Trending Games</Text>
      <Text style={styles.subheading}>Tap any title to view quick details</Text>
      <FlatList
        data={TRENDING_GAMES}
        keyExtractor={(item) => item.id}
        renderItem={renderCard}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        contentContainerStyle={styles.listContent}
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
    marginBottom: 24,
  },
  listContent: {
    paddingBottom: 16,
  },
  separator: {
    height: 16,
  },
  card: {
    backgroundColor: '#1F1F1F',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#1F2937',
  },
  cardTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 6,
  },
  cardSubtitle: {
    color: '#9CA3AF',
    fontSize: 14,
    marginBottom: 12,
  },
  cardLink: {
    color: '#00D4FF',
    fontSize: 14,
    fontWeight: '600',
  },
});

