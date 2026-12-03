import * as React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// Chú ý: Vì file này nằm trong thư mục navigation, ta phải dùng '../screens/' để lùi ra ngoài
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import HomeScreen from '../screens/HomeScreen';
import DetailScreen from '../screens/DetailScreen';
import ProfileScreen from '../screens/ProfileScreen';
import UpgradeScreen from '../screens/UpgradeScreen';


const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login">
        <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Register" component={RegisterScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Trang chủ Anime' }} />
        <Stack.Screen name="Detail" component={DetailScreen} options={{ title: 'Chi tiết Anime' }} />
        <Stack.Screen name="Profile" component={ProfileScreen} options={{ title: 'Hồ sơ của tôi', headerStyle: { backgroundColor: '#1a1a1a' }, headerTintColor: '#fff' }} />
        <Stack.Screen name="Upgrade" component={UpgradeScreen} options={{ title: 'Nâng cấp Tài khoản',headerStyle: { backgroundColor: '#1a1a1a' },headerTintColor: '#ffd700'}} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}