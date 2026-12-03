import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Alert, Platform, Modal, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axiosClient from '../api/axiosClient';

export default function EpisodeManagementScreen({ route, navigation }) {
  const { movieId, movieTitle } = route.params;
  const [episodes, setEpisodes] = useState([]);
  const [loading, setLoading] = useState(true);

  // --- STATE CHO MODAL THÊM/SỬA TẬP PHIM ---
  const [modalVisible, setModalVisible] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    episode_number: '',
    title: '',
    video_url: ''
  });

  const fetchEpisodes = async () => {
    try {
      const res = await axiosClient.get(`/movies/${movieId}/episodes`);
      setEpisodes(res.data);
    } catch (error) {
      console.error("Lỗi lấy tập phim:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEpisodes();
  }, []);

  // --- MỞ MODAL THÊM MỚI ---
  const openAddModal = () => {
    setIsEditMode(false);
    setEditingId(null);
    setFormData({ episode_number: '', title: '', video_url: '' }); // Xóa trắng form
    setModalVisible(true);
  };

  // --- MỞ MODAL SỬA ---
  const openEditModal = (ep) => {
    setIsEditMode(true);
    setEditingId(ep.id);
    setFormData({
      episode_number: ep.episode_number?.toString() || '',
      title: ep.title || '',
      video_url: ep.video_url || ''
    });
    setModalVisible(true);
  };

  // --- HÀM LƯU DỮ LIỆU (POST / PUT) ---
  const handleSaveEpisode = async () => {
    if (!formData.episode_number || !formData.video_url) {
      Alert.alert('Lỗi', 'Số tập và Link video là bắt buộc!');
      return;
    }

    try {
      if (isEditMode) {
        // Cập nhật tập phim
        await axiosClient.put(`/episodes/${editingId}`, formData);
        Alert.alert('Thành công', 'Đã cập nhật tập phim!');
      } else {
        // Thêm tập phim mới (gắn với movieId)
        await axiosClient.post(`/movies/${movieId}/episodes`, formData);
        Alert.alert('Thành công', 'Đã thêm tập mới!');
      }
      setModalVisible(false);
      fetchEpisodes(); // Tải lại danh sách sau khi lưu
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể lưu dữ liệu lúc này.');
      console.error(error);
    }
  };

  // --- HÀM XÓA ---
  const handleDeleteEpisode = (episodeId, episodeTitle) => {
    const processDelete = async () => {
      try {
        await axiosClient.delete(`/episodes/${episodeId}`);
        setEpisodes(episodes.filter(ep => ep.id !== episodeId));
        if (Platform.OS === 'web') window.alert('Đã xóa tập phim!');
        else Alert.alert('Thành công', 'Đã xóa tập phim!');
      } catch (error) {
        if (Platform.OS === 'web') window.alert('Lỗi khi xóa tập phim.');
        else Alert.alert('Lỗi', 'Không thể xóa tập phim lúc này.');
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm(`Xóa "${episodeTitle}"?`)) processDelete();
    } else {
      Alert.alert('Xóa Tập Phim', `Bạn có chắc chắn muốn xóa "${episodeTitle}"?`, [
        { text: 'Hủy', style: 'cancel' },
        { text: 'Xóa', style: 'destructive', onPress: processDelete }
      ]);
    }
  };

  if (loading) return <ActivityIndicator style={{ flex: 1, justifyContent: 'center' }} size={40} color="#3b82f6" />;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#1a1a1a" />
        </TouchableOpacity>
        <Text style={styles.title} numberOfLines={1}>{movieTitle}</Text>
      </View>

      {/* NÚT THÊM TẬP ĐÃ ĐƯỢC GẮN HÀM openAddModal */}
      <TouchableOpacity style={styles.addBtn} onPress={openAddModal}>
        <Ionicons name="add-circle-outline" size={24} color="#fff" />
        <Text style={styles.addBtnText}>Thêm Tập Mới</Text>
      </TouchableOpacity>

      <FlatList
        data={episodes}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={{textAlign: 'center', marginTop: 20, color: '#666'}}>Phim này chưa có tập nào.</Text>}
        renderItem={({ item }) => (
          <View style={styles.episodeCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.epTitle}>Tập {item.episode_number}: {item.title || 'Không có tiêu đề'}</Text>
              <Text style={{fontSize: 12, color: '#666', marginTop: 4}} numberOfLines={1}>{item.video_url}</Text>
            </View>
            <View style={styles.actions}>
              <TouchableOpacity style={[styles.actionBtn, {backgroundColor: '#f59e0b', marginRight: 8}]} onPress={() => openEditModal(item)}>
                <Ionicons name="pencil" size={16} color="#fff" />
              </TouchableOpacity>
              <TouchableOpacity style={[styles.actionBtn, {backgroundColor: '#ef4444'}]} onPress={() => handleDeleteEpisode(item.id, `Tập ${item.episode_number}`)}>
                <Ionicons name="trash" size={16} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

      {/* --- GIAO DIỆN MODAL HIỂN THỊ NỔI LÊN TRÊN --- */}
      <Modal visible={modalVisible} transparent={true} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{isEditMode ? 'Sửa Tập Phim' : 'Thêm Tập Mới'}</Text>
            
            <TextInput
              style={styles.input}
              placeholder="Số tập (VD: 1, 2, 3...)"
              keyboardType="numeric"
              value={formData.episode_number}
              onChangeText={(text) => setFormData({...formData, episode_number: text})}
            />
            <TextInput
              style={styles.input}
              placeholder="Tên tập (Không bắt buộc)"
              value={formData.title}
              onChangeText={(text) => setFormData({...formData, title: text})}
            />
            <TextInput
              style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
              placeholder="Link Video / iframe URL *"
              multiline
              value={formData.video_url}
              onChangeText={(text) => setFormData({...formData, video_url: text})}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity style={[styles.modalBtn, styles.cancelBtn]} onPress={() => setModalVisible(false)}>
                <Text style={styles.btnText}>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalBtn, styles.saveBtn]} onPress={handleSaveEpisode}>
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
  header: { flexDirection: 'row', alignItems: 'center', padding: 20, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee' },
  backBtn: { marginRight: 15 },
  title: { fontSize: 18, fontWeight: 'bold', color: '#1a1a1a', flex: 1 },
  addBtn: { flexDirection: 'row', backgroundColor: '#10b981', margin: 15, padding: 12, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  addBtnText: { color: '#fff', fontWeight: 'bold', marginLeft: 8, fontSize: 16 },
  list: { paddingHorizontal: 15, paddingBottom: 50 },
  episodeCard: { flexDirection: 'row', backgroundColor: '#fff', padding: 15, borderRadius: 8, marginBottom: 10, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 3, elevation: 2 },
  epTitle: { fontSize: 16, fontWeight: '600' },
  actions: { flexDirection: 'row' },
  actionBtn: { padding: 8, borderRadius: 6 },
  
  // Styles cho Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: '#fff', padding: 20, borderRadius: 12, elevation: 5 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 15, textAlign: 'center' },
  input: { backgroundColor: '#f9fafb', borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, marginBottom: 15, fontSize: 15 },
  modalButtons: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  modalBtn: { flex: 1, padding: 12, borderRadius: 8, alignItems: 'center', marginHorizontal: 5 },
  cancelBtn: { backgroundColor: '#e5e7eb' },
  saveBtn: { backgroundColor: '#2563eb' },
  btnText: { fontWeight: 'bold', fontSize: 16, color: '#333' }
});