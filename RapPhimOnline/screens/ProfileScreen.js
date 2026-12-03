import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, Alert, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons'; 
import axiosClient from '../api/axiosClient';
import HistoryCard from '../components/HistoryCard';
import MovieCard from '../components/MovieCard'; 

// 1. IMPORT ĐẦY ĐỦ CÁC CÔNG CỤ VÀ ACTIONS MỚI
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../redux/userSlice';
import { setHistories, setWatchlist } from '../redux/movieSlice';

export default function ProfileScreen({ navigation }) {
  const dispatch = useDispatch();
  
  // 2. ỐNG HÚT DỮ LIỆU TỪ REDUX
  const currentUser = useSelector((state) => state.user.currentUser);
  const historyList = useSelector((state) => state.movies.histories);
  const watchlist = useSelector((state) => state.movies.watchlist);  
  
  const [loading, setLoading] = useState(true);

  // 3. EFFECT GỌI API VÀ NẠP VÀO REDUX
  useEffect(() => {
    const fetchData = async () => {
      if (!currentUser) return; 

      try {
        const [historyRes, watchlistRes] = await Promise.all([
          axiosClient.get(`/users/${currentUser.id}/histories`),
          axiosClient.get(`/users/${currentUser.id}/watchlists`)
        ]);

        dispatch(setHistories(historyRes.data));
        dispatch(setWatchlist(watchlistRes.data));
        
      } catch (error) {
        console.error('Lỗi tải dữ liệu Profile:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [currentUser, dispatch]); 

  const handleLogout = async () => {
    if (Platform.OS === 'web') {
      const confirmWeb = window.confirm("Bạn có muốn đăng xuất không?");
      if (confirmWeb) {
        try {
          await AsyncStorage.removeItem('userInfo'); 
          dispatch(logout()); 
          navigation.replace('Login'); 
        } catch (error) {
          console.error('Lỗi đăng xuất trên Web:', error);
        }
      }
    } else {
      Alert.alert("Đăng xuất", "Bạn có muốn đăng xuất không?", [
        { text: "Hủy", style: "cancel" },
        { 
          text: "Đồng ý", 
          onPress: async () => {
            try {
              await AsyncStorage.removeItem('userInfo'); 
              dispatch(logout()); 
              navigation.replace('Login'); 
            } catch (error) {
              console.error('Lỗi đăng xuất trên Mobile:', error);
            }
          } 
        }
      ]);
    }
  };

  if (loading) return <ActivityIndicator style={{flex:1, backgroundColor: '#050505'}} size={40} color="#e50914" />;

  return (
    <ScrollView style={styles.container} bounces={false} showsVerticalScrollIndicator={false}>
      
      {/* KHU VỰC HEADER VỚI CHỨC NĂNG HUY HIỆU VIP */}
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{currentUser?.username?.charAt(0).toUpperCase() || 'U'}</Text>
        </View>
        <View>
          <Text style={styles.username}>{currentUser?.username || 'Người dùng'}</Text>
          {/* Huy hiệu VIP hiển thị rực rỡ nếu role là VIP */}
          {currentUser?.role === 'vip' && (
            <Text style={styles.vipBadge}>👑 Hội viên VIP</Text>
          )}
        </View>
      </View>

      {/* KHU VỰC: LỊCH SỬ ĐÃ XEM */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Tiếp tục xem</Text>
        </View>
        
        {historyList && historyList.length === 0 ? (
          <Text style={styles.emptyText}>Bạn chưa xem bộ phim nào.</Text>
        ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalList}>
            {historyList?.map((item, index) => (
              <HistoryCard 
                key={(item.history_id || item.id || index).toString()} 
                item={item} 
                
                // 🚀 SỬA DÒNG ONPRESS NÀY: Ép lại ID và Title chuẩn xác của bộ phim
                onPress={() => navigation.navigate('Detail', { 
                  movie: {
                    ...item,
                    id: item.movie_id, // Lấy đúng ID của phim
                    title: item.movie_title || item.title // Lấy đúng tên phim
                  } 
                })}
              />
            ))}
          </ScrollView>
        )}
      </View>

      {/* KHU VỰC: THƯ VIỆN YÊU THÍCH */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Thư viện của tôi</Text>
        </View>

        {watchlist && watchlist.length === 0 ? (
          <Text style={styles.emptyText}>Thư viện đang trống.</Text>
        ) : (
         <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalList}>
            {watchlist?.map((item, index) => (
              <View key={(item.watchlist_id || item.id || index).toString()} style={{ width: 140, marginRight: 15 }}>
                <MovieCard 
                  movie={item} 
                  onPress={() => navigation.navigate('Detail', { movie: item })}
                />
              </View>
            ))}
          </ScrollView>
        )}
      </View>

      {/* KHU VỰC MENU CHỨC NĂNG */}
      <View style={[styles.section, { marginTop: 30 }]}>
        
        {/* NÚT NÂNG CẤP VIP - Chỉ hiện nếu người dùng CHƯA mua VIP */}
        {currentUser?.role !== 'vip' && (
          <TouchableOpacity 
            style={[styles.menuItem, styles.vipMenuItem]} 
            onPress={() => navigation.navigate('Upgrade')}
            activeOpacity={0.8}
          >
            <Ionicons name="star" size={22} color="#ffd700" style={styles.menuIcon} />
            <Text style={[styles.menuText, { color: '#ffd700' }]}>Nâng cấp VIP Hội Viên</Text>
            <Ionicons name="chevron-forward" size={20} color="#ffd700" />
          </TouchableOpacity>
        )}

        <TouchableOpacity style={styles.menuItem} onPress={handleLogout} activeOpacity={0.8}>
          <Ionicons name="log-out-outline" size={22} color="#fff" style={styles.menuIcon} />
          <Text style={styles.menuText}>Đăng xuất</Text>
        </TouchableOpacity>

      </View>

      <View style={{ height: 50 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050505', paddingHorizontal: 15 },
  header: { flexDirection: 'row', alignItems: 'center', marginTop: 60, marginBottom: 40 },
  avatar: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#e50914', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  avatarText: { fontSize: 26, color: '#fff', fontWeight: 'bold' },
  username: { fontSize: 22, color: '#fff', fontWeight: 'bold' },
  vipBadge: { color: '#ffd700', fontWeight: 'bold', marginTop: 5, fontSize: 14 }, // Style mới cho huy hiệu VIP
  section: { marginBottom: 25 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  sectionTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  horizontalList: { flexDirection: 'row', marginHorizontal: -15, paddingHorizontal: 15 },
  menuItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1a1a1a', padding: 18, borderRadius: 12, marginBottom: 25 },
  vipMenuItem: { backgroundColor: '#2b2101', borderColor: '#ffd700', borderWidth: 1 }, // Style mới cho nút VIP
  menuIcon: { marginRight: 15 },
  menuText: { flex: 1, color: '#ff4444', fontSize: 16, fontWeight: 'bold' },
  emptyText: { color: '#888', fontStyle: 'italic', marginBottom: 10 }
});