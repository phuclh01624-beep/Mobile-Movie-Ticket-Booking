import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity, TextInput, ScrollView, Image, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons'; 
import { useFocusEffect } from '@react-navigation/native'; // 1. IMPORT CÔNG CỤ ĐÁNH THỨC
import axiosClient from '../api/axiosClient';
import MovieCard from '../components/MovieCard';
import GenreBadge from '../components/GenreBadge';

import { useSelector, useDispatch } from 'react-redux';
import { setMovies as setGlobalMovies } from '../redux/movieSlice'; 

// 🛡️ TẤM KHIÊN BẢO VỆ HÌNH ẢNH 
const getValidImage = (url) => {
  if (!url || url === '') return 'https://w.wallhaven.cc/full/0p/wallhaven-0p3o3q.jpg';
  if (url.startsWith('/')) return `http://10.106.41.101:3000${url}`; // NHỚ THAY IP Ở ĐÂY
  return encodeURI(url);
};

const { width } = Dimensions.get('window');
const BANNER_HEIGHT = width * (9 / 16); 

export default function HomeScreen({ navigation }) {
  const dispatch = useDispatch();
  
  const currentUser = useSelector((state) => state.user.currentUser);
  const listMoviesRedux = useSelector((state) => state.movies.listMovies); 

  const [movies, setMovies] = useState([]); 
  const [genres, setGenres] = useState([]); 
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeGenre, setActiveGenre] = useState(null); 
  const [featuredIndex, setFeaturedIndex] = useState(0);
  const [showSearch, setShowSearch] = useState(false);

  // 🏆 THUẬT TOÁN LỌC TOP 5 CHUẨN XÁC
  // Lấy dữ liệu từ Redux, ép kiểu về số thập phân để đảm bảo sắp xếp đúng từ lớn đến bé
  const top5Movies = [...(listMoviesRedux || [])]
    .sort((a, b) => {
      const scoreA = parseFloat(a.average_score || a.rating || 0);
      const scoreB = parseFloat(b.average_score || b.rating || 0);
      return scoreB - scoreA; 
    })
    .slice(0, 5);

  // Khởi tạo dữ liệu lần đầu mở App
  useEffect(() => {
    if (!listMoviesRedux || listMoviesRedux.length === 0) {
      setLoading(true);
      axiosClient.get('/movies').then(res => {
        dispatch(setGlobalMovies(res.data)); 
        setMovies(res.data); 
        setLoading(false);
      }).catch(e => console.log(e));
    } else {
      setMovies(listMoviesRedux);
      setLoading(false);
    }
    
    axiosClient.get('/genres').then(res => setGenres(res.data)).catch(e => console.log(e));
  }, []);

  // 🔄 CƠ CHẾ UPDATE NGẦM: TỰ ĐỘNG CHẠY MỖI KHI QUAY LẠI TRANG CHỦ
  useFocusEffect(
    useCallback(() => {
      // Cập nhật âm thầm không làm gián đoạn người dùng
      axiosClient.get('/movies').then(res => {
        dispatch(setGlobalMovies(res.data)); // Cập nhật vào Redux -> Top 5 sẽ tự động nhảy!
        
        // Nếu người dùng không đang tìm kiếm hay lọc thể loại, thì update luôn mảng bên dưới
        if (!searchQuery && !activeGenre) {
          setMovies(res.data);
        }
      }).catch(e => console.log("Lỗi update ngầm:", e));
    }, [searchQuery, activeGenre])
  );

  // Điều khiển Banner chạy tự động
  useEffect(() => {
    if (top5Movies.length === 0) return;
    const interval = setInterval(() => {
      setFeaturedIndex((prevIndex) => {
        if (prevIndex >= top5Movies.length - 1) return 0;
        return prevIndex + 1;
      });
    }, 5000); 
    return () => clearInterval(interval);
  }, [top5Movies]); 

  const handleSearch = () => {
    if (!searchQuery.trim()) {
      setMovies(listMoviesRedux);
      return;
    }
    setLoading(true);
    axiosClient.get(`/movies/search?keyword=${searchQuery}`)
      .then(res => {
        setMovies(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Lỗi tìm kiếm:', err);
        setLoading(false);
      });
  };

  const handleGenrePress = (genreId) => {
    if (activeGenre === genreId) {
      setActiveGenre(null);
      setMovies(listMoviesRedux);
    } else {
      setActiveGenre(genreId);
      setLoading(true);
      axiosClient.get(`/movies/genre/${genreId}`)
        .then(res => {
          setMovies(res.data);
          setLoading(false);
        })
        .catch(err => {
          console.error('Lỗi lọc phim:', err);
          setLoading(false);
        });
    }
  };

  if (loading) return <ActivityIndicator style={{flex:1, backgroundColor: '#0f0f0f'}} size={40} color="#e50914" />;

  const featuredMovie = top5Movies[featuredIndex];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topHeader}>
        <Text style={styles.logoText}>
          <Text style={{color: '#e50914'}}>▶</Text> Bé Phú Wibu
        </Text>

        <View style={styles.headerRight}>
          <TouchableOpacity 
            style={styles.iconButton} 
            onPress={() => setShowSearch(!showSearch)}
          >
            <Ionicons name="search" size={24} color="#fff" />
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.avatarSmall} 
            onPress={() => navigation.navigate('Profile')}
          >
            <Text style={styles.avatarSmallText}>
              {currentUser?.username?.charAt(0).toUpperCase() || 'U'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView bounces={false} showsVerticalScrollIndicator={false}>
        
        {showSearch && (
          <View style={styles.searchContainer}>
            <TextInput
              style={styles.searchInput}
              placeholder="Nhập tên anime cần tìm..."
              placeholderTextColor="#888"
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitEditing={handleSearch}
              autoFocus
            />
            <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
              <Text style={styles.searchButtonText}>TÌM</Text>
            </TouchableOpacity>
          </View>
        )}

        {featuredMovie && (
          <View style={styles.bannerContainer}>
            <Image 
              source={{ uri: getValidImage(featuredMovie.poster_url) }} 
              style={styles.bannerMedia} 
            />
            <View style={styles.bannerOverlay}>
              {/* HIỂN THỊ ĐIỂM SỐ RATING TRỰC TIẾP LÊN HUY HIỆU */}
              <View style={styles.topBadge}>
                <Text style={styles.topBadgeText}>
                  TOP {featuredIndex + 1} • ⭐ {Number(featuredMovie.average_score || featuredMovie.rating || 0).toFixed(1)}
                </Text>
              </View>
              <Text style={styles.bannerTitle} numberOfLines={2}>{featuredMovie.title}</Text>
              <Text style={styles.bannerGenres}>{featuredMovie.genre_names || 'Chưa cập nhật thể loại'}</Text>
              <View style={styles.bannerActionRow}>
                <TouchableOpacity 
                  style={styles.playButton}
                  onPress={() => navigation.navigate('Detail', { movie: featuredMovie })}
                >
                  <Text style={styles.playButtonText}>▶ Xem ngay</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}

        <View style={styles.contentContainer}>
          <View style={styles.genresWrapper}>
            <Text style={styles.sectionTitle}>Chọn thể loại ▾</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {genres.map((genre) => (
                <GenreBadge 
                  key={genre.id}
                  genre={genre}
                  bgImage={genre.image_url} 
                  isActive={activeGenre === genre.id}
                  onPress={() => handleGenrePress(genre.id)}
                />
              ))}
            </ScrollView>
          </View>

          <View>
            <Text style={styles.sectionTitle}>Danh sách phim</Text>
            {movies.length === 0 ? (
              <Text style={styles.emptyText}>Không tìm thấy phim nào!</Text>
            ) : (
              movies.map((item) => (
                <MovieCard 
                  key={(item.movie_id || item.id).toString()}
                  movie={item} 
                  onPress={() => navigation.navigate('Detail', { movie: item })} 
                />
              ))
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f0f' },
  topHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 15, paddingVertical: 12, backgroundColor: '#0f0f0f', zIndex: 10 },
  logoText: { color: '#fff', fontSize: 20, fontWeight: '900', fontStyle: 'italic' },
  headerRight: { flexDirection: 'row', alignItems: 'center' },
  iconButton: { marginRight: 15, padding: 5 },
  avatarSmall: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#e50914', justifyContent: 'center', alignItems: 'center' },
  avatarSmallText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  searchContainer: { flexDirection: 'row', paddingHorizontal: 15, paddingBottom: 15, backgroundColor: '#0f0f0f' },
  searchInput: { flex: 1, backgroundColor: '#202020', color: '#fff', paddingHorizontal: 15, paddingVertical: 10, borderRadius: 6, borderTopRightRadius: 0, borderBottomRightRadius: 0, fontSize: 15 },
  searchButton: { backgroundColor: '#e50914', paddingHorizontal: 20, justifyContent: 'center', alignItems: 'center', borderRadius: 6, borderTopLeftRadius: 0, borderBottomLeftRadius: 0 },
  searchButtonText: { color: '#fff', fontWeight: 'bold' },
  bannerContainer: { width: '100%', height: BANNER_HEIGHT, position: 'relative' },
  bannerMedia: { width: '100%', height: '100%' },
  bannerOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 15, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  topBadge: { backgroundColor: '#ffd700', alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4, marginBottom: 8, flexDirection: 'row', alignItems: 'center' },
  topBadgeText: { color: '#000', fontSize: 13, fontWeight: '900' },
  bannerTitle: { color: '#fff', fontSize: 24, fontWeight: '900', textTransform: 'uppercase', marginBottom: 5 },
  bannerGenres: { color: '#ddd', fontSize: 13, marginBottom: 15, fontStyle: 'italic' },
  bannerActionRow: { flexDirection: 'row' },
  playButton: { backgroundColor: '#e50914', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 5 },
  playButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  contentContainer: { padding: 15 },
  sectionTitle: { color: '#ffffff', fontSize: 18, fontWeight: 'bold', marginBottom: 12 },
  genresWrapper: { marginBottom: 25 },
  emptyText: { color: '#aaa', textAlign: 'center', marginTop: 50, fontSize: 16 }
});