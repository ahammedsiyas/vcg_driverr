import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSelector } from 'react-redux';

import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';
import ResetPasswordScreen from '../screens/auth/ResetPasswordScreen';
import DriverOnboardingScreen from '../screens/onboarding/DriverOnboardingScreen';
import PendingApprovalScreen from '../screens/onboarding/PendingApprovalScreen';

import ProfileScreen from '../screens/profile/ProfileScreen';
import EditProfileScreen from '../screens/profile/EditProfileScreen';
import EditLicenseScreen from '../screens/profile/EditLicenseScreen';
import ChangePasswordScreen from '../screens/profile/ChangePasswordScreen';
import EditBankDetailsScreen from '../screens/profile/EditBankDetailsScreen';

import AssignedTripsScreen from '../screens/loads/AssignedTripsScreen';
import TripTrackingScreen from '../screens/loads/TripTrackingScreen';
import AvailableBookingsScreen from '../screens/loads/AvailableBookingsScreen';
import RateConfirmationsScreen from '../screens/loads/RateConfirmationsScreen';
import PODUploadScreen from '../screens/loads/PODUploadScreen';

import DriverRatingsScreen from '../screens/ratings/DriverRatingScreen';
import NotificationScreen from '../screens/NotificationScreen';

import DriverTabs from './DriverTabs';

const Stack = createNativeStackNavigator();

const MainNavigator = () => {
  const { isAuthenticated } = useSelector((state) => state.auth);
  const { profile, loading } = useSelector((state) => state.driver);

  // 🛑 WAIT until profile loads
  if (isAuthenticated && loading) {
    return null;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>

        {!isAuthenticated ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
            <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
            <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
          </>
        ) : (
          <>
            {/* ROOT DECISION */}

            {/* ROOT DECISION */}

            {profile?.approvalStatus === "incomplete" && (
              <Stack.Screen
                name="DriverOnboarding"
                component={DriverOnboardingScreen}
              />
            )}

            {profile?.approvalStatus === "pending" && (
              <Stack.Screen
                name="PendingApproval"
                component={PendingApprovalScreen}
              />
            )}

            {profile?.approvalStatus === "approved" && (
              <Stack.Screen
                name="DriverTabs"
                component={DriverTabs}
              />
            )}

            {/* Other screens */}
            <Stack.Screen name="Notifications" component={NotificationScreen} />
            <Stack.Screen name="AssignedTrips" component={AssignedTripsScreen} />
            <Stack.Screen name="TripTracking" component={TripTrackingScreen} />
            <Stack.Screen name="AvailableBookings" component={AvailableBookingsScreen} />
            <Stack.Screen name="RateConfirmations" component={RateConfirmationsScreen} />
            <Stack.Screen name="DriverRatings" component={DriverRatingsScreen} />
            <Stack.Screen name="Profile" component={ProfileScreen} />
            <Stack.Screen name="EditProfile" component={EditProfileScreen} />
            <Stack.Screen name="EditLicense" component={EditLicenseScreen} />
            <Stack.Screen name="EditBankDetails" component={EditBankDetailsScreen} />
            <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />
            <Stack.Screen name="PODUpload" component={PODUploadScreen} />

          </>
        )}

      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default MainNavigator;