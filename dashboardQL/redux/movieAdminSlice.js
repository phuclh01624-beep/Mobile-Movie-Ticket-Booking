import { createSlice } from '@reduxjs/toolkit';

const movieAdminSlice = createSlice({
  name: 'movieAdmin',
  initialState: {
    listMovies: [],
    loading: false,
  },
  reducers: {
    setMovies: (state, action) => {
      state.listMovies = action.payload;
    },
    removeMovie: (state, action) => {
      // Xóa phim khỏi Redux ngay lập tức để UI mượt mà, không cần load lại API
      state.listMovies = state.listMovies.filter(movie => movie.id !== action.payload);
    }
  },
});

export const { setMovies, removeMovie } = movieAdminSlice.actions;
export default movieAdminSlice.reducer;