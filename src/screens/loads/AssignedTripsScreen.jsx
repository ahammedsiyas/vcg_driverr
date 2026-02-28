import React, { useState, useEffect } from "react";
import {
  View,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Alert,
  StatusBar,
} from "react-native";
import { useSelector } from "react-redux";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import AppText from "../../components/AppText";
import api from "../../services/api";

const AssignedTripsScreen = ({ navigation }) => {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { token } = useSelector((state) => state.auth);

  useEffect(() => {
    fetchAssignedTrips();
  }, []);

  const fetchAssignedTrips = async () => {
    try {
      const response = await api.get("/trips/driver/assigned", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTrips(response.data);
    } catch (error) {
      Alert.alert("Error", "Failed to fetch assigned trips");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchAssignedTrips();
  };

  const handleAccept = (tripId) => {
    navigation.navigate("TripTracking", { tripId });
  };

  const handleReject = () => {
    Alert.alert("Trip Rejected");
  };

  const renderTrip = ({ item }) => (
    <View style={styles.card}>
      {/* HEADER */}
      <View style={styles.cardHeader}>
        <AppText weight="bold" style={styles.tripId}>
          Trip #{item.tripId.slice(-6)}
        </AppText>

        <View style={styles.statusBadge}>
          <AppText style={styles.statusText}>
            {item.status?.toUpperCase()}
          </AppText>
        </View>
      </View>

      {/* ROUTE */}
      <View style={styles.routeContainer}>
        <View style={styles.locationRow}>
          <Feather name="map-pin" size={18} color="#F97316" />
          <View style={{ marginLeft: 8 }}>
            <AppText style={styles.locationLabel}>Pickup</AppText>
            <AppText style={styles.locationText}>{item.pickup}</AppText>
          </View>
        </View>

        <View style={styles.locationRow}>
          <Feather name="navigation" size={18} color="#F97316" />
          <View style={{ marginLeft: 8 }}>
            <AppText style={styles.locationLabel}>Drop</AppText>
            <AppText style={styles.locationText}>{item.drop}</AppText>
          </View>
        </View>
      </View>

      {/* DETAILS */}
      <View style={styles.detailsContainer}>
        <View style={styles.detailRow}>
          <AppText style={styles.detailLabel}>Truck</AppText>
          <AppText weight="bold">{item.truckType}</AppText>
        </View>

        <View style={styles.detailRow}>
          <AppText style={styles.detailLabel}>Weight</AppText>
          <AppText weight="bold">{item.weight} kg</AppText>
        </View>

        <View style={styles.detailRow}>
          <AppText style={styles.detailLabel}>Pickup Date</AppText>
          <AppText weight="bold">
            {new Date(item.pickupDate).toLocaleDateString()}
          </AppText>
        </View>

        <View style={styles.detailRow}>
          <AppText style={styles.detailLabel}>Customer</AppText>
          <AppText weight="bold">{item.customerName}</AppText>
        </View>
      </View>

      {/* ACTIONS */}
      <View style={styles.actionButtons}>
        <TouchableOpacity style={styles.rejectButton} onPress={handleReject}>
          <AppText style={styles.rejectText}>Reject</AppText>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => handleAccept(item.tripId)}>
          <LinearGradient
            colors={["#F97316", "#EA580C"]}
            style={styles.acceptButton}
          >
            <Feather name="check" size={16} color="#fff" />
            <AppText style={styles.acceptText}>Accept</AppText>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#F97316" />
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      {/* SAFE AREA TOP */}
      <SafeAreaView edges={["top"]} style={{ backgroundColor: "#F97316" }} />

      <StatusBar barStyle="light-content" backgroundColor="#F97316" />

      {/* HEADER */}
      <LinearGradient
        colors={["#F97316", "#EA580C"]}
        style={styles.header}
      >
        <View style={styles.headerRow}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Feather name="arrow-left" size={22} color="#fff" />
          </TouchableOpacity>

          <View>
            <AppText weight="bold" style={styles.headerTitle}>
              Assigned Trips
            </AppText>
            <AppText style={styles.headerSub}>
              {trips.length} Active Trips
            </AppText>
          </View>
        </View>
      </LinearGradient>

      {/* CONTENT */}
      <SafeAreaView
        edges={["bottom"]}
        style={{ flex: 1, backgroundColor: "#F3F6FB" }}
      >
        <FlatList
          data={trips}
          renderItem={renderTrip}
          keyExtractor={(item) => item.tripId}
          contentContainerStyle={{ padding: 16 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Feather name="truck" size={50} color="#CBD5E1" />
              <AppText style={styles.emptyText}>
                No Assigned Trips
              </AppText>
              <AppText style={styles.emptySub}>
                Trips assigned by admin will appear here
              </AppText>
            </View>
          }
        />
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    padding: 18,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  backButton: {
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 18,
    color: "#fff",
  },
  headerSub: {
    color: "#FFEAD5",
    marginTop: 4,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  tripId: {
    fontSize: 15,
  },
  statusBadge: {
    backgroundColor: "#FFF7ED",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 11,
    color: "#F97316",
  },
  routeContainer: {
    marginBottom: 12,
  },
  locationRow: {
    flexDirection: "row",
    marginBottom: 12,
  },
  locationLabel: {
    fontSize: 12,
    color: "#94A3B8",
  },
  locationText: {
    fontSize: 14,
  },
  detailsContainer: {
    marginBottom: 14,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  detailLabel: {
    color: "#64748B",
  },
  actionButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  rejectButton: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 12,
  },
  rejectText: {
    color: "#DC2626",
    fontWeight: "bold",
  },
  acceptButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 6,
  },
  acceptText: {
    color: "#fff",
    fontWeight: "bold",
  },
  emptyContainer: {
    alignItems: "center",
    marginTop: 80,
  },
  emptyText: {
    marginTop: 10,
    fontSize: 16,
  },
  emptySub: {
    color: "#94A3B8",
    marginTop: 4,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});

export default AssignedTripsScreen;