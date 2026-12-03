import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, ActivityIndicator, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSelector, useDispatch } from 'react-redux';
import { setMovies, removeMovie } from '../redux/movieAdminSlice';
import axiosClient from '../api/axiosClient';
import AdminMovieCard from '../components/AdminMovieCard';

export default function MovieManagementScreen({ navigation }) {
  const dispatch = useDispatch();
  const listMovies = useSelector(state => state.movieAdmin.listMovies);
  const [loading, setLoading] = useState(true);

  const fetchMovies = async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get('/movies');
      dispatch(setMovies(res.data));
    } catch (error) {
      console.error("Lỗi lấy danh sách phim:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMovies();
  }, []);

  // HÀM XÓA ĐÃ ĐƯỢC NÂNG CẤP ĐỂ CHẠY MƯỢT TRÊN CẢ WEB VÀ MOBILE
  const handleDelete = (id, title) => {
    
    // Đóng gói logic gọi API xóa vào 1 biến
    const processDelete = async () => {
      try {
        await axiosClient.delete(`/movies/${id}`);
        dispatch(removeMovie(id));
        
        if (Platform.OS === 'web') {
          window.alert('Thành công: Đã xóa phim khỏi hệ thống!');
        } else {
          Alert.alert('Thành công', 'Đã xóa phim khỏi hệ thống!');
        }
      } catch (error) {
        console.error(error);
        if (Platform.OS === 'web') {
          window.alert('Lỗi: Không thể xóa phim lúc này.');
        } else {
          Alert.alert('Lỗi', 'Không thể xóa phim lúc này.');
        }
      }
    };

    // Phân nhánh hiển thị UI theo nền tảng
    if (Platform.OS === 'web') {
      // Dùng popup mặc định của trình duyệt web
      const isConfirm = window.confirm(`Bạn có chắc chắn muốn xóa phim "${title}"?`);
      if (isConfirm) {
        processDelete();
      }
    } else {
      // Dùng Alert xịn sò của App điện thoại
      Alert.alert('Xác nhận xóa', `Bạn có chắc chắn muốn xóa phim "${title}"? Mọi tập phim liên quan cũng sẽ bị ảnh hưởng.`, [
        { text: 'Hủy', style: 'cancel' },
        { text: 'Xóa', style: 'destructive', onPress: processDelete }
      ]);
    }
  };

  if (loading) return <ActivityIndicator style={{ flex: 1, justifyContent: 'center' }} size={40} color="#2563eb" />;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Quản lý Kho Phim</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => navigation.navigate('MovieForm')}>
          <Ionicons name="add" size={24} color="#fff" />
          <Text style={styles.addBtnText}>Thêm mới</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={listMovies}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <AdminMovieCard 
            movie={item} 
            onEdit={() => navigation.navigate('MovieForm', { movie: item })}
            onDelete={() => handleDelete(item.id, item.title)}
            // ĐÃ THÊM DÒNG NÀY ĐỂ CHUYỂN SANG MÀN HÌNH TẬP PHIM
            onManageEpisodes={() => navigation.navigate('EpisodeManagement', { 
              movieId: item.id, 
              movieTitle: item.title 
            })}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f6f8' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee' },
  title: { fontSize: 22, fontWeight: '900', color: '#1a1a1a' },
  addBtn: { flexDirection: 'row', backgroundColor: '#10b981', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 8, alignItems: 'center' },
  addBtnText: { color: '#fff', fontWeight: 'bold', marginLeft: 5 },
  list: { padding: 15, paddingBottom: 100 }
});