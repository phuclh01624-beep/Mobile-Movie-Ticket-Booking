import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');

// 🛡️ TẤM KHIÊN BẢO VỆ HÌNH ẢNH
const getValidImage = (url) => {
  if (!url || url === '') return 'https://w.wallhaven.cc/full/0p/wallhaven-0p3o3q.jpg';
  if (url.startsWith('/')) return `http://10.106.41.101:3000${url}`; // NHỚ THAY IP Ở ĐÂY
  return encodeURI(url);
};

export default function HistoryCard({ item, onPress }) {
  // Lấy phần trăm progress từ Backend, nếu không có thì mặc định là 0
  const progressPercent = item.progress ? `${item.progress}%` : '0%';

  return (
    <TouchableOpacity style={styles.historyCard} activeOpacity={0.8} onPress={onPress}>
      <Image 
        source={{ uri: getValidImage(item.poster_url) }} 
        style={styles.historyImage} 
      />
      
      {/* Thanh tiến trình xem phim */}
      <View style={styles.progressBarBackground}>
        <View style={[styles.progressBarFill, { width: progressPercent }]} />
      </View>
      
      <Text style={styles.historyTitle} numberOfLines={1}>
        {item.title || item.movie_title}
      </Text>

      {/* 🚀 TÊN TẬP PHIM HIỂN THỊ Ở ĐÂY */}
      <Text style={styles.episodeTitle} numberOfLines={1}>
        {item.episode_title ? `Đang xem: ${item.episode_title}` : 'Đang xem'}
      </Text>

    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  historyCard: { width: width * 0.4, marginRight: 15 },
  historyImage: { width: '100%', height: 90, borderTopLeftRadius: 8, borderTopRightRadius: 8, backgroundColor: '#333' },
  progressBarBackground: { width: '100%', height: 3, backgroundColor: '#333', borderBottomLeftRadius: 8, borderBottomRightRadius: 8, overflow: 'hidden' },
  progressBarFill: { height: '100%', backgroundColor: '#e50914' }, // Màu đỏ chuẩn
  historyTitle: { color: '#ccc', fontSize: 13, marginTop: 8, fontWeight: 'bold' },
  // Thêm style cho tên tập phim, chữ nhỏ hơn một chút và màu xám mờ để phân biệt với tên phim
  episodeTitle: { color: '#888', fontSize: 11, marginTop: 2, fontStyle: 'italic' },
});