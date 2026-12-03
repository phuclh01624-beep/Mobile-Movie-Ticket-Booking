import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function AdminUserCard({ user, onEditRole, onDelete }) {
  // Đổi màu badge theo quyền
  const getRoleColor = (role) => {
    if (role === 'admin') return '#ef4444'; // Đỏ
    if (role === 'vip') return '#f59e0b';   // Vàng cam
    return '#6b7280'; // Xám cho user thường
  };

  return (
    <View style={styles.card}>
      <View style={styles.avatar}>
        <Ionicons name="person" size={24} color="#fff" />
      </View>
      
      <View style={styles.info}>
        <Text style={styles.name}>{user.username || 'Không tên'}</Text>
        <Text style={styles.email}>{user.email}</Text>
        <View style={[styles.roleBadge, { backgroundColor: getRoleColor(user.role) }]}>
          <Text style={styles.roleText}>{user.role?.toUpperCase()}</Text>
        </View>
      </View>
      
      <View style={styles.actions}>
        <TouchableOpacity style={[styles.btn, styles.editBtn]} onPress={onEditRole}>
          <Ionicons name="shield-checkmark" size={18} color="#fff" />
        </TouchableOpacity>
        
        <TouchableOpacity style={[styles.btn, styles.deleteBtn]} onPress={onDelete}>
          <Ionicons name="trash" size={18} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 10, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 3, elevation: 2 },
  avatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#cbd5e1', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  info: { flex: 1 },
  name: { fontSize: 16, fontWeight: 'bold', color: '#1a1a1a' },
  email: { fontSize: 13, color: '#666', marginBottom: 5 },
  roleBadge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 12 },
  roleText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
  actions: { flexDirection: 'row' },
  btn: { width: 36, height: 36, borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginLeft: 8 },
  editBtn: { backgroundColor: '#3b82f6' }, // Xanh dương để đổi quyền
  deleteBtn: { backgroundColor: '#ef4444' } // Đỏ để xóa
});