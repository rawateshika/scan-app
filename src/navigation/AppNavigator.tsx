import React, {useState, useEffect} from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {Ionicons} from '@expo/vector-icons';
import {LoginScreen} from '../screens/LoginScreen';
import {DashboardScreen} from '../screens/DashboardScreen';
import {HistoryScreen} from '../screens/HistoryScreen';
import {ProfileScreen} from '../screens/ProfileScreen';
import {ScanScreen} from '../screens/ScanScreen';
import {ManualEntryScreen} from '../screens/ManualEntryScreen';
import {AuthService} from '../services/auth';
import {SidebarProvider, useSidebar} from '../contexts/SidebarContext';
import {Sidebar} from '../components/Sidebar';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const MainTabs = ({navigation}: any) => {
  const [refreshKey, setRefreshKey] = useState(0);

  const handleScanPress = () => {
    navigation.navigate('Scan');
  };

  const handleEntrySaved = () => {
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#1a73e8',
        tabBarInactiveTintColor: '#80868b',
        headerShown: false,
        tabBarStyle: {
          paddingBottom: 10,
          paddingTop: 10,
          height: 70,
          borderTopWidth: 1,
          borderTopColor: '#e8eaed',
          backgroundColor: '#ffffff',
          ...{
            shadowColor: '#000',
            shadowOffset: {width: 0, height: -2},
            shadowOpacity: 0.05,
            shadowRadius: 8,
            elevation: 8,
          },
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          letterSpacing: 0.3,
        },
      }}>
      <Tab.Screen
        name="Entry"
        options={{
          tabBarLabel: 'Entry',
          tabBarIcon: ({color, size}) => (
            <Ionicons name="shield-checkmark" size={24} color={color} />
          ),
        }}>
        {(props) => (
          <DashboardScreen
            {...props}
            navigation={navigation}
            onScanPress={handleScanPress}
            key={refreshKey}
          />
        )}
      </Tab.Screen>
      <Tab.Screen
        name="History"
        options={{
          tabBarLabel: 'History',
          tabBarIcon: ({color, size}) => (
            <Ionicons name="time-outline" size={24} color={color} />
          ),
        }}>
        {(props) => <HistoryScreen {...props} key={refreshKey} />}
      </Tab.Screen>
      <Tab.Screen
        name="Profile"
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({color, size}) => (
            <Ionicons name="person-outline" size={24} color={color} />
          ),
        }}>
        {(props) => <ProfileScreen {...props} navigation={navigation} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
};

const MainStack = ({onLogout}: {onLogout: () => void}) => {
  const [refreshKey, setRefreshKey] = useState(0);
  const {isOpen, closeSidebar} = useSidebar();

  const handleEntrySaved = () => {
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <>
      <Stack.Navigator screenOptions={{headerShown: false}}>
        <Stack.Screen name="MainTabs" component={MainTabs} />
        <Stack.Screen name="Scan">
          {(props) => <ScanScreen {...props} onEntrySaved={handleEntrySaved} />}
        </Stack.Screen>
        <Stack.Screen name="ManualEntry">
          {(props) => <ManualEntryScreen {...props} onEntrySaved={handleEntrySaved} />}
        </Stack.Screen>
      </Stack.Navigator>
      <Sidebar visible={isOpen} onClose={closeSidebar} onLogout={onLogout} />
    </>
  );
};

const AppNavigatorContent = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const authenticated = await AuthService.isAuthenticated();
    setIsAuthenticated(authenticated);
    setLoading(false);
  };

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
  };

  if (loading) {
    return null; // Or a loading screen
  }

  return (
    <NavigationContainer>
      {isAuthenticated ? (
        <MainStack onLogout={handleLogout} />
      ) : (
        <Stack.Navigator screenOptions={{headerShown: false}}>
          <Stack.Screen name="Login">
            {(props) => <LoginScreen {...props} onLoginSuccess={handleLoginSuccess} />}
          </Stack.Screen>
        </Stack.Navigator>
      )}
    </NavigationContainer>
  );
};

export const AppNavigator = () => {
  return (
    <SidebarProvider>
      <AppNavigatorContent />
    </SidebarProvider>
  );
};
