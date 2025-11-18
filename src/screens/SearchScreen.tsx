import React from 'react';
import { View, Text, StyleSheet, TextInput } from 'react-native';

export const SearchScreen: React.FC = () => (
  <View style={styles.container}>
    <Text style={styles.heading}>Search Games</Text>
    <Text style={styles.subheading}>Find your next favorite adventure</Text>
    <TextInput
      style={styles.input}
      placeholder="Search by title, genre, or platform"
      placeholderTextColor="#6B7280"
    />
    <View style={styles.placeholder}>
      <Text style={styles.placeholderText}>Results will appear here</Text>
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
  input: {
    backgroundColor: '#1C1C1C',
    color: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#1F2937',
    marginBottom: 20,
  },
  placeholder: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#1F2937',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1A1A1A',
  },
  placeholderText: {
    color: '#6B7280',
    fontSize: 16,
  },
});

