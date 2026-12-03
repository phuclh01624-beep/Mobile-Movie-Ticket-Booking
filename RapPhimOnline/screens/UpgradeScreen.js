import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, Platform, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axiosClient from '../api/axiosClient';

// 1. Import Component tách rời
import VipPackageCard from '../components/VipPackageCard';

// 2. Import Redux
import { useDispatch, useSelector } from 'react-redux';
import { upgradeVIP } from '../redux/userSlice';

export default function UpgradeScreen({ navigation }) {
  const dispatch = useDispatch();
  const currentUser = useSelector(state => state.user.currentUser);
  const [loading, setLoading] = useState(false);

  const handleUpgrade = async () => {
    setLoading(true);
    try {
      // Xóa bỏ .catch() ở đây. Nếu API lỗi, nó sẽ tự động văng xuống khối catch bên dưới để báo lỗi cho người dùng.
      await axiosClient.put(`/users/${currentUser.id}`, { role: 'vip' });

      // Bắn lệnh lên Redux
      dispatch(upgradeVIP());

      // LƯU Ý QUAN TRỌNG: Cập nhật lại AsyncStorage để giữ VIP
      const updatedUser = { ...currentUser, role: 'vip' };
      await AsyncStorage.setItem('userInfo', JSON.stringify(updatedUser));

      setLoading(false);

      // Cập nhật câu thông báo thêm chữ "30 ngày" cho thực tế
      if (Platform.OS === 'web') {
        alert("Chúc mừng! Bạn đã trở thành hội viên VIP trong 30 ngày.");
        navigation.goBack();
      } else {
        Alert.alert(
          "Giao dịch thành công 🎉", 
          "Chào mừng bạn đến với đặc quyền VIP trong 30 ngày tới!", 
          [{ text: "Tuyệt vời", onPress: () => navigation.goBack() }]
        );
      }
    } catch (error) {
      setLoading(false);
      console.error("Lỗi nâng cấp:", error);
      if (Platform.OS === 'web') alert('Lỗi hệ thống, không thể nâng cấp.');
      else Alert.alert("Lỗi", "Hệ thống đang bận, vui lòng thử lại sau.");
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.mainTitle}>Mở khóa toàn bộ vũ trụ Anime</Text>
      <Text style={styles.subTitle}>Chọn gói cước phù hợp với bạn và trải nghiệm ngay.</Text>

      {/* Gọi Component Tái sử dụng vào đây */}
      <VipPackageCard 
        title="Gói Premium"
        price="99.000đ"
        duration="tháng"
        isActive={true}
        benefits={[
          "Xem không giới hạn kho phim đặc quyền",
          "Mở khóa tất cả các tập phim mới nhất",
          "Chất lượng hình ảnh siêu nét 4K/HDR",
          "Không bị làm phiền bởi quảng cáo"
        ]}
        onPress={handleUpgrade}
      />

      {loading && <ActivityIndicator size={40} color="#ffd700" style={{ marginTop: 20 }} />}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050505' },
  content: { padding: 20, paddingTop: 40 },
  mainTitle: { color: '#fff', fontSize: 28, fontWeight: 'bold', textAlign: 'center', marginBottom: 10 },
  subTitle: { color: '#aaa', fontSize: 16, textAlign: 'center', marginBottom: 30, paddingHorizontal: 20 }
});