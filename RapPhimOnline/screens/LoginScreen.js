import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Import Redux
import { useDispatch } from 'react-redux';
import { loginSuccess } from '../redux/userSlice'; 

// Import PrimaryButton vào đây
import PrimaryButton from '../components/PrimaryButton'; 

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const dispatch = useDispatch();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Thông báo', 'Vui lòng nhập đầy đủ thông tin!');
      return;
    }

    const apiUrl = 'http://10.106.41.101:3000/api/users/login'; 

    try {
      // Dùng email.trim() để đề phòng bàn phím điện thoại tự thêm dấu cách
      const res = await axios.post(apiUrl, { email: email.trim(), password: password });
      
      // 1. Hứng cả 2 dữ liệu từ Server trả về
      const userData = res.data.user;
      const tokenData = res.data.token; 
      
      // 2. Lưu VÀO BỘ NHỚ ĐIỆN THOẠI (Lưu cả User lẫn Token)
      await AsyncStorage.setItem('userInfo', JSON.stringify(userData));
      await AsyncStorage.setItem('userToken', tokenData); 
      
      dispatch(loginSuccess(userData));
      
      navigation.replace('Home'); 

    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Có lỗi xảy ra kết nối server!';
      Alert.alert('Đăng nhập thất bại', errorMsg);
      console.error('Lỗi login:', err);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>🎬 RẠP PHIM ONLINE</Text>
      
      <View style={styles.inputContainer}>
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
        
        {/* Xóa TouchableOpacity cũ, gọi PrimaryButton ra xài cho xịn */}
        <PrimaryButton title="ĐĂNG NHẬP" onPress={handleLogin} />
        
        <TouchableOpacity 
          style={{ marginTop: 20 }}
          onPress={() => navigation.navigate('Register')}
        >
          <Text style={styles.linkText}>Chưa có tài khoản? Đăng ký ngay</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212', justifyContent: 'center', alignItems: 'center' },
  logo: { fontSize: 30, fontWeight: 'bold', color: '#e50914', marginBottom: 50 },
  inputContainer: { width: '80%' },
  input: { 
    backgroundColor: '#333', 
    color: '#fff', 
    padding: 15, 
    borderRadius: 8, 
    marginBottom: 15,
    fontSize: 16
  },
  // Đã xóa 2 cục style button và buttonText đi cho nhẹ file
  linkText: { color: '#aaa', textAlign: 'center', fontSize: 14 }
});