// components/StatCard.js (Lưu ý đường dẫn thư mục của bạn)
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function StatCard({ title, value, extra, icon, color, onPress, isCurrency }) {
  return (
    <TouchableOpacity 
      style={[styles.statCard, { borderTopColor: color }]} 
      onPress={onPress} 
      activeOpacity={0.7}
    >
      {/* Màu nền của icon sẽ nhạt hơn màu viền (thêm '15' để tạo độ trong suốt HEX) */}
      <View style={[styles.iconWrapper, { backgroundColor: color + '15' }]}>
        <Ionicons name={icon} size={28} color={color} />
      </View>
      <Text style={[styles.statNumber, isCurrency && { fontSize: 22 }]}>
        {value}
      </Text>
      <Text style={styles.statLabel}>{title}</Text>
      <Text style={styles.statExtra}>{extra}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  statCard: { 
    width: '48%', 
    backgroundColor: '#fff', 
    padding: 15, 
    borderRadius: 16, 
    marginBottom: 15, 
    shadowColor: '#000', 
    shadowOpacity: 0.05, 
    shadowRadius: 5, 
    elevation: 2, 
    borderTopWidth: 4, 
    alignItems: 'center' 
  },
  iconWrapper: { 
    width: 50, 
    height: 50, 
    borderRadius: 25, 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginBottom: 10 
  },
  statNumber: { 
    fontSize: 26, 
    fontWeight: '900', 
    color: '#1e293b', 
    marginBottom: 4 
  },
  statLabel: { 
    fontSize: 13, 
    fontWeight: '700', 
    color: '#64748b', 
    marginBottom: 4, 
    textAlign: 'center' 
  },
  statExtra: { 
    fontSize: 11, 
    color: '#94a3b8', 
    textAlign: 'center' 
  }
});