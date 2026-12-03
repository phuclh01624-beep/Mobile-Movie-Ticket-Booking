import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// THÊM BIẾN onManageEpisodes VÀO ĐÂY
export default function AdminMovieCard({ movie, onEdit, onDelete, onManageEpisodes }) {
  return (
    <View style={styles.card}>
      <Image source={{ uri: movie.poster_url || 'https://via.placeholder.com/100' }} style={styles.image} />
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={2}>{movie.title}</Text>
        <Text style={styles.details}>Thời lượng: {movie.duration || 'N/A'}</Text>
        <Text style={styles.details}>Phát hành: {movie.release_date ? movie.release_date.substring(0, 4) : 'N/A'}</Text>
      </View>
      
      <View style={styles.actions}>
        {/* NÚT MỚI: QUẢN LÝ TẬP PHIM */}
        <TouchableOpacity style={[styles.btn, styles.episodeBtn]} onPress={onManageEpisodes}>
          <Ionicons name="list" size={18} color="#fff" />
        </TouchableOpacity>

        <TouchableOpacity style={[styles.btn, styles.editBtn]} onPress={onEdit}>
          <Ionicons name="pencil" size={18} color="#fff" />
        </TouchableOpacity>
        
        <TouchableOpacity style={[styles.btn, styles.deleteBtn]} onPress={onDelete}>
          <Ionicons name="trash" size={18} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', backgroundColor: '#fff', padding: 10, borderRadius: 10, marginBottom: 15, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 3, elevation: 2 },
  image: { width: 70, height: 100, borderRadius: 6, backgroundColor: '#ddd' },
  info: { flex: 1, paddingHorizontal: 15, justifyContent: 'center' },
  title: { fontSize: 16, fontWeight: 'bold', color: '#1a1a1a', marginBottom: 5 },
  details: { fontSize: 13, color: '#666', marginBottom: 2 },
  actions: { justifyContent: 'space-between', alignItems: 'center', paddingLeft: 10, borderLeftWidth: 1, borderLeftColor: '#eee', paddingVertical: 5 },
  btn: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  episodeBtn: { backgroundColor: '#3b82f6' }, // Màu xanh dương cho nút Quản lý tập
  editBtn: { backgroundColor: '#f59e0b' },
  deleteBtn: { backgroundColor: '#ef4444' }
});