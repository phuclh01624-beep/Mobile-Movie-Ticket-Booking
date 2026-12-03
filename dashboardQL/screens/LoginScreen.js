// screens/LoginScreen.js
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axiosClient from '../api/axiosClient';
import { useDispatch } from 'react-redux';
import { setAdminCredentials } from '../redux/adminSlice';


export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();


  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Lỗi', 'Vui lòng nhập đầy đủ thông tin!');
      return;
    }

    setLoading(true);
    try {
      const response = await axiosClient.post('/users/login', { email: email.trim(), password });
      const { user, token } = response.data;

      // CHỐT CHẶN BẢO VỆ CỰC KỲ QUAN TRỌNG
      if (user.role !== 'admin') {
        Alert.alert('Cảnh báo an ninh ⛔', 'Tài khoản của bạn không có quyền truy cập!');
        setLoading(false);
        return;
      }

    // 1. Đẩy lên kho Redux bằng ĐÚNG tên hàm
      dispatch(setAdminCredentials({ user, token }));
      
      // 2. Vẫn lưu AsyncStorage để lần sau mở app không cần đăng nhập lại
      await AsyncStorage.setItem('adminToken', token);
      await AsyncStorage.setItem('adminInfo', JSON.stringify(user));
      
      setLoading(false);
      navigation.replace('Dashboard');
      
    } catch (error) {
      setLoading(false);
      Alert.alert('Lỗi đăng nhập', error.response?.data?.error || 'Sai email hoặc mật khẩu!');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.formContainer}>
        <Text style={styles.title}>HỆ THỐNG QUẢN TRỊ</Text>
        <Text style={styles.subtitle}>Vui lòng đăng nhập để tiếp tục</Text>

        <TextInput
          style={styles.input}
          placeholder="Email quản trị viên"
          placeholderTextColor="#888"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
        />
        
        <TextInput
          style={styles.input}
          placeholder="Mật khẩu"
          placeholderTextColor="#888"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <TouchableOpacity style={styles.loginButton} onPress={handleLogin} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.loginButtonText}>ĐĂNG NHẬP</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f6f8', justifyContent: 'center', padding: 20 },
  formContainer: { backgroundColor: '#fff', padding: 30, borderRadius: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 10, elevation: 5 },
  title: { fontSize: 24, fontWeight: '900', color: '#1a1a1a', textAlign: 'center', marginBottom: 5 },
  subtitle: { fontSize: 14, color: '#666', textAlign: 'center', marginBottom: 30 },
  input: { backgroundColor: '#f9fafb', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 8, padding: 15, marginBottom: 15, fontSize: 16, color: '#1a1a1a' },
  loginButton: { backgroundColor: '#2563eb', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 10 },
  loginButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});