import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';

// Nhận vào 3 tham số: title (chữ trên nút), onPress (hành động khi bấm), style (nếu muốn căn chỉnh thêm)
export default function PrimaryButton({ title, onPress, style }) {
  return (
    <TouchableOpacity style={[styles.button, style]} onPress={onPress}>
      <Text style={styles.buttonText}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: '#e50914', // Màu đỏ Netflix / Anime
    padding: 15,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  }
});