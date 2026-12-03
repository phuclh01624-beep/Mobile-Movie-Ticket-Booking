import React from 'react';
import { ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import AppNavigator from './navigation/AppNavigator';

// Thêm 2 dòng import Redux này
import { Provider } from 'react-redux';
import { store } from './redux/store';

export default function App() {
  return (
    // Bọc Provider ra ngoài cùng
    <Provider store={store}>
      <StatusBar style="light" />
      <AppNavigator />
    </Provider>
  );
} 