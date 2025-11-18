import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import type { RouteProp } from '@react-navigation/native';
import type { RootStackParamList } from '../types/navigation';

type GameDetailRouteProp = RouteProp<RootStackParamList, 'GameDetail'>;

type GameDetailScreenProps = {
  route: GameDetailRouteProp;
};

export const GameDetailScreen: React.FC<GameDetailScreenProps> = ({ route }) => {
  const { id, title, summary } = route.params;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>#{id.padStart(3, '0')}</Text>
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>High-level overview</Text>
      <Text style={styles.body}>
        {summary ??
          'Game details will be powered by the API integration. For now, this placeholder showcases the detail layout with dark mode styling and accent touches.'}
      </Text>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#121212',
    paddingHorizontal: 20,
    paddingVertical: 32,
  },
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 6,
    backgroundColor: '#00D4FF20',
    borderWidth: 1,
    borderColor: '#00D4FF50',
    marginBottom: 16,
  },
  badgeText: {
    color: '#00D4FF',
    fontWeight: '600',
    letterSpacing: 1,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    color: '#9CA3AF',
    fontSize: 15,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 16,
  },
  body: {
    color: '#E5E7EB',
    fontSize: 16,
    lineHeight: 24,
  },
});

