import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function SummaryCard({ icon, title, value, percentage }) {
  return (
    <View style={styles.summaryCard}>
      <View style={styles.cardHeader}>
        <View style={styles.iconBox}>
          <Ionicons name={icon} size={24} color="#333" />
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{percentage}</Text>
        </View>
      </View>
      <Text style={styles.cardTitle}>{title}</Text>
      <Text style={styles.cardValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  summaryCard: { backgroundColor: '#fff', padding: 20, borderRadius: 12, marginBottom: 15, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 15 },
  iconBox: { backgroundColor: '#f0f0f0', padding: 10, borderRadius: 8 },
  badge: { backgroundColor: '#e6f4ea', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  badgeText: { color: '#1e8e3e', fontSize: 12, fontWeight: 'bold' },
  cardTitle: { color: '#888', fontSize: 14, marginBottom: 5 },
  cardValue: { color: '#000', fontSize: 24, fontWeight: 'bold' },
});