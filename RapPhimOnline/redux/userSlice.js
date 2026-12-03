// redux/userSlice.js
import { createSlice } from '@reduxjs/toolkit';

const userSlice = createSlice({
  name: 'user',
  initialState: {
    currentUser: null, 
  },
  reducers: {
    loginSuccess: (state, action) => {
      state.currentUser = action.payload;
    },
    // Action mới: Nâng cấp VIP thành công
    upgradeVIP: (state) => {
      if (state.currentUser) {
        state.currentUser.role = 'vip'; // Hoặc dùng biến is_vip: true
      }
    },
    logout: (state) => {
      state.currentUser = null;
    }
  }
});

export const { loginSuccess, upgradeVIP, logout } = userSlice.actions;
export default userSlice.reducer;