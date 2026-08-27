import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import HomeScreen from './screens/HomeScreen';
import DownloadScreen from './screens/DownloadScreen';
import SettingsScreen from './screens/SettingsScreen';

type RootStackParamList = {
  Home: undefined;
  Download: { artistName: string; songs: import('./types').SongInput[] };
  Settings: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <StatusBar style="light" backgroundColor="#0f172a" />
        <Stack.Navigator
          initialRouteName="Home"
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: '#0f172a' },
          }}
        >
          <Stack.Screen name="Home" component={HomeScreen as any} options={{ title: 'Music Downloader' }} />
          <Stack.Screen name="Download" component={DownloadScreen as any} options={{ title: 'Download' }} />
          <Stack.Screen name="Settings" component={SettingsScreen as any} options={{ title: 'Settings' }} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
