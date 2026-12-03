import { createSlice } from '@reduxjs/toolkit';

const adminSlice = createSlice({
  name: 'admin',
  initialState: {
    adminInfo: null,
    token: null,
    isAuthenticated: false,
    revenueData: null, // THÊM: State lưu trữ dữ liệu doanh thu
  },
  reducers: {
    setAdminCredentials: (state, action) => {
      state.adminInfo = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;
    },
    
    // THÊM: Action để cập nhật dữ liệu doanh thu từ API
    setRevenueData: (state, action) => {
      state.revenueData = action.payload;
    },

    logoutAdmin: (state) => {
      state.adminInfo = null;
      state.token = null;
      state.isAuthenticated = false;
      state.revenueData = null; // THÊM: Xóa sạch dữ liệu doanh thu khi thoát
    },
  },
});

// QUAN TRỌNG: Nhớ export setRevenueData ra để các Component khác gọi được
export const { setAdminCredentials, logoutAdmin, setRevenueData } = adminSlice.actions;
export default adminSlice.reducer;