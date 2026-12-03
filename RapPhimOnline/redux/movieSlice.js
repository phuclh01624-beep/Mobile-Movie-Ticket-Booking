import { createSlice } from '@reduxjs/toolkit';

const movieSlice = createSlice({
  name: 'movies',
  initialState: {
    listMovies: [],   // Danh sách phim ở trang chủ
    watchlist: [],    // Danh sách phim trong Thư viện yêu thích
    histories: [],    // Danh sách phim trong Lịch sử đã xem
    isLoading: false,
  },
  reducers: {
    // 1. Quản lý danh sách phim trang chủ
    setMovies: (state, action) => {
      state.listMovies = action.payload;
    },
    
    // 2. Quản lý Thư viện yêu thích
    setWatchlist: (state, action) => {
      state.watchlist = action.payload;
    },
    addToWatchlist: (state, action) => {
      // Thêm một phim mới vào đầu danh sách thư viện trên Redux
      state.watchlist.unshift(action.payload);
    },
    removeFromWatchlist: (state, action) => {
      // Xóa phim khỏi thư viện trên Redux dựa vào watchlist_id hoặc movie_id
      state.watchlist = state.watchlist.filter(item => item.watchlist_id !== action.payload);
    },

    // 3. Quản lý Lịch sử xem
    setHistories: (state, action) => {
      state.histories = action.payload;
    },
    updateHistoryProgress: (state, action) => {
      // action.payload sẽ chứa { movie_id, progress }
      const { movie_id, progress } = action.payload;
      const existingMovie = state.histories.find(item => item.movie_id === movie_id);
      if (existingMovie) {
        existingMovie.progress = progress; // Cập nhật tiến trình xem mới nhất
      }
    },

    setLoading: (state, action) => {
      state.isLoading = action.payload;
    }
  }
});

// Xuất khẩu tất cả các hành động (Actions) ra ngoài để các màn hình gọi
export const { 
  setMovies, 
  setWatchlist, 
  addToWatchlist, 
  removeFromWatchlist, 
  setHistories, 
  updateHistoryProgress,
  setLoading 
} = movieSlice.actions;

export default movieSlice.reducer;