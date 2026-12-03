import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native';
import axios from 'axios';

// Import PrimaryButton vào đây
import PrimaryButton from '../components/PrimaryButton';

export default function RegisterScreen({ navigation }) {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Đổi thành async/await cho đồng bộ với file Login
  const handleRegister = async () => {
    // 1. Kiểm tra dữ liệu (Nên dùng Alert của React Native thay vì alert web)
    if (!username || !email || !password || !confirmPassword) {
      Alert.alert('Thông báo', 'Vui lòng điền đầy đủ tất cả các trường!');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Thông báo', 'Mật khẩu xác nhận không khớp!');
      return;
    }

    // 2. Gọi API đăng ký
    const apiUrl = 'http://192.168.1.16:3000/api/users/register'; 

    try {
      // Dùng email.trim() để chống lỗi khoảng trắng
      await axios.post(apiUrl, {
        username: username,
        email: email.trim(),
        password: password
      });
      
      Alert.alert('Thành công', 'Đăng ký tài khoản thành công! Hãy đăng nhập ngay.');
      navigation.navigate('Login'); 

    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Lỗi kết nối server!';
      Alert.alert('Đăng ký thất bại', errorMsg);
      console.error('Chi tiết lỗi:', err);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.logo}>🎬 TẠO TÀI KHOẢN</Text>
      
      <View style={styles.inputContainer}>
        <TextInput 
          style={styles.input} 
          placeholder="Tên người dùng" 
          placeholderTextColor="#aaa"
          value={username}
          onChangeText={setUsername}
        />
        <TextInput 
          style={styles.input} 
          placeholder="Email" 
          placeholderTextColor="#aaa"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <TextInput 
          style={styles.input} 
          placeholder="Mật khẩu" 
          placeholderTextColor="#aaa"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        <TextInput 
          style={styles.input} 
          placeholder="Xác nhận mật khẩu" 
          placeholderTextColor="#aaa"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry
        />
        
        {/* Xóa TouchableOpacity cũ, gọi PrimaryButton ra xài. Truyền thêm marginTop cho giống thiết kế cũ */}
        <PrimaryButton 
          title="ĐĂNG KÝ" 
          onPress={handleRegister} 
          style={{ marginTop: 10 }} 
        />
        
        <TouchableOpacity 
            style={{ marginTop: 25 }} 
            onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.linkText}>Đã có tài khoản? Đăng nhập</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: '#121212', justifyContent: 'center', alignItems: 'center', paddingVertical: 50 },
  logo: { fontSize: 26, fontWeight: 'bold', color: '#e50914', marginBottom: 40 },
  inputContainer: { width: '85%' },
  input: { 
    backgroundColor: '#333', 
    color: '#fff', 
    padding: 15, 
    borderRadius: 8, 
    marginBottom: 15,
    fontSize: 16
  },
  // Đã xóa styles.button và styles.buttonText vì PrimaryButton đã gánh hết rồi
  linkText: { color: '#aaa', textAlign: 'center', fontSize: 14 }
});