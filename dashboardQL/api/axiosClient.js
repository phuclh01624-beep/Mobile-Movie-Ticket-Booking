// api/axiosClient.js
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const axiosClient = axios.create({
  // THAY ĐỊA CHỈ IP DƯỚI ĐÂY THÀNH IP MÁY TÍNH CỦA BẠN (Ví dụ: http://192.168.1.xxx:3000)
  baseURL: 'http://10.106.41.101:3000/api', 
  headers: {
    'Content-Type': 'application/json',
  },
});

// Middleware (Interceptors) để tự động kẹp Token vào mỗi request sau khi đăng nhập
axiosClient.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('adminToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default axiosClient;