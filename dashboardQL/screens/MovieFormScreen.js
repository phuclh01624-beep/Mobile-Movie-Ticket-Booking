import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, ScrollView, Alert, ActivityIndicator } from 'react-native';
import axiosClient from '../api/axiosClient';

export default function MovieFormScreen({ route, navigation }) {
  // Kiểm tra xem là form Thêm mới hay Sửa
  const { movie } = route.params || {};
  const isEditMode = !!movie;

  // --- STATE CỦA PHIM ---
  const [formData, setFormData] = useState({
    title: movie?.title || '',
    duration: movie?.duration || '',
    release_date: movie?.release_date ? movie.release_date.substring(0, 10) : '',
    poster_url: movie?.poster_url || '',
    description: movie?.description || ''
  });

  // --- STATE CỦA THỂ LOẠI (MOVIE_GENRES) ---
  const [allGenres, setAllGenres] = useState([]); // Chứa toàn bộ thể loại từ DB
  const [selectedGenreIds, setSelectedGenreIds] = useState([]); // Chứa các ID thể loại đang được chọn (Ví dụ: [1, 2, 5])
  const [loading, setLoading] = useState(true);

  // Lấy dữ liệu khi mở Form
  useEffect(() => {
    const fetchData = async () => {
      try {
        // 1. Kéo toàn bộ danh sách Thể loại (Genres) về để làm các nút bấm
        const genresRes = await axiosClient.get('/genres');
        setAllGenres(genresRes.data);

        // 2. Nếu là chế độ Sửa, phải kéo xem phim này đang có những thể loại nào
        if (isEditMode) {
          const movieGenresRes = await axiosClient.get('/movie-genres');
          // Lọc ra những dòng thuộc về phim này, và chỉ lấy mảng genre_id
          const currentGenres = movieGenresRes.data
            .filter(item => item.movie_id === movie.id)
            .map(item => item.genre_id);
          
          setSelectedGenreIds(currentGenres);
        }
      } catch (error) {
        console.error("Lỗi lấy dữ liệu thể loại:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // --- HÀM TICK CHỌN / BỎ CHỌN THỂ LOẠI ---
  const toggleGenre = (genreId) => {
    if (selectedGenreIds.includes(genreId)) {
      // Nếu đã có rồi thì bỏ chọn (Xóa khỏi mảng)
      setSelectedGenreIds(selectedGenreIds.filter(id => id !== genreId));
    } else {
      // Nếu chưa có thì thêm vào mảng
      setSelectedGenreIds([...selectedGenreIds, genreId]);
    }
  };

  // --- HÀM LƯU PHIM VÀ THỂ LOẠI ---
  const handleSave = async () => {
    if (!formData.title) {
      Alert.alert('Lỗi', 'Tên phim không được để trống!');
      return;
    }

    try {
      let finalMovieId = movie?.id; // Lấy ID phim (nếu đang sửa)

     // BƯỚC 1: LƯU THÔNG TIN PHIM TRƯỚC
      if (isEditMode) {
        await axiosClient.put(`/movies/${finalMovieId}`, formData);
      } else {
        const res = await axiosClient.post('/movies', formData);
        
        // CHỈ CẦN SỬA DÒNG NÀY ĐỂ HỨNG ĐÚNG CÁI movieId TỪ BACKEND CỦA BẠN:
        finalMovieId = res.data.movieId; 
      }

      // BƯỚC 2: CẬP NHẬT HÀNG LOẠT THỂ LOẠI CHO PHIM ĐÓ
      // (Dùng chính API PUT /movie-genres/:movieId cực hay mà bạn đã viết)
      if (finalMovieId) {
        await axiosClient.put(`/movie-genres/${finalMovieId}`, {
          genre_ids: selectedGenreIds
        });
      }

      Alert.alert('Thành công', 'Đã lưu thông tin phim và thể loại!');
      navigation.goBack(); // Quay lại màn hình danh sách

    } catch (error) {
      Alert.alert('Lỗi', 'Không thể lưu dữ liệu lúc này.');
      console.error(error);
    }
  };

  if (loading) return <ActivityIndicator style={{ flex: 1, justifyContent: 'center' }} size={40} color="#10b981" />;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.formCard}>
        <Text style={styles.label}>Tên Phim *</Text>
        <TextInput style={styles.input} value={formData.title} onChangeText={t => setFormData({...formData, title: t})} />

        <Text style={styles.label}>Link Poster</Text>
        <TextInput style={styles.input} value={formData.poster_url} onChangeText={t => setFormData({...formData, poster_url: t})} />

        {/* --- KHU VỰC CHỌN THỂ LOẠI --- */}
        <Text style={[styles.label, { marginTop: 10 }]}>Chọn Thể Loại Phim</Text>
        <View style={styles.genresContainer}>
          {allGenres.map((genre) => {
            const isSelected = selectedGenreIds.includes(genre.id);
            return (
              <TouchableOpacity 
                key={genre.id} 
                style={[styles.genreTag, isSelected && styles.genreTagSelected]}
                onPress={() => toggleGenre(genre.id)}
              >
                <Text style={[styles.genreText, isSelected && styles.genreTextSelected]}>
                  {genre.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
          <Text style={styles.saveBtnText}>Lưu Phim & Thể Loại</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f6f8', padding: 15 },
  formCard: { backgroundColor: '#fff', padding: 20, borderRadius: 12, elevation: 3 },
  label: { fontSize: 14, fontWeight: 'bold', color: '#333', marginBottom: 5 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, marginBottom: 15, backgroundColor: '#f9fafb' },
  
  // Styles cho khu vực chọn Thể loại
  genresContainer: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 20, marginTop: 5 },
  genreTag: { borderWidth: 1, borderColor: '#cbd5e1', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20, marginRight: 10, marginBottom: 10, backgroundColor: '#f1f5f9' },
  genreTagSelected: { backgroundColor: '#8b5cf6', borderColor: '#8b5cf6' }, // Màu tím khi được chọn
  genreText: { color: '#64748b', fontWeight: 'bold', fontSize: 13 },
  genreTextSelected: { color: '#fff' },

  saveBtn: { backgroundColor: '#10b981', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 10 },
  saveBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 }
});