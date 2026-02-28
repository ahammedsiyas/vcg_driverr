import React from "react";
import { View, StyleSheet } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import HomeScreen from "../screens/home/HomeScreen";
import TripsScreen from "../screens/loads/TripsScreen";
import ProfileScreen from "../screens/profile/ProfileScreen";
import AvailableBookingsScreen from "../screens/loads/AvailableBookingsScreen";
import EarningsScreen from "../screens/earnings/EarningsScreen";

import AppText from "../components/AppText";
import { COLORS } from "../theme/color";

const Tab = createBottomTabNavigator();

const DriverTabs = () => {
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        animation: "shift",
        lazy: true,
        tabBarActiveTintColor: COLORS.PRIMARY,
        tabBarInactiveTintColor: "#94A3B8",

        tabBarStyle: {
          height: 60 + insets.bottom,
          paddingTop: 8,
          paddingBottom: insets.bottom + 6,
          borderTopWidth: 0,
          backgroundColor: "#FFFFFF",
          elevation: 10,
          shadowColor: "#000",
          shadowOpacity: 0.06,
          shadowRadius: 8,
        },

        tabBarIcon: ({ focused }) => {
          let iconName;
          let IconComponent = Feather;

          if (route.name === "HomeTab") {
            iconName = "home";
          } else if (route.name === "TripsTab") {
            iconName = "truck";
            IconComponent = MaterialCommunityIcons;
          } else if (route.name === "BookingsTab") {
            iconName = "package";
          } else if (route.name === "ProfileTab") {
            iconName = "user";
          } else if (route.name === "EarningsTab") {
            iconName = "dollar-sign";
          }

          return (
            <View
              style={{
                transform: [{ scale: focused ? 1.15 : 1 }],
                marginBottom: 4,
              }}
            >
              <IconComponent
                name={iconName}
                size={22}
                color={focused ? COLORS.PRIMARY : "#94A3B8"}
              />
            </View>
          );
        },

        tabBarLabel: ({ focused }) => (
          <AppText
            weight={focused ? "bold" : "semiBold"}
            style={{
              fontSize: 11,
              color: focused ? COLORS.PRIMARY : "#94A3B8",
            }}
          >
            {route.name === "HomeTab" && "Home"}
            {route.name === "TripsTab" && "Trips"}
            {route.name === "BookingsTab" && "Loads"}
            {route.name === "ProfileTab" && "Profile"}
            {route.name === "EarningsTab" && "Earnings"}
          </AppText>
        ),
      })}
    >
      <Tab.Screen name="HomeTab" component={HomeScreen} />
      <Tab.Screen name="TripsTab" component={TripsScreen} />
      <Tab.Screen name="BookingsTab" component={AvailableBookingsScreen} />
      <Tab.Screen name="ProfileTab" component={ProfileScreen} />
      <Tab.Screen name="EarningsTab" component={EarningsScreen} />
    </Tab.Navigator>
  );
};

export default DriverTabs;