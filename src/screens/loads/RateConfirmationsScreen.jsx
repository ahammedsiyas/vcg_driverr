import React, { useState, useEffect } from "react";
import {
  View,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  RefreshControl,
  Linking,
  StatusBar,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import AppText from "../../components/AppText";

const API_BASE_URL = "http://54.174.219.57:5000/api";

export default function RateConfirmationsScreen({ navigation }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [accepting, setAccepting] = useState(null);

  useEffect(() => {
    fetchPendingConfirmations();
  }, []);

  const fetchPendingConfirmations = async () => {
    try {
      if (!loading) setRefreshing(true);
      const token = await AsyncStorage.getItem("token");

      const response = await axios.get(
        `${API_BASE_URL}/bookings/for-driver`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setBookings(response.data);
    } catch (error) {
      if (loading) {
        Alert.alert("Error", "Failed to load rate confirmations");
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleViewPDF = (pdfUrl) => {
    const fullUrl = `http://54.174.219.57:5000${pdfUrl}`;
    Linking.openURL(fullUrl).catch(() => {
      Alert.alert("Error", "Cannot open PDF");
    });
  };

  const handleAccept = async (bookingId) => {
    try {
      setAccepting(bookingId);
      const token = await AsyncStorage.getItem("token");

      await axios.post(
        `${API_BASE_URL}/bookings/${bookingId}/rate-confirmation/driver-accept`,
         {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      Alert.alert("Success", "Rate confirmation accepted!");
      fetchPendingConfirmations();
    } catch (error) {
      Alert.alert(
        "Error",
        error.response?.data?.message || "Failed to accept"
      );
    } finally {
      setAccepting(null);
    }
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      {/* HEADER ROW */}
      <View style={styles.cardHeader}>
        <AppText weight="bold" style={styles.bookingId}>
          Booking #{item._id.slice(-6)}
        </AppText>

        <View style={styles.statusBadge}>
          <AppText style={styles.statusText}>USER SIGNED</AppText>
        </View>
      </View>

      {/* ROUTE */}
      <View style={styles.routeContainer}>
        <AppText style={styles.label}>Pickup</AppText>
        <AppText numberOfLines={1} style={styles.location}>
          {item.pickupLocation?.address || "N/A"}
        </AppText>

        <AppText style={styles.label}>Delivery</AppText>
        <AppText numberOfLines={1} style={styles.location}>
          {item.deliveryLocation?.address || "N/A"}
        </AppText>
      </View>

      {/* RATE */}
      <View style={styles.rateContainer}>
        <Feather name="dollar-sign" size={18} color="#16A34A" />
        <AppText weight="bold" style={styles.amount}>
           {item.selectedQuote?.price || 0}
        </AppText>
      </View>

      {/* BUTTONS */}
      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={styles.viewButton}
          onPress={() => handleViewPDF(item.rateConfirmation.pdfUrl)}
        >
          <Feather name="file-text" size={16} color="#F97316" />
          <AppText style={styles.viewText}>View PDF</AppText>
        </TouchableOpacity>

        <TouchableOpacity
          disabled={accepting === item._id}
          onPress={() => handleAccept(item._id)}
        >
          <LinearGradient
            colors={
              accepting === item._id
                ? ["#FDBA74", "#FDBA74"]
                : ["#F97316", "#EA580C"]
            }
            style={styles.acceptButton}
          >
            {accepting === item._id ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <>
                <Feather name="check" size={16} color="#fff" />
                <AppText style={styles.acceptText}>Accept</AppText>
              </>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#F97316" />
        <AppText style={{ marginTop: 10 }}>Loading...</AppText>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      {/* SAFE AREA TOP */}
      <SafeAreaView edges={["top"]} style={{ backgroundColor: "#F97316" }} />

      <StatusBar
        barStyle="light-content"
        backgroundColor="#F97316"
      />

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

    <View style={{ flex: 1 }}>
      <AppText weight="bold" style={styles.headerTitle}>
        Rate Confirmations
      </AppText>
      <AppText style={styles.headerSub}>
        {bookings.length} Pending
      </AppText>
    </View>
  </View>
</LinearGradient>

      {/* CONTENT */}
      <SafeAreaView
        edges={["bottom"]}
        style={{ flex: 1, backgroundColor: "#F3F6FB" }}
      >
        {bookings.length > 0 ? (
          <FlatList
            data={bookings}
            keyExtractor={(item) => item._id}
            renderItem={renderItem}
            contentContainerStyle={{ padding: 16 }}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={fetchPendingConfirmations}
              />
            }
          />
        ) : (
          <View style={styles.emptyContainer}>
            <Feather name="inbox" size={40} color="#CBD5E1" />
            <AppText style={styles.emptyText}>
              No pending confirmations
            </AppText>
          </View>
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  headerRow: {
  flexDirection: "row",
  alignItems: "center",
},

backButton: {
  marginRight: 12,
  padding: 6,
},
  header: {
    padding: 18,
  },
  headerTitle: {
    fontSize: 18,
    color: "#fff",
  },
  headerSub: {
    color: "#FFEAD5",
    marginTop: 4,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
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
  bookingId: {
    fontSize: 14,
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
  label: {
    fontSize: 12,
    color: "#94A3B8",
    marginTop: 4,
  },
  location: {
    fontSize: 14,
  },
  rateContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    marginBottom: 15,
  },
  amount: {
    fontSize: 18,
    color: "#16A34A",
    marginLeft: 4,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  viewButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  viewText: {
    color: "#F97316",
  },
  acceptButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
    gap: 6,
  },
  acceptText: {
    color: "#fff",
    fontWeight: "bold",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    marginTop: 10,
    color: "#94A3B8",
  },
});