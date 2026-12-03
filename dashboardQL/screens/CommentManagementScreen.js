import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Alert, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSelector, useDispatch } from 'react-redux';
import { setComments, removeComment } from '../redux/commentAdminSlice';
import { setRatings, removeRating } from '../redux/ratingAdminSlice';
import axiosClient from '../api/axiosClient';

export default function CommentManagementScreen() {
  const dispatch = useDispatch();
  const listComments = useSelector(state => state.commentAdmin.listComments);
  const listRatings = useSelector(state => state.ratingAdmin.listRatings);
  
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('comments'); // 'comments' hoặc 'ratings'

  const fetchData = async () => {
    setLoading(true);
    try {
      // Chạy song song 2 API lấy Bình luận và Đánh giá
      const [commentsRes, ratingsRes] = await Promise.all([
        axiosClient.get('/admin/comments'),
        axiosClient.get('/admin/ratings')
      ]);
      dispatch(setComments(commentsRes.data));
      dispatch(setRatings(ratingsRes.data));
    } catch (error) {
      console.error("Lỗi lấy dữ liệu kiểm duyệt:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // --- HÀM XÓA CHUNG ---
  const handleDelete = (id, type) => {
    const isComment = type === 'comment';
    const apiPath = isComment ? `/comments/${id}` : `/ratings/${id}`;
    const targetName = isComment ? 'bình luận' : 'đánh giá';

    const processDelete = async () => {
      try {
        await axiosClient.delete(apiPath);
        if (isComment) dispatch(removeComment(id));
        else dispatch(removeRating(id));
        
        if (Platform.OS === 'web') window.alert(`Đã xóa ${targetName}!`);
      } catch (error) {
        if (Platform.OS === 'web') window.alert(`Lỗi xóa ${targetName}.`);
        else Alert.alert('Lỗi', `Không thể xóa ${targetName} này.`);
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm(`Xóa ${targetName} này khỏi hệ thống?`)) processDelete();
    } else {
      Alert.alert('Cảnh báo', `Xóa ${targetName} này khỏi hệ thống?`, [
        { text: 'Hủy', style: 'cancel' },
        { text: 'Xóa', style: 'destructive', onPress: processDelete }
      ]);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
  };

  // --- RENDER BÌNH LUẬN ---
  const renderComment = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.userInfo}>
          <Ionicons name="person-circle" size={24} color="#94a3b8" />
          <Text style={styles.username}>{item.username || item.email}</Text>
        </View>
        <Text style={styles.time}>{formatDate(item.created_at)}</Text>
      </View>
      <View style={styles.movieInfo}>
        <Ionicons name="film-outline" size={14} color="#6366f1" />
        <Text style={styles.movieTitle}>{item.movie_title}</Text>
      </View>
      <Text style={styles.content}>{item.content}</Text>
      <View style={styles.actions}>
        <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(item.id, 'comment')}>
          <Ionicons name="trash-outline" size={16} color="#ef4444" />
          <Text style={styles.deleteText}>Xóa bình luận</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  // --- RENDER ĐÁNH GIÁ (SAO) ---
  const renderRating = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.userInfo}>
          <Ionicons name="person-circle" size={24} color="#94a3b8" />
          <Text style={styles.username}>{item.username || item.email}</Text>
        </View>
        <Text style={styles.time}>{formatDate(item.created_at)}</Text>
      </View>
      <View style={styles.movieInfo}>
        <Ionicons name="film-outline" size={14} color="#6366f1" />
        <Text style={styles.movieTitle}>{item.movie_title}</Text>
      </View>
      
      {/* KHU VỰC HIỂN THỊ SAO */}
      <View style={styles.starsContainer}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Ionicons 
            key={star} 
            name={star <= item.score ? "star" : "star-outline"} 
            size={20} 
            color="#eab308" 
          />
        ))}
        <Text style={styles.scoreText}>({item.score}/5)</Text>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(item.id, 'rating')}>
          <Ionicons name="trash-outline" size={16} color="#ef4444" />
          <Text style={styles.deleteText}>Xóa đánh giá</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) return <ActivityIndicator style={{ flex: 1, justifyContent: 'center' }} size={40} color="#ef4444" />;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Kiểm duyệt Hệ thống</Text>
      </View>

      {/* --- THANH ĐIỀU HƯỚNG TABS --- */}
      <View style={styles.tabContainer}>
        <TouchableOpacity 
          style={[styles.tabBtn, activeTab === 'comments' && styles.tabBtnActive]}
          onPress={() => setActiveTab('comments')}
        >
          <Ionicons name="chatbubbles" size={18} color={activeTab === 'comments' ? '#fff' : '#64748b'} />
          <Text style={[styles.tabText, activeTab === 'comments' && styles.tabTextActive]}>Bình luận</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.tabBtn, activeTab === 'ratings' && styles.tabBtnActive]}
          onPress={() => setActiveTab('ratings')}
        >
          <Ionicons name="star" size={18} color={activeTab === 'ratings' ? '#fff' : '#64748b'} />
          <Text style={[styles.tabText, activeTab === 'ratings' && styles.tabTextActive]}>Đánh giá</Text>
        </TouchableOpacity>
      </View>

      {/* --- DANH SÁCH DỮ LIỆU --- */}
      <FlatList
        data={activeTab === 'comments' ? listComments : listRatings}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.emptyText}>Chưa có dữ liệu nào.</Text>}
        renderItem={activeTab === 'comments' ? renderComment : renderRating}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: { padding: 20, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee' },
  title: { fontSize: 22, fontWeight: '900', color: '#1a1a1a' },
  
  tabContainer: { flexDirection: 'row', padding: 15, paddingBottom: 0 },
  tabBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 10, backgroundColor: '#e2e8f0', borderRadius: 8, marginHorizontal: 5 },
  tabBtnActive: { backgroundColor: '#3b82f6' },
  tabText: { marginLeft: 6, fontWeight: 'bold', color: '#64748b' },
  tabTextActive: { color: '#fff' },

  list: { padding: 15, paddingBottom: 100 },
  emptyText: { textAlign: 'center', marginTop: 20, color: '#64748b' },
  
  card: { backgroundColor: '#fff', padding: 15, borderRadius: 12, marginBottom: 15, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 3, elevation: 2, borderWidth: 1, borderColor: '#f1f5f9' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  userInfo: { flexDirection: 'row', alignItems: 'center' },
  username: { fontSize: 15, fontWeight: 'bold', color: '#334155', marginLeft: 6 },
  time: { fontSize: 12, color: '#94a3b8' },
  
  movieInfo: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#eef2ff', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6, alignSelf: 'flex-start', marginBottom: 10 },
  movieTitle: { fontSize: 12, fontWeight: '600', color: '#4f46e5', marginLeft: 4 },
  
  content: { fontSize: 15, color: '#1e293b', lineHeight: 22, marginBottom: 15 },
  
  starsContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  scoreText: { marginLeft: 8, fontWeight: 'bold', color: '#64748b' },

  actions: { borderTopWidth: 1, borderTopColor: '#f1f5f9', paddingTop: 10, alignItems: 'flex-end' },
  deleteBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fef2f2', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6 },
  deleteText: { color: '#ef4444', fontWeight: 'bold', fontSize: 13, marginLeft: 4 }
});