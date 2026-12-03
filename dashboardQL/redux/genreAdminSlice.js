import { createSlice } from '@reduxjs/toolkit';

const genreAdminSlice = createSlice({
  name: 'genreAdmin',
  initialState: {
    listGenres: [],
  },
  reducers: {
    setGenres: (state, action) => {
      state.listGenres = action.payload;
    },
    removeGenre: (state, action) => {
      state.listGenres = state.listGenres.filter(genre => genre.id !== action.payload);
    }
  },
});

export const { setGenres, removeGenre } = genreAdminSlice.actions;
export default genreAdminSlice.reducer;