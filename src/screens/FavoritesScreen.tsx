import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export const FavoritesScreen: React.FC = () => (
  <View style={styles.container}>
    <Text style={styles.heading}>Favorites</Text>
    <Text style={styles.subheading}>Save games you want to revisit</Text>
    <View style={styles.emptyState}>
      <Text style={styles.emptyTitle}>No favorites yet</Text>
      <Text style={styles.emptyDescription}>
        Mark games from the Home or Search tabs to keep them handy.
      </Text>
    </View>
  </View>
);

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
  emptyState: {
    borderWidth: 1,
    borderColor: '#1F2937',
    borderRadius: 16,
    padding: 24,
    backgroundColor: '#1F1F1F',
  },
  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  emptyDescription: {
    color: '#9CA3AF',
    fontSize: 14,
    lineHeight: 20,
  },
});

