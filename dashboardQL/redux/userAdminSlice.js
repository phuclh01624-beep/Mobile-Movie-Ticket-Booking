import { createSlice } from '@reduxjs/toolkit';

const userAdminSlice = createSlice({
  name: 'userAdmin',
  initialState: {
    listUsers: [],
  },
  reducers: {
    setUsers: (state, action) => {
      state.listUsers = action.payload;
    },
    removeUser: (state, action) => {
      state.listUsers = state.listUsers.filter(user => user.id !== action.payload);
    }
  },
});

export const { setUsers, removeUser } = userAdminSlice.actions;
export default userAdminSlice.reducer;