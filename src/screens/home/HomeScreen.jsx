import React, { useEffect, useState, useCallback } from "react";
import { useFocusEffect } from "@react-navigation/native";
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  DeviceEventEmitter,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useDispatch, useSelector } from "react-redux";
import { fetchLoads } from "../../store/slices/loadSlice";
import { logoutUser } from "../../store/slices/authSlice";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import api from "../../services/api";
import AppText from "../../components/AppText";

const HomeScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { loads, loading } = useSelector((state) => state.loads);
  const { user } = useSelector((state) => state.auth);

  const [isOnline, setIsOnline] = useState(true);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    dispatch(fetchLoads());
  }, [dispatch]);

  useEffect(() => {
    fetchCount();
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchCount();
      
    checkPendingPod()
    }, [])
  );

  useEffect(() => {
    const listener = DeviceEventEmitter.addListener(
      "refreshNotifications",
      fetchCount
    );
    return () => listener.remove();
  }, []);

  useEffect(() => {
    const listener = DeviceEventEmitter.addListener(
      "openNotification",
      (data) => {
        if (data?.type === "new_trip") {
          navigation.navigate("AssignedTrips");
        }
        if (data?.type === "settlement_ready") {
          navigation.navigate("SettlementScreen");
        }
      }
    );
    return () => listener.remove();
  }, []);

  const fetchCount = async () => {
    try {
      const res = await api.get("/notifications/unread-count");
      setUnread(res.data.count);
    } catch (err) {
      console.log("Unread count error:", err);
    }
  };

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => await dispatch(logoutUser()),
      },
    ]);
  };

  const activeStatuses = [
    "assigned",
    "accepted",
    "going_to_pickup",
    "arrived_at_pickup",
    "loading",
    "loaded",
    "in_transit",
    "arrived_at_drop",
    "delivered",
  ];

  const currentTrip = loads?.find((trip) =>
    activeStatuses.includes(trip.status)
  );

  const getStatusColor = (status) => {
    const colors = {
      assigned: "#2563EB",
      accepted: "#0EA5E9",
      going_to_pickup: "#7C3AED",
      in_transit: "#16A34A",
      delivered: "#15803D",
    };
    return colors[status] || "#64748B";
  };

  const checkPendingPod = async () => {
  try {
    const res = await api.get('/trips/driver/pending-pod');

    if (res.data.trip) {
      navigation.navigate('PODUpload', {
        tripId: res.data.trip._id
      });
    }

  } catch (err) {
    console.log("Pending POD check failed");
  }
};

  return (
    <View style={styles.container}>
      {/* 🔥 PREMIUM HEADER */}
      <LinearGradient
        colors={["#F97316", "#EA580C", "#C2410C"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerTop}>
          <View>
            <AppText weight="bold" style={styles.welcome}>
              Welcome, {user?.firstName || "Driver"}
            </AppText>
            <AppText style={styles.subtitle}>
              Stay online to receive trips
            </AppText>
          </View>

          <View style={styles.headerRight}>
            <TouchableOpacity
              onPress={() => navigation.navigate("Notifications")}
            >
              <View>
                <Feather name="bell" size={22} color="#fff" />
                {unread > 0 && (
                  <View style={styles.notificationBadge}>
                    <AppText weight="bold" style={styles.notificationText}>
                      {unread}
                    </AppText>
                  </View>
                )}
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.statusPill,
                { backgroundColor: isOnline ? "#16A34A" : "#CBD5E1" },
              ]}
              onPress={() => setIsOnline(!isOnline)}
            >
              <View
                style={[
                  styles.dot,
                  { backgroundColor: isOnline ? "#fff" : "#64748B" },
                ]}
              />
              <AppText
                weight="semiBold"
                style={{
                  color: isOnline ? "#fff" : "#334155",
                  fontSize: 12,
                }}
              >
                {isOnline ? "Online" : "Offline"}
              </AppText>
            </TouchableOpacity>
          </View>
        </View>

        {/* <View style={styles.headerButtons}>
          <TouchableOpacity
            style={styles.secondaryBtn}
            onPress={() => navigation.navigate("ProfileTab")}
          >
            <AppText weight="semiBold" style={styles.secondaryBtnText}>
              Profile
            </AppText>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryBtn}
            onPress={handleLogout}
          >
            <AppText weight="semiBold" style={styles.secondaryBtnText}>
              Logout
            </AppText>
          </TouchableOpacity>
        </View> */}
      </LinearGradient>

      {/* 🤍 WHITE BODY */}
      <View style={styles.body}>
        <AppText weight="semiBold" style={styles.sectionTitle}>
          Current Trip
        </AppText>

        {loading ? (
          <ActivityIndicator style={{ marginTop: 20 }} />
        ) : currentTrip ? (
          <TouchableOpacity
            style={styles.tripCard}
            onPress={() =>
              navigation.navigate("TripTracking", {
                tripId: currentTrip.tripId,
              })
            }
          >
            <View style={styles.tripHeader}>
              <AppText weight="semiBold" style={styles.tripLabel}>
                Trip {currentTrip.tripId.slice(-6)}
              </AppText>

              <View
                style={[
                  styles.badge,
                  { backgroundColor: getStatusColor(currentTrip.status) },
                ]}
              >
                <AppText weight="semiBold" style={styles.badgeText}>
                  {currentTrip.status?.replace(/_/g, " ")}
                </AppText>
              </View>
            </View>

            <AppText style={styles.route}>
              {currentTrip.pickup} → {currentTrip.drop}
            </AppText>

            <View style={styles.metaRow}>
              <AppText>Truck: {currentTrip.truckType}</AppText>
              <AppText>
                Weight: {currentTrip.weight || "N/A"} kg
              </AppText>
            </View>

            <TouchableOpacity style={styles.primaryBtn}>
              <AppText weight="semiBold" style={styles.primaryBtnText}>
                Start Trip / Update Status
              </AppText>
            </TouchableOpacity>
          </TouchableOpacity>
        ) : (
          <AppText style={styles.empty}>
            No assigned trip yet.
          </AppText>
        )}

        {/* QUICK ACTIONS */}
        <View style={styles.quickRow}>
          <TouchableOpacity
            style={styles.quickBtn}
            onPress={() => navigation.navigate("TripsTab")}
          >
            <MaterialCommunityIcons
              name="truck-fast-outline"
              size={26}
              color="#EA580C"
            />
            <AppText weight="semiBold" style={styles.quickText}>
              View Trips
            </AppText>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickBtn}
            onPress={() => navigation.navigate("AssignedTrips")}
          >
            <Feather name="clipboard" size={22} color="#EA580C" />
            <AppText weight="semiBold" style={styles.quickText}>
              Assigned
            </AppText>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickBtn}
            onPress={() => navigation.navigate("RateConfirmations")}
          >
            <Feather name="file-text" size={22} color="#EA580C" />
            <AppText weight="semiBold" style={styles.quickText}>
              Confirmations
            </AppText>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },

  header: {
    paddingTop: 55,
    paddingBottom: 40,
    
    paddingHorizontal: 20,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },

  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },

  welcome: {
    fontSize: 22,
    color: "#fff",
  },

  subtitle: {
    fontSize: 13,
    color: "rgba(255,255,255,0.9)",
    marginTop: 4,
  },

  headerButtons: {
    flexDirection: "row",
    marginTop: 16,
    gap: 10,
  },

  secondaryBtn: {
    backgroundColor: "rgba(255,255,255,0.15)",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },

  secondaryBtnText: {
    color: "#fff",
  },

  body: {
  flex: 1,
  backgroundColor: "#F8FAFC",
  marginTop: -18,
  borderTopLeftRadius: 30,
  borderTopRightRadius: 30,
  paddingTop: 24,
  paddingHorizontal: 20,
},

  sectionTitle: {
    fontSize: 17,
    marginBottom: 20,
    color: "#0F172A",
  },

  tripCard: {
  backgroundColor: "#FFFFFF",
  borderRadius: 20,
  padding: 20,
  shadowColor: "#000",
  shadowOffset: { width: 0, height: 10 },
  shadowOpacity: 0.08,
  shadowRadius: 20,
  elevation: 8,
  marginBottom: 24,
},

  tripHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },

  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },

  badgeText: {
    color: "#fff",
    fontSize: 11,
  },

  route: {
    marginVertical: 6,
  },

  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 10,
  },

  primaryBtn: {
  backgroundColor: "#F97316",
  paddingVertical: 16,
  borderRadius: 16,
  alignItems: "center",
  marginTop: 10,
},

  primaryBtnText: {
    color: "#fff",
    fontSize: 15,
  },

  empty: {
    color: "#64748B",
  },

  quickRow: {
  flexDirection: "row",
  justifyContent: "space-between",
  gap: 14,
  marginTop: 10,
},
quickBtn: {
  flex: 1,
  backgroundColor: "#FFFFFF",
  paddingVertical: 18,
  borderRadius: 18,
  alignItems: "center",
  shadowColor: "#000",
  shadowOffset: { width: 0, height: 6 },
  shadowOpacity: 0.06,
  shadowRadius: 15,
  elevation: 4,
},

  quickText: {
    marginTop: 8,
    fontSize: 13,
  },

  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },

  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },

  notificationBadge: {
    position: "absolute",
    top: -6,
    right: -8,
    backgroundColor: "#DC2626",
    borderRadius: 12,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },

  notificationText: {
    color: "#fff",
    fontSize: 10,
  },
});