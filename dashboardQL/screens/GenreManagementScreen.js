import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Alert, Platform, Modal, TextInput, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSelector, useDispatch } from 'react-redux';
import { setGenres, removeGenre } from '../redux/genreAdminSlice';
import axiosClient from '../api/axiosClient';

export default function GenreManagementScreen() {
  const dispatch = useDispatch();
  const listGenres = useSelector(state => state.genreAdmin.listGenres);
  const [loading, setLoading] = useState(true);

  // --- STATE CHO MODAL ---
  const [modalVisible, setModalVisible] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  // Dữ liệu form khớp với API của bạn
  const [formData, setFormData] = useState({
    name: '',
    image_url: ''
  });

  const fetchGenres = async () => {
    try {
      const res = await axiosClient.get('/genres');
      dispatch(setGenres(res.data));
    } catch (error) {
      console.error("Lỗi lấy danh sách thể loại:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGenres();
  }, []);

  const openAddModal = () => {
    setIsEditMode(false);
    setEditingId(null);
    setFormData({ name: '', image_url: '' }); // Xóa trắng form
    setModalVisible(true);
  };

  const openEditModal = (genre) => {
    setIsEditMode(true);
    setEditingId(genre.id);
    setFormData({
      name: genre.name || '',
      image_url: genre.image_url || '' // Đổ dữ liệu ảnh cũ vào form
    });
    setModalVisible(true);
  };

  const handleSaveGenre = async () => {
    if (!formData.name.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập tên thể loại!');
      return;
    }
    
    try {
      if (isEditMode) {
        // GỌI API PUT (Sửa)
        await axiosClient.put(`/genres/${editingId}`, formData);
        Alert.alert('Thành công', 'Đã cập nhật thể loại!');
      } else {
        // GỌI API POST (Thêm mới)
        await axiosClient.post('/genres', formData);
        Alert.alert('Thành công', 'Đã thêm thể loại mới!');
      }
      setModalVisible(false);
      fetchGenres(); // Load lại danh sách ngay lập tức
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể lưu thể loại lúc này!');
      console.error(error);
    }
  };

  const handleDeleteGenre = (id, name) => {
    const processDelete = async () => {
      try {
        // GỌI API DELETE (Xóa)
        await axiosClient.delete(`/genres/${id}`);
        dispatch(removeGenre(id));
        if (Platform.OS === 'web') window.alert('Đã xóa thể loại!');
        else Alert.alert('Thành công', 'Đã xóa thể loại!');
      } catch (error) {
        if (Platform.OS === 'web') window.alert('Lỗi: Thể loại này có thể đang gắn với một bộ phim, không thể xóa!');
        else Alert.alert('Lỗi', 'Thể loại này có thể đang gắn với một bộ phim, không thể xóa!');
        console.error(error);
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm(`Xóa vĩnh viễn thể loại "${name}"?`)) processDelete();
    } else {
      Alert.alert('Xác nhận xóa', `Xóa vĩnh viễn thể loại "${name}"?`, [
        { text: 'Hủy', style: 'cancel' },
        { text: 'Xóa', style: 'destructive', onPress: processDelete }
      ]);
    }
  };

  if (loading) return <ActivityIndicator style={{ flex: 1, justifyContent: 'center' }} size={40} color="#8b5cf6" />;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Quản lý Thể loại</Text>
        <TouchableOpacity style={styles.addBtn} onPress={openAddModal}>
          <Ionicons name="add" size={20} color="#fff" />
          <Text style={styles.addBtnText}>Thêm mới</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={listGenres}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        numColumns={2}
        renderItem={({ item }) => (
          <View style={styles.genreCard}>
            {/* Hiển thị ảnh minh họa của thể loại */}
            <Image 
              source={{ uri: item.image_url || 'https://via.placeholder.com/150?text=No+Image' }} 
              style={styles.genreImage} 
            />
            <View style={styles.genreInfo}>
              <Text style={styles.genreName} numberOfLines={1}>{item.name}</Text>
              <View style={styles.actions}>
                <TouchableOpacity style={styles.iconBtn} onPress={() => openEditModal(item)}>
                  <Ionicons name="pencil" size={18} color="#f59e0b" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.iconBtn} onPress={() => handleDeleteGenre(item.id, item.name)}>
                  <Ionicons name="trash" size={18} color="#ef4444" />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      />

      {/* --- MODAL THÊM / SỬA THỂ LOẠI --- */}
      <Modal visible={modalVisible} transparent={true} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{isEditMode ? 'Sửa Thể Loại' : 'Thêm Thể Loại'}</Text>
            
            <TextInput
              style={styles.input}
              placeholder="Tên thể loại (VD: Hành động) *"
              value={formData.name}
              onChangeText={(text) => setFormData({...formData, name: text})}
            />
            
            <TextInput
              style={styles.input}
              placeholder="Link ảnh minh họa (URL)"
              value={formData.image_url}
              onChangeText={(text) => setFormData({...formData, image_url: text})}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity style={[styles.modalBtn, styles.cancelBtn]} onPress={() => setModalVisible(false)}>
                <Text style={styles.btnText}>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalBtn, styles.saveBtn]} onPress={handleSaveGenre}>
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
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee' },
  title: { fontSize: 22, fontWeight: '900', color: '#1a1a1a' },
  addBtn: { flexDirection: 'row', backgroundColor: '#8b5cf6', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, alignItems: 'center' },
  addBtnText: { color: '#fff', fontWeight: 'bold', marginLeft: 4 },
  list: { padding: 10, paddingBottom: 100 },
  
  // Tinh chỉnh lại Card để chứa ảnh
  genreCard: { flex: 1, backgroundColor: '#fff', margin: 6, borderRadius: 12, overflow: 'hidden', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
  genreImage: { width: '100%', height: 100, backgroundColor: '#e2e8f0' },
  genreInfo: { padding: 10 },
  genreName: { fontSize: 16, fontWeight: 'bold', color: '#1e293b', marginBottom: 10, textAlign: 'center' },
  actions: { flexDirection: 'row', justifyContent: 'space-around', borderTopWidth: 1, borderTopColor: '#f1f5f9', paddingTop: 8 },
  iconBtn: { padding: 5 },
  
  // Styles Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: '#fff', padding: 20, borderRadius: 12, elevation: 5 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 15, textAlign: 'center' },
  input: { backgroundColor: '#f9fafb', borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, marginBottom: 15, fontSize: 15 },
  modalButtons: { flexDirection: 'row', justifyContent: 'space-between' },
  modalBtn: { flex: 1, padding: 12, borderRadius: 8, alignItems: 'center', marginHorizontal: 5 },
  cancelBtn: { backgroundColor: '#e5e7eb' },
  saveBtn: { backgroundColor: '#8b5cf6' },
  btnText: { fontWeight: 'bold', fontSize: 16, color: '#333' }
});