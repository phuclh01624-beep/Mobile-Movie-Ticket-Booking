import { createSlice } from '@reduxjs/toolkit';

const ratingAdminSlice = createSlice({
  name: 'ratingAdmin',
  initialState: {
    listRatings: [],
  },
  reducers: {
    setRatings: (state, action) => {
      state.listRatings = action.payload;
    },
    removeRating: (state, action) => {
      state.listRatings = state.listRatings.filter(rating => rating.id !== action.payload);
    }
  },
});

export const { setRatings, removeRating } = ratingAdminSlice.actions;
export default ratingAdminSlice.reducer;