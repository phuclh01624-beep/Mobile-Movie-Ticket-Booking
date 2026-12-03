import React from 'react';
import { View, Text, TouchableOpacity, ImageBackground, StyleSheet } from 'react-native';

// 🛡️ TẤM KHIÊN BẢO VỆ HÌNH ẢNH
const getValidImage = (url) => {
  if (!url || url === '') return 'https://w.wallhaven.cc/full/0p/wallhaven-0p3o3q.jpg';
  if (url.startsWith('/')) return `http://10.106.41.101:3000${url}`; // NHỚ THAY IP Ở ĐÂY
  return encodeURI(url);
};

export default function GenreBadge({ genre, bgImage, isActive, onPress }) {
  return (
    <TouchableOpacity 
      style={[styles.genreCard, isActive && styles.activeGenreCard]}
      onPress={onPress}
    >
      {/* ÁP DỤNG KHIÊN BẢO VỆ CHO NỀN THỂ LOẠI */}
      <ImageBackground 
        source={{ uri: getValidImage(bgImage) }} 
        style={styles.genreImage}
        imageStyle={{ borderRadius: 6 }}
      >
        <View style={styles.genreOverlay}>
          <Text style={styles.genreText}>{genre.name}</Text>
        </View>
      </ImageBackground>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  genreCard: { 
    width: 140, height: 70, marginRight: 12, borderRadius: 6, borderWidth: 2, borderColor: 'transparent',
  },
  activeGenreCard: { borderColor: '#e50914' },
  genreImage: { width: '100%', height: '100%', justifyContent: 'center' },
  genreOverlay: {
    flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.55)', justifyContent: 'center', alignItems: 'center', borderRadius: 6,
  },
  genreText: { 
    color: '#ffffff', fontWeight: 'bold', fontSize: 15,
    textShadowColor: 'rgba(0, 0, 0, 0.9)', textShadowOffset: { width: 1, height: 1 }, textShadowRadius: 5
  },
});