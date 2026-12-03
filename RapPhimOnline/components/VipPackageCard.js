import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function VipPackageCard({ title, price, duration, benefits, onPress, isActive }) {
  return (
    <View style={[styles.card, isActive && styles.activeCard]}>
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        {isActive && <Ionicons name="checkmark-circle" size={24} color="#ffd700" />}
      </View>
      
      <Text style={styles.priceContainer}>
        <Text style={styles.price}>{price}</Text>
        <Text style={styles.duration}>/{duration}</Text>
      </Text>

      <View style={styles.divider} />

      <View style={styles.benefitsContainer}>
        {benefits.map((benefit, index) => (
          <View key={index} style={styles.benefitRow}>
            <Ionicons name="checkmark" size={20} color="#e50914" style={styles.checkIcon} />
            <Text style={styles.benefitText}>{benefit}</Text>
          </View>
        ))}
      </View>

      <TouchableOpacity style={styles.button} onPress={onPress}>
        <Text style={styles.buttonText}>ĐĂNG KÝ NGAY</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#1a1a1a', padding: 25, borderRadius: 16, borderWidth: 1, borderColor: '#333', marginBottom: 20 },
  activeCard: { borderColor: '#ffd700', backgroundColor: '#2b2101' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  title: { color: '#ffd700', fontSize: 22, fontWeight: 'bold' },
  priceContainer: { flexDirection: 'row', alignItems: 'baseline', marginBottom: 20 },
  price: { color: '#fff', fontSize: 32, fontWeight: '900' },
  duration: { color: '#aaa', fontSize: 16, fontWeight: 'bold' },
  divider: { height: 1, backgroundColor: '#333', marginBottom: 20 },
  benefitsContainer: { marginBottom: 25 },
  benefitRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  checkIcon: { marginRight: 10 },
  benefitText: { color: '#ddd', fontSize: 15 },
  button: { backgroundColor: '#e50914', paddingVertical: 15, borderRadius: 8, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});