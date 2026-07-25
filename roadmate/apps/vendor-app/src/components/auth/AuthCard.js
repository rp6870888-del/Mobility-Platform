import React from 'react';
import { View, StyleSheet } from 'react-native';

export default function AuthCard({ children, style }) {
  return (
    <View style={styles.cardWrapper}>
      <View style={[styles.card, style]}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cardWrapper: {
    width: '100%',
    maxWidth: 460,
    alignItems: 'center',
    paddingHorizontal: 16,
    marginTop: -20, // Clean overlap with hero
    zIndex: 10,
  },
  card: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingHorizontal: 22,
    paddingVertical: 26,
    borderWidth: 1,
    borderColor: '#DCE5F2',
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 5,
    marginBottom: 16,
  },
});
