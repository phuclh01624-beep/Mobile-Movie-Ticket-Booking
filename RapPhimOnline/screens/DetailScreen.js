import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity, Dimensions, TextInput, Alert, Platform } from 'react-native';
import { Video, ResizeMode } from 'expo-av';
import { Ionicons } from '@expo/vector-icons'; 
import axiosClient from '../api/axiosClient';

// Import Redux
import { useSelector, useDispatch } from 'react-redux';
import { addToWatchlist, removeFromWatchlist } from '../redux/movieSlice';

const getValidMedia = (url) => {
  if (!url || url === '') return null;
  
  // Nếu link đã có http/https chuẩn thì trả về y nguyên, không đụng chạm gì cả!
  if (url.startsWith('http')) return url; 
  
  if (url.startsWith('/')) return `http://10.106.41.101:3000${url}`; // Nhớ giữ IP của bạn
  return encodeURI(url);
};

const { width } = Dimensions.get('window');
const VIDEO_HEIGHT = width * (9 / 16);

export default function DetailScreen({ route, navigation }) {
  const { movie } = route.params;

  const dispatch = useDispatch();
  const currentUser = useSelector((state) => state.user.currentUser);
  const watchlist = useSelector((state) => state.movies.watchlist);

  const isFavorite = watchlist ? watchlist.some(item => Number(item.movie_id) === Number(movie.id) || Number(item.id) === Number(movie.id)) : false;

  const [episodes, setEpisodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentVideo, setCurrentVideo] = useState(null);
  const [playingEpisodeId, setPlayingEpisodeId] = useState(null);

  const [ratingData, setRatingData] = useState({ average_score: 0, total_ratings: 0 });
  const [userScore, setUserScore] = useState(0); 
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');

  const progressRef = useRef(0); 
  const userRef = useRef(null);  
  const episodeRef = useRef(null); 
  
  //THÊM 2 REF ĐỂ QUẢN LÝ VIỆC TUA VIDEO
  const videoRef = useRef(null);
  const isSeekingDone = useRef(false);

  useEffect(() => {
    userRef.current = currentUser;

    const initData = async () => {
      setLoading(true);
      try {
        const [episodesRes, ratingsRes, commentsRes] = await Promise.all([
          axiosClient.get(`/movies/${movie.id}/episodes`),
          axiosClient.get(`/movies/${movie.id}/ratings`),
          axiosClient.get(`/movies/${movie.id}/comments`)
        ]);

        const allEpisodes = episodesRes.data;
        setEpisodes(allEpisodes);
        
        if (allEpisodes.length > 0) {
          let targetEpisode = allEpisodes[0]; // Mặc định là tập 1
          
          //  LOGIC CHỌN TẬP TỪ LỊCH SỬ
          if (movie.episode_id) {
            const found = allEpisodes.find(ep => Number(ep.id) === Number(movie.episode_id));
            if (found) {
              targetEpisode = found; 
            }
          }

          setCurrentVideo(targetEpisode.video_url || movie.video_url);
          setPlayingEpisodeId(targetEpisode.id);
          episodeRef.current = targetEpisode.id;
        } else if (movie.video_url) {
          setCurrentVideo(movie.video_url);
        }
        setRatingData(ratingsRes.data);
        setComments(commentsRes.data);

      } catch (error) {
        console.error('Lỗi tải dữ liệu chi tiết:', error);
      } finally {
        setLoading(false);
      }
    };

    initData();

    return () => {
      if (userRef.current && progressRef.current > 0) {
        axiosClient.post('/histories', { 
          user_id: userRef.current.id, 
          movie_id: movie.id, 
          episode_id: episodeRef.current,
          progress: progressRef.current 
        }).catch(e => console.log("Lỗi lưu lịch sử ngầm:", e));
      }
    };
  }, [movie.id, currentUser, movie.episode_id]);

  const handlePlaybackStatusUpdate = (status) => {
    if (status.isLoaded && status.durationMillis) {
      // Cập nhật tiến trình lưu lịch sử
      const percent = Math.floor((status.positionMillis / status.durationMillis) * 100);
      if (percent > progressRef.current) {
        progressRef.current = percent;
      }

      // 🚀 TỰ ĐỘNG TUA ĐÚNG SỐ PHÚT XEM DỞ
      if (movie.progress && !isSeekingDone.current && status.durationMillis > 0) {
        isSeekingDone.current = true; // Đánh dấu đã tua xong để không bị tua liên tục
        const seekMillis = (movie.progress / 100) * status.durationMillis;
        videoRef.current?.setPositionAsync(seekMillis);
      }
    }
  };

  const handleToggleWatchlist = async () => {
    if (!currentUser) {
      if (Platform.OS === 'web') alert('Vui lòng đăng nhập để lưu phim!');
      else Alert.alert('Lỗi', 'Vui lòng đăng nhập để lưu phim!');
      return;
    }

    try {
      if (isFavorite) {
        const watchlistItem = watchlist.find(item => Number(item.movie_id) === Number(movie.id) || Number(item.id) === Number(movie.id));
        if (watchlistItem) {
          await axiosClient.delete(`/users/${currentUser.id}/watchlists/${movie.id}`);
          dispatch(removeFromWatchlist(watchlistItem.watchlist_id || watchlistItem.id));
          
          if (Platform.OS === 'web') alert('Đã bỏ lưu khỏi thư viện.');
          else Alert.alert('Thành công', 'Đã bỏ lưu khỏi thư viện.');
        }
      } else {
        const res = await axiosClient.post('/watchlists', { user_id: currentUser.id, movie_id: movie.id });
        const newItem = {
          ...res.data,
          watchlist_id: res.data.id || res.data.watchlist_id,
          id: movie.id, 
          title: movie.title,
          poster_url: movie.poster_url
        };
        dispatch(addToWatchlist(newItem));

        if (Platform.OS === 'web') alert('Đã lưu phim vào thư viện!');
        else Alert.alert('Thành công', 'Đã lưu phim vào thư viện!');
      }
    } catch (error) {
      if (Platform.OS === 'web') alert('Có lỗi xảy ra khi lưu thư viện.');
      else Alert.alert('Lỗi', 'Có lỗi xảy ra khi lưu thư viện.');
    }
  };

  const handlePlayEpisode = (episode) => {
    //  Reset lại cờ tua phim nếu người dùng tự tay chọn tập khác
    isSeekingDone.current = true; 
    
    setCurrentVideo(episode.video_url);
    setPlayingEpisodeId(episode.id);
    episodeRef.current = episode.id;
  };

  const handlePostRating = async (score) => {
    if (!currentUser) {
      if (Platform.OS === 'web') alert('Vui lòng đăng nhập để đánh giá phim!');
      else Alert.alert('Lỗi', 'Vui lòng đăng nhập để đánh giá phim!');
      return;
    }
    try {
      await axiosClient.post('/ratings', { user_id: currentUser.id, movie_id: movie.id, score: score });
      setUserScore(score);
      
      if (Platform.OS === 'web') alert('Cảm ơn bạn đã đánh giá phim!');
      else Alert.alert('Thành công', 'Cảm ơn bạn đã đánh giá phim!');
      
      const res = await axiosClient.get(`/movies/${movie.id}/ratings`);
      setRatingData(res.data);
    } catch (error) {
      if (error.response?.status === 409) {
        if (Platform.OS === 'web') alert('Bạn đã đánh giá phim này rồi!');
        else Alert.alert('Thông báo', 'Bạn đã đánh giá phim này rồi!');
      } else {
        if (Platform.OS === 'web') alert('Không thể gửi đánh giá.');
        else Alert.alert('Lỗi', 'Không thể gửi đánh giá.');
      }
    }
  };

  const handlePostComment = async () => {
    if (!newComment.trim()) return;
    if (!currentUser) {
      if (Platform.OS === 'web') alert('Vui lòng đăng nhập để bình luận!');
      else Alert.alert('Lỗi', 'Vui lòng đăng nhập để bình luận!');
      return;
    }
    try {
      await axiosClient.post('/comments', { user_id: currentUser.id, movie_id: movie.id, content: newComment });
      setNewComment(''); 
      const res = await axiosClient.get(`/movies/${movie.id}/comments`);
      setComments(res.data);
    } catch (error) {
      if (Platform.OS === 'web') alert('Không thể gửi bình luận.');
      else Alert.alert('Lỗi', 'Không thể gửi bình luận.');
    }
  };

  if (loading) return <ActivityIndicator style={styles.loader} size={40} color="#e50914" />;

  return (
    <ScrollView style={styles.container} bounces={false}>
      
      <View style={styles.videoContainer}>
      {currentVideo ? (
          <Video
            ref={videoRef} //  GẮN REF ĐỂ ĐIỀU KHIỂN TUA
            source={{ uri: getValidMedia(currentVideo) }}
            resizeMode={ResizeMode.CONTAIN} 
            shouldPlay={false} 
            useNativeControls={true} 
            onPlaybackStatusUpdate={handlePlaybackStatusUpdate} 
            style={{ width: '100%', height: '100%' }} 
            onError={(e) => console.log("LỖI TẢI VIDEO:", e, "Link đang tải:", getValidMedia(currentVideo))} 
          />
        ) : (
          <View style={styles.posterPlaceholder}>
            <Text style={styles.posterText}>🎬 Đang cập nhật video...</Text>
          </View>
        )}
      </View>

      <View style={styles.infoContainer}>
        <View style={styles.ratingBadge}>
          <Text style={styles.ratingText}>
            ⭐ {Number(ratingData.average_score).toFixed(1)}/5 ({ratingData.total_ratings} lượt)
          </Text>
        </View>

        <View style={styles.titleRow}>
          <Text style={styles.title} numberOfLines={2}>{movie.title}</Text>
          <TouchableOpacity onPress={handleToggleWatchlist} style={styles.bookmarkBtn}>
            <Ionicons name={isFavorite ? "bookmark" : "bookmark-outline"} size={30} color="#e50914" />
          </TouchableOpacity>
        </View>

        <Text style={styles.metaText}>{movie.release_year} • {episodes.length} Tập • Nhật Bản</Text>
        <Text style={styles.description}>{movie.description || "Chưa có mô tả cho bộ anime này."}</Text>

        <View style={styles.divider} />

        <Text style={styles.label}>Danh sách tập:</Text>
        {episodes.length === 0 ? (
          <Text style={styles.emptyText}>Phim này đang được cập nhật tập mới!</Text>
        ) : (
          <View style={styles.episodesWrapper}>
            {episodes.map((ep, index) => {
              const isPlaying = playingEpisodeId === ep.id;
              const isLocked = index > 1 && currentUser?.role !== 'vip';

              return (
                <TouchableOpacity 
                  key={ep.id}
                  style={[
                    styles.episodeButton, 
                    isPlaying && styles.episodeButtonActive,
                    isLocked && { opacity: 0.6, borderColor: '#ffd700', borderWidth: 1 } 
                  ]} 
                  onPress={() => {
                    if (isLocked) {
                      if (Platform.OS === 'web') {
                        const confirmWeb = window.confirm("👑 Nội dung VIP! Vui lòng nâng cấp tài khoản để xem tập này. Chuyển đến trang Nâng cấp?");
                        if (confirmWeb) navigation.navigate('Upgrade');
                      } else {
                        Alert.alert(
                          "Nội dung VIP 👑", 
                          "Vui lòng nâng cấp tài khoản để xem tập này!",
                          [
                            { text: "Để sau", style: "cancel" },
                            { text: "Nâng cấp ngay", onPress: () => navigation.navigate('Upgrade') }
                          ]
                        );
                      }
                    } else {
                      handlePlayEpisode(ep);
                    }
                  }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Text style={[styles.episodeText, isPlaying && styles.episodeTextActive, isLocked && { color: '#ffd700' }]}>
                      {isPlaying ? '▶ ' : ''}{ep.title}
                    </Text>
                    
                    {isLocked && <Ionicons name="lock-closed" size={14} color="#ffd700" style={{ marginLeft: 8 }} />}
                  </View>
                </TouchableOpacity>
              )
            })}
          </View>
        )}

        <View style={styles.divider} />

        <Text style={styles.label}>Bạn chấm phim này mấy sao?</Text>
        <View style={styles.starRow}>
          {[1, 2, 3, 4, 5].map((star) => (
            <TouchableOpacity key={star} onPress={() => handlePostRating(star)}>
              <Text style={styles.starIcon}>{star <= userScore ? '★' : '☆'}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.divider} />

        <Text style={styles.label}>Bình luận ({comments.length})</Text>
        <View style={styles.commentInputRow}>
          <TextInput 
            style={styles.commentInput}
            placeholder="Viết bình luận của bạn..."
            placeholderTextColor="#888"
            value={newComment}
            onChangeText={setNewComment}
          />
          <TouchableOpacity style={styles.commentBtn} onPress={handlePostComment}>
            <Text style={styles.commentBtnText}>Gửi</Text>
          </TouchableOpacity>
        </View>

        {comments.length === 0 ? (
          <Text style={styles.emptyText}>Chưa có bình luận nào. Hãy là người đầu tiên!</Text>
        ) : (
          comments.map(c => (
            <View key={c.id} style={styles.commentItem}>
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarText}>{c.username.charAt(0).toUpperCase()}</Text>
              </View>
              <View style={styles.commentContent}>
                <Text style={styles.commentAuthor}>{c.username}</Text>
                <Text style={styles.commentText}>{c.content}</Text>
              </View>
            </View>
          ))
        )}
        
        <View style={{ height: 40 }} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f0f' },
  loader: { flex: 1, backgroundColor: '#0f0f0f', justifyContent: 'center' },
  videoContainer: { width: '100%', height: VIDEO_HEIGHT, backgroundColor: '#000' },
  videoPlayer: { flex: 1 },
  posterPlaceholder: { flex: 1, backgroundColor: '#202020', justifyContent: 'center', alignItems: 'center' },
  posterText: { color: '#aaa', fontSize: 16, fontWeight: 'bold' },
  infoContainer: { padding: 15 },
  ratingBadge: { backgroundColor: '#333', alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 4, marginBottom: 10 },
  ratingText: { color: '#ffb400', fontSize: 13, fontWeight: 'bold' },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 5 },
  title: { flex: 1, fontSize: 24, fontWeight: 'bold', color: '#fff', marginRight: 10 },
  bookmarkBtn: { padding: 5 },
  metaText: { fontSize: 14, color: '#aaa', marginBottom: 15 },
  description: { fontSize: 15, color: '#ccc', lineHeight: 22, marginBottom: 20 },
  divider: { height: 1, backgroundColor: '#222', marginVertical: 20 },
  label: { fontSize: 18, fontWeight: 'bold', color: '#fff', marginBottom: 15 },
  episodesWrapper: { flexDirection: 'row', flexWrap: 'wrap' },
  episodeButton: { backgroundColor: '#1a1a1a', paddingHorizontal: 15, paddingVertical: 12, borderRadius: 8, marginBottom: 10, marginRight: 10, borderWidth: 1, borderColor: '#333' },
  episodeButtonActive: { borderColor: '#e50914', backgroundColor: '#2b1012' },
  episodeText: { color: '#aaa', fontSize: 15, fontWeight: '500' },
  episodeTextActive: { color: '#e50914', fontWeight: 'bold' },
  starRow: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  starIcon: { fontSize: 35, color: '#ffb400' },
  commentInputRow: { flexDirection: 'row', marginBottom: 20 },
  commentInput: { flex: 1, backgroundColor: '#202020', color: '#fff', paddingHorizontal: 15, paddingVertical: 10, borderRadius: 20, fontSize: 14 },
  commentBtn: { marginLeft: 10, backgroundColor: '#e50914', justifyContent: 'center', paddingHorizontal: 15, borderRadius: 20 },
  commentBtnText: { color: '#fff', fontWeight: 'bold' },
  commentItem: { flexDirection: 'row', marginBottom: 15 },
  avatarPlaceholder: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#333', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  avatarText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  commentContent: { flex: 1, backgroundColor: '#1a1a1a', padding: 12, borderRadius: 10 },
  commentAuthor: { color: '#aaa', fontWeight: 'bold', fontSize: 13, marginBottom: 4 },
  commentText: { color: '#fff', fontSize: 14, lineHeight: 20 },
  emptyText: { color: '#aaa', fontStyle: 'italic' }
});