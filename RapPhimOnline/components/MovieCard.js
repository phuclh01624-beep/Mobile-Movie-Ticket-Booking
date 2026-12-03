import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ImageBackground } from 'react-native';

// 🛡️ TẤM KHIÊN BẢO VỆ HÌNH ẢNH
const getValidImage = (url) => {
  if (!url || url === '') return 'https://w.wallhaven.cc/full/0p/wallhaven-0p3o3q.jpg';
  if (url.startsWith('/')) return `http://10.106.41.101:3000${url}`; // NHỚ THAY IP Ở ĐÂY
  return encodeURI(url);
};

export default function MovieCard({ movie, onPress }) {
  return (
    <TouchableOpacity style={styles.cardContainer} onPress={onPress} activeOpacity={0.8}>
      {/* ÁP DỤNG KHIÊN BẢO VỆ CHO NỀN CARD */}
      <ImageBackground 
        source={{ uri: getValidImage(movie.poster_url) }}
        style={styles.backgroundImage}
        imageStyle={styles.imageStyle}
      >
        {/* Lớp phủ Gradient đen mờ từ dưới lên để làm nổi bật chữ */}
        <View style={styles.overlay}>
          <Text style={styles.title} numberOfLines={1}>{movie.title}</Text>
          
          <View style={styles.metaContainer}>
            <Text style={styles.year}>{movie.release_year}</Text>
            <Text style={styles.dot}> • </Text>
            {/* Hiển thị luôn thể loại phim siêu tiện lợi */}
            <Text style={styles.genres} numberOfLines={1}>
              {movie.genre_names || 'Đang cập nhật'}
            </Text>
          </View>
        </View>
      </ImageBackground>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    height: 180, // Chiều cao thẻ phim
    marginBottom: 15,
    borderRadius: 10,
    // Đổ bóng nhẹ cho thẻ 3D hơn
    elevation: 5, 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
  },
  backgroundImage: {
    flex: 1,
    justifyContent: 'flex-end', // Ép nội dung chữ (overlay) nằm xuống đáy thẻ
  },
  imageStyle: {
    borderRadius: 10, // Bo góc cho hình ảnh khớp với container
  },
  overlay: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)', // Nền đen mờ 70%
    padding: 15,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
  },
  title: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  metaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  year: {
    color: '#e50914', // Màu đỏ FPT/Netflix tạo điểm nhấn
    fontSize: 14,
    fontWeight: 'bold',
  },
  dot: {
    color: '#aaa',
    fontSize: 14,
  },
  genres: {
    color: '#aaa',
    fontSize: 13,
    flex: 1,
    fontStyle: 'italic',
  }
});