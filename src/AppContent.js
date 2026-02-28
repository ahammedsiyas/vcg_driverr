import React, { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MainNavigator from './navigation/MainNavigator';
import { checkAuth } from './store/slices/authSlice';
import { fetchDriverProfile } from './store/slices/driverSlice';
import { Alert } from 'react-native';

const AppContent = () => {
  const dispatch = useDispatch();

  const [isAuthChecking, setIsAuthChecking] = useState(true);
  const [driverChecked, setDriverChecked] = useState(false);

  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const { loading: driverLoading, profile } = useSelector((state) => state.driver);

  const prevStatus = useRef();

  // 🔥 AUTH CHECK
  useEffect(() => {
    const verifyAuth = async () => {
      console.log('==========================');
      console.log('[APP] Starting auth check...');

      const token = await AsyncStorage.getItem('token');
      const userStr = await AsyncStorage.getItem('user');

      console.log('[APP] Token exists:', !!token);
      console.log('[APP] User exists:', !!userStr);

      await dispatch(checkAuth());

      console.log('[APP] checkAuth finished');
      console.log('[APP] Redux isAuthenticated:', isAuthenticated);

      setIsAuthChecking(false);
      console.log('[APP] isAuthChecking set to false');
      console.log('==========================');
    };

    verifyAuth();
  }, [dispatch]);

  // 🔥 DRIVER PROFILE FETCH
  useEffect(() => {
    console.log('[APP] Auth state changed:', isAuthenticated);

    if (isAuthenticated && !isAuthChecking) {
      console.log('[APP] Fetching driver profile...');
      dispatch(fetchDriverProfile())
        .then((res) => {
          console.log('[APP] Driver profile fetch result:', res);
        })
        .catch((err) => {
          console.log('[APP] Driver profile fetch error:', err);
        })
        .finally(() => {
          console.log('[APP] Driver profile fetch complete');
          setDriverChecked(true);
        });
    }

    if (!isAuthenticated && !isAuthChecking) {
      console.log('[APP] User not authenticated');
      setDriverChecked(true);
    }
  }, [isAuthenticated, isAuthChecking, dispatch]);

  // 🔥 PROFILE STATUS WATCHER
  useEffect(() => {
    console.log('[APP] Profile changed:', profile);

    if (!profile) return;

    if (prevStatus.current && prevStatus.current !== profile.approvalStatus) {
      console.log('[APP] Approval status changed:', profile.approvalStatus);

      if (profile.approvalStatus === 'approved') {
        Alert.alert('Approved', 'Your profile has been approved by admin.');
      } else if (profile.approvalStatus === 'rejected') {
        Alert.alert('Rejected', 'Your profile was rejected by admin.');
      }
    }

    prevStatus.current = profile?.approvalStatus;
  }, [profile]);

  if (isAuthChecking) {
    console.log('[APP] Waiting for auth check...');
    return null;
  }

  console.log('[APP] Rendering MainNavigator');
  console.log('[APP] isAuthenticated:', isAuthenticated);
  console.log('[APP] profile:', profile);
  console.log('--------------------------------');

  return <MainNavigator />;
};

export default AppContent;