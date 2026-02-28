import React, { useState, useEffect ,useCallback} from "react";
import { useFocusEffect } from "@react-navigation/native";
import {
  View,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Modal,
  TextInput,
  ActivityIndicator,
  Alert,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import bookingService from "../../services/booking.service";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import Feather from "react-native-vector-icons/Feather";
import AppText from "../../components/AppText";

export default function AvailableBookingsScreen({ navigation }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [quotePrice, setQuotePrice] = useState("");
  const [quoteNotes, setQuoteNotes] = useState("");
  const [submittingQuote, setSubmittingQuote] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
  useCallback(() => {
    loadAvailableBookings();
  }, [])
);

  const loadAvailableBookings = async () => {
  try {
    setRefreshing(true);
    const available = await bookingService.getAvailableBookings();
    setBookings(Array.isArray(available) ? available : []);
  } catch (error) {
    Alert.alert("Error", "Failed to load available bookings");
  } finally {
    setLoading(false);
    setRefreshing(false);
  }
};

  const handleOpenQuoteModal = (booking) => {
    setSelectedBooking(booking);
    setQuotePrice("");
    setQuoteNotes("");
  };

  const handleSubmitQuote = async () => {
    if (!quotePrice || parseFloat(quotePrice) <= 0) {
      Alert.alert("Error", "Please enter a valid quote price");
      return;
    }

    setSubmittingQuote(true);
    try {
      await bookingService.submitQuote(selectedBooking._id, {
        price: parseFloat(quotePrice),
        notes: quoteNotes,
      });

      Alert.alert("Success", "Your quote was submitted successfully!");
      setSelectedBooking(null);
      loadAvailableBookings();
    } catch (error) {
      Alert.alert("Error", "Failed to submit quote");
    } finally {
      setSubmittingQuote(false);
    }
  };

  const renderBookingCard = ({ item: booking }) => (
    <View style={styles.bookingCard}>
      <View style={styles.cardTopRow}>
        <AppText style={styles.bookingId}>
          Booking #{booking._id.slice(-6)}
        </AppText>

        <View style={styles.pendingBadge}>
          <AppText style={styles.pendingText}>
            {booking.status}
          </AppText>
        </View>
      </View>

      <AppText style={styles.routeText}>
        📍 {booking.pickupLocation?.address}
      </AppText>

      <AppText style={styles.routeText}>
        ➜ {booking.deliveryLocation?.address}
      </AppText>

      <View style={styles.metaRow}>
        <View style={styles.metaItem}>
          <Feather name="truck" size={14} color="#F97316" />
          <AppText style={styles.metaText}>
            {booking.truckType}
          </AppText>
        </View>

        <View style={styles.metaItem}>
          <Feather name="box" size={14} color="#F97316" />
          <AppText style={styles.metaText}>
            {booking.loadDetails?.weight} kg
          </AppText>
        </View>
      </View>

      <TouchableOpacity
        style={styles.quoteButton}
        onPress={() => handleOpenQuoteModal(booking)}
      >
        <AppText style={styles.quoteButtonText}>
          Send Quote
        </AppText>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <StatusBar backgroundColor="#F97316" barStyle="light-content" />

      <LinearGradient
        colors={["#F97316", "#EA580C"]}
        style={styles.headerContainer}
      >
        <View style={styles.headerRow}>
          <View>
            <AppText style={styles.headerTitle}>
              Available Loads
            </AppText>
            <AppText style={styles.headerSubtitle}>
              Submit quotes to win bookings
            </AppText>
          </View>
          <Feather name="truck" size={26} color="#fff" />
        </View>
      </LinearGradient>

      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#F97316" />
        </View>
      ) : bookings.length === 0 ? (
        <View style={styles.emptyState}>
          <Feather name="package" size={48} color="#FDBA74" />
          <AppText style={styles.emptyStateText}>
            No bookings available right now
          </AppText>
        </View>
      ) : (
        <FlatList
          data={bookings}
          renderItem={renderBookingCard}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listContent}
          refreshing={refreshing}
          onRefresh={loadAvailableBookings}
        />
      )}

      {/* Modal */}
      <Modal
        visible={!!selectedBooking}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedBooking(null)}
      >
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
          >
            <View style={styles.modalContainer}>
              <View style={styles.modalHeader}>
                <AppText style={styles.modalTitle}>
                  Submit Quote
                </AppText>
                <TouchableOpacity onPress={() => setSelectedBooking(null)}>
                  <Feather name="x" size={22} color="#111" />
                </TouchableOpacity>
              </View>

              {selectedBooking && (
                <ScrollView
                  contentContainerStyle={styles.modalContent}
                  showsVerticalScrollIndicator={false}
                >
                  <AppText style={styles.formLabel}>
                    Quote Price *
                  </AppText>

                  <TextInput
                    style={styles.input}
                    keyboardType="numeric"
                    value={quotePrice}
                    onChangeText={setQuotePrice}
                  />

                  <AppText style={styles.formLabel}>
                    Notes (Optional)
                  </AppText>

                  <TextInput
                    style={[styles.input, { height: 90 }]}
                    multiline
                    value={quoteNotes}
                    onChangeText={setQuoteNotes}
                  />

                  <TouchableOpacity
                    style={styles.submitButton}
                    onPress={handleSubmitQuote}
                    disabled={submittingQuote}
                  >
                    {submittingQuote ? (
                      <ActivityIndicator color="#fff" />
                    ) : (
                      <AppText style={styles.submitButtonText}>
                        Submit Quote
                      </AppText>
                    )}
                  </TouchableOpacity>
                </ScrollView>
              )}
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F3F6FB",
  },

  headerContainer: {
    paddingHorizontal: 20,
    paddingVertical: 25,
  },

  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  headerTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#fff",
  },

  headerSubtitle: {
    fontSize: 14,
    color: "rgba(255,255,255,0.9)",
    marginTop: 6,
  },

  listContent: {
    padding: 16,
    paddingBottom: 40,
  },

  bookingCard: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
    elevation: 4,
  },

  cardTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },

  bookingId: {
    fontWeight: "700",
    fontSize: 14,
    color: "#1F2937",
  },

  pendingBadge: {
    backgroundColor: "#FFEDD5",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },

  pendingText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#F97316",
  },

  routeText: {
    fontSize: 13,
    color: "#4B5563",
    marginBottom: 4,
  },

  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },

  metaItem: {
    flexDirection: "row",
    alignItems: "center",
  },

  metaText: {
    fontSize: 12,
    color: "#374151",
    marginLeft: 6,
  },

  quoteButton: {
    marginTop: 14,
    backgroundColor: "#F97316",
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: "center",
  },

  quoteButtonText: {
    color: "#fff",
    fontWeight: "700",
  },

  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  emptyStateText: {
    fontSize: 15,
    color: "#9CA3AF",
    marginTop: 10,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },

  modalContainer: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: "90%",
  },

  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
  },

  modalContent: {
    padding: 20,
    paddingBottom: 40,
  },

  formLabel: {
    fontWeight: "600",
    marginBottom: 6,
    marginTop: 12,
  },

  input: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    padding: 12,
    fontSize: 14,
  },

  submitButton: {
    marginTop: 20,
    backgroundColor: "#F97316",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
  },

  submitButtonText: {
    color: "#fff",
    fontWeight: "700",
  },
});