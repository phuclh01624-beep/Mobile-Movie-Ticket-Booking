import React from 'react';
import { Provider } from 'react-redux';
import { store } from './redux/store';

// Import AppNavigator từ thư mục Navigation
import AppNavigator from './Navigation/AppNavigator';

export default function App() {
  return (
    <Provider store={store}>
      <AppNavigator />
    </Provider>
  );
}