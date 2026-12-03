import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, Alert, Platform, Modal, TouchableOpacity } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { setUsers, removeUser } from '../redux/userAdminSlice';
import axiosClient from '../api/axiosClient';
import AdminUserCard from '../components/AdminUserCard';

export default function UserManagementScreen() {
  const dispatch = useDispatch();
  const listUsers = useSelector(state => state.userAdmin.listUsers);
  const [loading, setLoading] = useState(true);

  // --- STATE CHO MODAL ĐỔI QUYỀN ---
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [newRole, setNewRole] = useState('user'); // Mặc định là user thường

  const fetchUsers = async () => {
    try {
      const res = await axiosClient.get('/users'); 
      dispatch(setUsers(res.data));
    } catch (error) {
      console.error("Lỗi lấy danh sách user:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // --- HÀM MỞ MODAL ---
  const openEditRoleModal = (user) => {
    setSelectedUser(user);
    setNewRole(user.role || 'user'); // Gắn quyền hiện tại của user vào state
    setModalVisible(true);
  };

  // --- HÀM LƯU QUYỀN MỚI (PUT) ---
  const handleSaveRole = async () => {
    try {
      // Gọi API cập nhật role mà bạn đã viết sẵn ở server.js
      await axiosClient.put(`/users/${selectedUser.id}`, { role: newRole });
      
      Alert.alert('Thành công', `Đã cấp quyền ${newRole.toUpperCase()} cho ${selectedUser.username}!`);
      setModalVisible(false);
      fetchUsers(); // Tải lại danh sách để màu sắc của thẻ thay đổi ngay lập tức
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể cập nhật quyền lúc này.');
      console.error(error);
    }
  };

  // --- HÀM XÓA USER ---
  const handleDeleteUser = (id, email) => {
    const processDelete = async () => {
      try {
        await axiosClient.delete(`/users/${id}`);
        dispatch(removeUser(id));
        if (Platform.OS === 'web') window.alert('Đã xóa tài khoản!');
        else Alert.alert('Thành công', 'Đã xóa tài khoản!');
      } catch (error) {
        if (Platform.OS === 'web') window.alert('Lỗi xóa tài khoản.');
        else Alert.alert('Lỗi', 'Không thể xóa tài khoản này.');
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm(`Xóa vĩnh viễn tài khoản ${email}?`)) processDelete();
    } else {
      Alert.alert('Cảnh báo', `Xóa vĩnh viễn tài khoản ${email}?`, [
        { text: 'Hủy', style: 'cancel' },
        { text: 'Xóa', style: 'destructive', onPress: processDelete }
      ]);
    }
  };

  if (loading) return <ActivityIndicator style={{ flex: 1, justifyContent: 'center' }} size={40} color="#10b981" />;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Quản lý Hội viên</Text>
      </View>

      <FlatList
        data={listUsers}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <AdminUserCard 
            user={item}
            onEditRole={() => openEditRoleModal(item)} // Gắn hàm mở Modal vào đây
            onDelete={() => handleDeleteUser(item.id, item.email)}
          />
        )}
      />

      {/* --- GIAO DIỆN MODAL PHÂN QUYỀN --- */}
      <Modal visible={modalVisible} transparent={true} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Cấp quyền tài khoản</Text>
            {selectedUser && (
              <Text style={styles.modalSubtitle}>Đang chọn: {selectedUser.email}</Text>
            )}

            {/* Các nút chọn quyền */}
            <View style={styles.roleOptions}>
              <TouchableOpacity 
                style={[styles.roleBtn, newRole === 'admin' && { backgroundColor: '#ef4444', borderColor: '#ef4444' }]} 
                onPress={() => setNewRole('admin')}
              >
                <Text style={[styles.roleBtnText, newRole === 'admin' && { color: '#fff' }]}>ADMIN</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.roleBtn, newRole === 'vip' && { backgroundColor: '#f59e0b', borderColor: '#f59e0b' }]} 
                onPress={() => setNewRole('vip')}
              >
                <Text style={[styles.roleBtnText, newRole === 'vip' && { color: '#fff' }]}>VIP</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.roleBtn, newRole === 'user' && { backgroundColor: '#6b7280', borderColor: '#6b7280' }]} 
                onPress={() => setNewRole('user')}
              >
                <Text style={[styles.roleBtnText, newRole === 'user' && { color: '#fff' }]}>THƯỜNG</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity style={[styles.modalBtn, styles.cancelBtn]} onPress={() => setModalVisible(false)}>
                <Text style={styles.btnText}>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalBtn, styles.saveBtn]} onPress={handleSaveRole}>
                <Text style={[styles.btnText, {color: '#fff'}]}>Lưu Lại</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f6f8' },
  header: { padding: 20, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee' },
  title: { fontSize: 22, fontWeight: '900', color: '#1a1a1a' },
  list: { padding: 15, paddingBottom: 100 },
  
  // Styles cho Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: '#fff', padding: 25, borderRadius: 12, elevation: 5 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', textAlign: 'center', marginBottom: 5 },
  modalSubtitle: { fontSize: 14, color: '#666', textAlign: 'center', marginBottom: 20 },
  
  roleOptions: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 25 },
  roleBtn: { flex: 1, borderWidth: 1, borderColor: '#ddd', paddingVertical: 10, borderRadius: 8, alignItems: 'center', marginHorizontal: 4 },
  roleBtnText: { fontWeight: 'bold', color: '#666' },

  modalButtons: { flexDirection: 'row', justifyContent: 'space-between' },
  modalBtn: { flex: 1, padding: 12, borderRadius: 8, alignItems: 'center', marginHorizontal: 5 },
  cancelBtn: { backgroundColor: '#e5e7eb' },
  saveBtn: { backgroundColor: '#2563eb' },
  btnText: { fontWeight: 'bold', fontSize: 16, color: '#333' }
});