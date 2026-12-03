import { createSlice } from '@reduxjs/toolkit';

const commentAdminSlice = createSlice({
  name: 'commentAdmin',
  initialState: {
    listComments: [],
  },
  reducers: {
    setComments: (state, action) => {
      state.listComments = action.payload;
    },
    removeComment: (state, action) => {
      state.listComments = state.listComments.filter(comment => comment.id !== action.payload);
    }
  },
});

export const { setComments, removeComment } = commentAdminSlice.actions;
export default commentAdminSlice.reducer;