import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage'; // Phải import thêm cái này

const BASE_URL = 'http://10.106.41.101:3000/api'; 

const axiosClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// THÊM NGƯỜI GÁC CỔNG (INTERCEPTOR) Ở ĐÂY
axiosClient.interceptors.request.use(
  async (config) => {
    try {
      // 1. Chui vào kho lấy Vòng tay (Token) ra
      const token = await AsyncStorage.getItem('userToken');
      
      // 2. Nếu có token -> Đeo vào tay (nhét vào Header gửi lên Server)
      if (token) {
        // Chuẩn bảo mật quốc tế là phải thêm chữ "Bearer " phía trước chuỗi Token
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.log("Lỗi khi lấy token đính kèm API:", error);
    }
    
    // 3. Cho phép gói hàng API được gửi đi
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default axiosClient;