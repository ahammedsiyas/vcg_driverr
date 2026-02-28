import React, { useState, useEffect } from 'react';
import { StatusBar, LogBox } from 'react-native';
import { Provider } from 'react-redux';
import { store } from './src/store';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import AppContent from './src/AppContent';
import LaunchSplashScreen from './src/components/LaunchSplashScreen';
import Toast from 'react-native-toast-message';
import { useFonts, Inter_400Regular, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';
// Hide all development warnings and logs
LogBox.ignoreAllLogs(true);
import { DeviceEventEmitter } from 'react-native';
const App = () => {
  const [splashVisible, setSplashVisible] = useState(true);

  useEffect(() => {
    // Disable Expo development overlay
    if (__DEV__) {
      console.disableYellowBox = true;
    }
  }, []);

  const handleSplashComplete = () => {
    setSplashVisible(false);
  };

useEffect(() => {

  const receivedSubscription =
    Notifications.addNotificationReceivedListener(() => {
      DeviceEventEmitter.emit("refreshNotifications");
    });

  const responseSubscription =
    Notifications.addNotificationResponseReceivedListener(response => {

      const data = response.notification.request.content.data;

      console.log("Notification tapped:", data);

      DeviceEventEmitter.emit("openNotification", data);

    });

  return () => {
    receivedSubscription.remove();
    responseSubscription.remove();
  };

}, []);

 const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  if (!fontsLoaded) {
    return null; // Wait until font loads
  }

  return (
    <Provider store={store}>
      <StatusBar barStyle="light-content" />

      {splashVisible ? (
        <LaunchSplashScreen onSplashComplete={handleSplashComplete} />
      ) : (
        <AppContent />
      )}
      <Toast/>
    </Provider>
    
  );
};

export default App;


