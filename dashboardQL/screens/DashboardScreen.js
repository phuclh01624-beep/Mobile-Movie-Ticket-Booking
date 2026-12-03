import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axiosClient from '../api/axiosClient';
// Nhớ import StatCard vào (sửa lại đường dẫn nếu file StatCard nằm ở thư mục khác)
import StatCard from '../components/StatCard'; 

export default function DashboardScreen({ navigation }) {
  const [stats, setStats] = useState({
    total_movies: 0,
    total_users: 0,
    total_vips: 0,
    total_episodes: 0,
    total_comments: 0,
    total_ratings: 0,
    total_revenue: 0 
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStats = async () => {
    try {
      const res = await axiosClient.get('/admin/stats');
      setStats(res.data);
    } catch (error) {
      console.error("Lỗi lấy dữ liệu Dashboard:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchStats();
  }, []);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount || 0);
  };

  if (loading) return <ActivityIndicator style={{ flex: 1, justifyContent: 'center' }} size={40} color="#2563eb" />;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Xin chào, Admin!</Text>
          <Text style={styles.subtitle}>Tổng quan hệ thống hôm nay</Text>
        </View>
        <TouchableOpacity style={styles.reloadBtn} onPress={fetchStats}>
          <Ionicons name="reload-circle" size={32} color="#2563eb" />
        </TouchableOpacity>
      </View>

      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View style={styles.statsGrid}>
          
          <StatCard 
            title="Tổng Hội Viên" 
            value={stats.total_users} 
            extra="Đã đăng ký tài khoản" 
            icon="people" 
            color="#3b82f6" 
            onPress={() => navigation.navigate('Người dùng')} 
          />

          <StatCard 
            title="Phim Trong Kho" 
            value={stats.total_movies} 
            extra={`Và ${stats.total_episodes} tập phim lẻ`} 
            icon="film" 
            color="#10b981" 
            onPress={() => navigation.navigate('Phim')} 
          />

          <StatCard 
            title="Hội Viên VIP" 
            value={stats.total_vips} 
            extra="Khách hàng trả phí" 
            icon="diamond" 
            color="#8b5cf6" 
            onPress={() => navigation.navigate('Người dùng')} 
          />

          <StatCard 
            title="Tổng Doanh Thu" 
            value={formatCurrency(stats.total_revenue)} 
            extra="Ước tính từ VIP" 
            icon="wallet" 
            color="#0d9488" 
            isCurrency={true} // Kích hoạt style thu nhỏ font chữ cho tiền tệ
            onPress={() => navigation.navigate('Revenue')} 
          />

          <StatCard 
            title="Bình Luận Mới" 
            value={stats.total_comments} 
            extra="Đang chờ kiểm duyệt" 
            icon="chatbubbles" 
            color="#f59e0b" 
            onPress={() => navigation.navigate('Bình luận')} 
          />

          <StatCard 
            title="Lượt Đánh Giá" 
            value={stats.total_ratings} 
            extra="Từ người dùng" 
            icon="star" 
            color="#ef4444" 
            onPress={() => navigation.navigate('Bình luận')} 
          />

        </View>

        <View style={styles.tipBox}>
          <Ionicons name="bulb" size={24} color="#f59e0b" style={{ marginRight: 10 }} />
          <Text style={styles.tipText}>Mẹo: Bạn có thể vuốt màn hình từ trên xuống để cập nhật lại số liệu hệ thống ngay lập tức.</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f6f8' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 25, paddingTop: 30, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee' },
  greeting: { fontSize: 24, fontWeight: '900', color: '#1a1a1a', marginBottom: 4 },
  subtitle: { fontSize: 14, color: '#64748b' },
  reloadBtn: { padding: 5 },
  scrollContent: { padding: 15 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  tipBox: { flexDirection: 'row', backgroundColor: '#fffbeb', padding: 15, borderRadius: 12, marginTop: 5, borderWidth: 1, borderColor: '#fef3c7', alignItems: 'center' },
  tipText: { flex: 1, fontSize: 13, color: '#92400e', lineHeight: 20 }
});