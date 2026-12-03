import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axiosClient from '../api/axiosClient';

// 1. Import Redux để xài chung dữ liệu
import { useDispatch, useSelector } from 'react-redux';
import { setRevenueData } from '../redux/adminSlice'; 

// 2. Import Component giao diện đã tách riêng (Code Clean)
import SummaryCard from '../components/SummaryCard';

export default function RevenueScreen({ navigation }) {
  // Khởi tạo công cụ bắn dữ liệu lên kho Redux
  const dispatch = useDispatch();
  
  // Móc dữ liệu doanh thu từ kho Redux ra để sử dụng
  const revenueData = useSelector(state => state.admin.revenueData); 
  
  // TỐI ƯU UX: Nếu trong kho Redux đã có dữ liệu (revenueData != null) thì loading = false luôn, 
  // giúp người dùng không bị xem màn hình trắng khi quay lại tab này.
  const [loading, setLoading] = useState(!revenueData);

  // useEffect sẽ chạy 1 lần duy nhất khi màn hình này vừa được mở lên
  useEffect(() => {
    const fetchRevenue = async () => {
      try {
        // Gọi API lên Server để lấy số liệu mới nhất
        const res = await axiosClient.get('/admin/revenue');
        
        // Cập nhật số liệu mới đó vào kho Redux để lưu trữ
        dispatch(setRevenueData(res.data)); 
      } catch (error) {
        console.error("Lỗi lấy dữ liệu doanh thu:", error);
      } finally {
        // Dù lấy thành công hay thất bại thì cũng tắt vòng xoay loading
        setLoading(false);
      }
    };
    fetchRevenue();
  }, [dispatch]);

  // HÀM HỖ TRỢ: Định dạng số tiền từ 594000 -> 594.000đ
  const formatCurrency = (amount) => {
    return Number(amount).toLocaleString('vi-VN') + 'đ';
  };

  // HÀM HỖ TRỢ: Cắt gọt chuỗi thời gian loằng ngoằng của MySQL thành chuẩn Việt Nam (DD/MM/YYYY)
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const d = new Date(dateString);
    return `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}/${d.getFullYear()}`;
  };

  // Nếu đang tải dữ liệu lần đầu -> Hiện vòng xoay màu đen giữa màn hình
  if (loading) {
    return (
      <ActivityIndicator style={{flex: 1, backgroundColor: '#f5f6fa'}} size={40} color="#333" />
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Nút Quay Lại */}
      <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back" size={24} color="#333" />
        <Text style={styles.backText}>Quay lại</Text>
      </TouchableOpacity>

      {/* KHỐI 1: TỔNG QUAN DOANH THU (Sử dụng lại component SummaryCard) */}
      <View style={styles.summaryContainer}>
        <SummaryCard 
          icon="logo-usd" 
          title="Tổng Doanh Thu" 
          value={formatCurrency(revenueData?.totalRevenue || 0)} 
          percentage="+12.5%" 
        />
        <SummaryCard 
          icon="people-outline" 
          title="Gói Đang Hoạt Động" 
          value={revenueData?.activePackages || 0} 
          percentage="+8.2%" 
        />
        <SummaryCard 
          icon="calendar-outline" 
          title="Doanh Thu Tháng Này" 
          value={formatCurrency(revenueData?.monthlyRevenue || 0)} 
          percentage="+15.8%" 
        />
      </View>

      {/* KHỐI 2: BẢNG LỊCH SỬ GIAO DỊCH VIP GẦN ĐÂY */}
      <View style={styles.tableContainer}>
        {/* Tiêu đề bảng */}
        <View style={styles.tableHeaderRow}>
          <View>
            <Text style={styles.tableTitle}>Gói Đăng Ký Gần Đây</Text>
            <Text style={styles.tableSubTitle}>Danh sách người dùng đã mua gói Premium</Text>
          </View>
          <View style={styles.vipTag}>
            <Ionicons name="diamond-outline" size={16} color="#d4af37" />
            <Text style={styles.vipTagText}>VIP</Text>
          </View>
        </View>

        {/* Cấu trúc Bảng có thể vuốt ngang (Tránh bị tràn chữ trên điện thoại màn hình nhỏ) */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={{ minWidth: 600 }}>
            {/* Cột tiêu đề */}
            <View style={styles.tableRowHeader}>
              <Text style={[styles.columnHeader, { width: 70 }]}>Mã GD</Text>
              <Text style={[styles.columnHeader, { width: 140 }]}>Người dùng</Text>
              <Text style={[styles.columnHeader, { width: 190 }]}>Email</Text>
              <Text style={[styles.columnHeader, { width: 100 }]}>Ngày bắt đầu</Text>
              <Text style={[styles.columnHeader, { width: 100 }]}>Ngày hết hạn</Text>
            </View>

            {/* Dùng .map() để lặp qua mảng dữ liệu và in ra từng dòng giao dịch */}
            {revenueData?.recentTransactions?.map((item, index) => (
              <View key={item.id} style={[styles.tableRow, index === revenueData.recentTransactions.length - 1 && { borderBottomWidth: 0 }]}>
                <Text style={[styles.cellText, { width: 70, fontWeight: 'bold' }]}>#{item.id}</Text>
                <Text style={[styles.cellText, { width: 140 }]} numberOfLines={1}>{item.name}</Text>
                <Text style={[styles.cellText, { width: 190, color: '#888' }]} numberOfLines={1}>{item.email}</Text>
                <Text style={[styles.cellText, { width: 100 }]}>{formatDate(item.startDate)}</Text>
                <Text style={[styles.cellText, { width: 100 }]}>{formatDate(item.endDate)}</Text>
              </View>
            ))}

            {/* Hiển thị câu thông báo nếu mảng trống (Chưa có ai nạp VIP) */}
            {(!revenueData?.recentTransactions || revenueData.recentTransactions.length === 0) && (
              <Text style={{ textAlign: 'center', marginTop: 20, color: '#888', width: 600 }}>Chưa có giao dịch nào.</Text>
            )}
          </View>
        </ScrollView>
      </View>
      
      {/* Khoảng trống tạo độ thoáng ở đáy màn hình */}
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}



const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f6fa', paddingHorizontal: 15 },
  backBtn: { flexDirection: 'row', alignItems: 'center', marginTop: 15, marginBottom: 15 },
  backText: { fontSize: 16, marginLeft: 5, color: '#333', fontWeight: '500' },
  summaryContainer: { marginBottom: 20 },
  tableContainer: { backgroundColor: '#fff', borderRadius: 12, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
  tableHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25 },
  tableTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 5 },
  tableSubTitle: { fontSize: 14, color: '#888' },
  vipTag: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fffbe6', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: '#ffe58f' },
  vipTagText: { color: '#d4af37', fontWeight: 'bold', marginLeft: 5, fontSize: 13 },
  tableRowHeader: { flexDirection: 'row', paddingBottom: 15, borderBottomWidth: 1, borderBottomColor: '#eee', marginBottom: 10 },
  columnHeader: { fontSize: 14, fontWeight: 'bold', color: '#888' },
  tableRow: { flexDirection: 'row', paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#f0f0f0', alignItems: 'center' },
  cellText: { fontSize: 14, color: '#333', paddingRight: 10 }
});