import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

// Import các màn hình
import LoginScreen from '../screens/LoginScreen';
import DashboardScreen from '../screens/DashboardScreen';
import MovieManagementScreen from '../screens/MovieManagementScreen';
import MovieFormScreen from '../screens/MovieFormScreen';
import EpisodeManagementScreen from '../screens/EpisodeManagementScreen'; 
import UserManagementScreen from '../screens/UserManagementScreen';
import GenreManagementScreen from '../screens/GenreManagementScreen';
import CommentManagementScreen from '../screens/CommentManagementScreen';
import RevenueScreen from '../screens/RevenueScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Component Menu Tabs dưới đáy
function AdminTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ color, size }) => {
          let iconName;
          if (route.name === 'Tổng quan') iconName = 'pie-chart';
          else if (route.name === 'Phim') iconName = 'film';
          else if (route.name === 'Người dùng') iconName = 'people';
          else if (route.name === 'Thể loại') iconName = 'pricetags'; // <-- Icon cho Thể loại
          else if (route.name === 'Bình luận') iconName = 'chatbubbles';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#2563eb',
        tabBarInactiveTintColor: 'gray',
        tabBarStyle: { paddingBottom: 5, height: 60 }
      })}
    >
      <Tab.Screen name="Tổng quan" component={DashboardScreen} />
      <Tab.Screen name="Phim" component={MovieManagementScreen} />
      <Tab.Screen name="Người dùng" component={UserManagementScreen} />
      <Tab.Screen name="Thể loại" component={GenreManagementScreen} />
      <Tab.Screen name="Bình luận" component={CommentManagementScreen} />
    </Tab.Navigator>
  );
}

// Trục điều hướng chính
export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Dashboard" component={AdminTabs} />
        
        {/* Màn hình Form Thêm/Sửa Phim */}
        <Stack.Screen 
          name="MovieForm" 
          component={MovieFormScreen} 
          options={{ headerShown: true, title: 'Cập nhật Phim' }} 
        />
        
        {/* Màn hình Quản lý Tập phim */}
        <Stack.Screen 
          name="EpisodeManagement" 
          component={EpisodeManagementScreen} 
          options={{ headerShown: false }} 
        />

        <Stack.Screen 
          name="Revenue" 
          component={RevenueScreen} 
          options={{ headerShown: false }} // Ẩn header mặc định để dùng header tự chế của bạn
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}