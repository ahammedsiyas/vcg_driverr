import React, { useEffect } from "react";
import {
  View,
  SectionList,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { fetchLoads } from "../../store/slices/loadSlice";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import AppText from "../../components/AppText";

const TripsScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { loads, loading } = useSelector((state) => state.loads);

  useEffect(() => {
    dispatch(fetchLoads());
  }, [dispatch]);

  const activeTrips = loads.filter(
    (t) => !["pod_approved", "delivered", "completed"].includes(t.status)
  );
  const past = loads.filter((t) =>
    ["delivered", "completed"].includes(t.status)
  );

  const sections = [
    { title: "Current Trips", data: activeTrips },
    { title: "Past Trips", data: past },
  ];

  const renderStatus = (status) => {
    const colors = {
      assigned: "#F97316",
      accepted: "#EA580C",
      going_to_pickup: "#FB923C",
      arrived_at_pickup: "#F59E0B",
      loading: "#F97316",
      loaded: "#16A34A",
      in_transit: "#15803D",
      arrived_at_drop: "#9333EA",
      delivered: "#16A34A",
      completed: "#15803D",
      rejected: "#DC2626",
    };

    const label = status?.replace(/_/g, " ") || "unknown";

    return (
      <View
        style={[
          styles.badge,
          { backgroundColor: colors[status] || "#78909C" },
        ]}
      >
        <AppText style={styles.badgeText}>{label}</AppText>
      </View>
    );
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() =>
        navigation.navigate("TripTracking", { tripId: item.tripId })
      }
    >
      <View style={styles.cardHeader}>
        <View style={{flex:1,paddingRight:8}}>
          <AppText style={styles.cardTitle}>
            {item.tripId ? `Trip #${item.tripId.slice(-6)}` : "Trip"}
          </AppText>

          <AppText style={styles.route}>
            {item.pickup || "Pickup TBD"} → {item.drop || "Drop TBD"}
          </AppText>
        </View>

        {renderStatus(item.status)}
      </View>

      <View style={styles.metaRow}>
        <View style={styles.metaItem}>
          <Feather name="truck" size={14} color="#64748B" />
          <AppText style={styles.metaText}>
            {item.truckType || "N/A"}
          </AppText>
        </View>

        <View style={styles.metaItem}>
          <Feather name="package" size={14} color="#64748B" />
          <AppText style={styles.metaText}>
            {item.weight ? `${item.weight} kg` : "N/A"}
          </AppText>
        </View>

        <Feather name="chevron-right" size={18} color="#94A3B8" />
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <StatusBar backgroundColor="#F97316" barStyle="light-content" />

      {/* Header Gradient */}
      <LinearGradient
        colors={["#F97316", "#EA580C"]}
        style={styles.headerContainer}
      >
        <AppText style={styles.headerTitle}>My Trips</AppText>
        <AppText style={styles.headerSubtitle}>
          Active and completed deliveries
        </AppText>
      </LinearGradient>

      {/* Content */}
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.tripId || item._id}
        renderItem={renderItem}
        renderSectionHeader={({ section }) => (
          <View style={styles.sectionHeader}>
            <AppText style={styles.sectionTitle}>
              {section.title}
            </AppText>

            <View style={styles.sectionBadge}>
              <AppText style={styles.sectionCount}>
                {section.data.length}
              </AppText>
            </View>
          </View>
        )}
        ListEmptyComponent={!loading && (
          <View style={styles.emptyContainer}>
            <Feather name="truck" size={40} color="#94A3B8" />
            <AppText style={styles.empty}>
              No trips available
            </AppText>
          </View>
        )}
        contentContainerStyle={styles.listContent}
        refreshing={loading}
        onRefresh={() => dispatch(fetchLoads())}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F3F6FB",
  },

  headerContainer: {
    paddingHorizontal: 20,
    paddingVertical: 25,
  },

  headerTitle: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "700",
  },

  headerSubtitle: {
    color: "rgba(255,255,255,0.9)",
    marginTop: 6,
    fontSize: 14,
  },

  listContent: {
    padding: 16,
    paddingBottom: 32,
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 20,
    marginBottom: 10,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#C2410C",
  },

  sectionBadge: {
    backgroundColor: "#FFEDD5",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },

  sectionCount: {
    fontSize: 12,
    fontWeight: "700",
    color: "#F97316",
  },

  card: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
    elevation: 4,
  },

  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems:"flex-start"
  },

  cardTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#1F2937",
  },

  route: {
    fontSize: 13,
    color: "#6B7280",
    marginTop: 4,
  },

  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
  },

  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  metaText: {
    fontSize: 12,
    color: "#4B5563",
  },

  badge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    alignSelf: "flex-start",
    maxWidth:120
  },

  badgeText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 11,
    textTransform: "capitalize",
  },

  emptyContainer: {
    marginTop: 40,
    alignItems: "center",
  },

  empty: {
    marginTop: 16,
    color: "#9CA3AF",
    fontSize: 14,
  },
});

export default TripsScreen;