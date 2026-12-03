// DÒNG QUAN TRỌNG NHẤT ĐỂ SỬA LỖI LÀ ĐÂY:
import { configureStore } from '@reduxjs/toolkit'; 
import ratingAdminReducer from './ratingAdminSlice';

// Import tất cả các quản lý state (reducers) của hệ thống
import adminReducer from './adminSlice';
import movieAdminReducer from './movieAdminSlice';
import userAdminReducer from './userAdminSlice';
import genreAdminReducer from './genreAdminSlice';
import commentAdminReducer from './commentAdminSlice';


export const store = configureStore({
  reducer: {
    admin: adminReducer,
    movieAdmin: movieAdminReducer,
    userAdmin: userAdminReducer,
    genreAdmin: genreAdminReducer,
    commentAdmin: commentAdminReducer,
    ratingAdmin: ratingAdminReducer, // <-- Khai báo thêm dòng này
  },
});