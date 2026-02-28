import React, { useEffect, useState } from "react";
import {
  View,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  RefreshControl,
  StatusBar,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import AppText from "../../components/AppText";
import api from "../../services/api";

const EarningsScreen = ({ navigation }) => {
  const [summary, setSummary] = useState(null);
  const [settlements, setSettlements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchEarnings();
  }, []);

  const fetchEarnings = async () => {
    try {
      const summaryRes = await api.get("/settlements/driver/summary");
      const settlementsRes = await api.get("/settlements/driver/me");

      setSummary(summaryRes.data);
      setSettlements(settlementsRes.data);
    } catch (err) {
      console.log("Earnings error:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchEarnings();
  };

  const getStatusColor = (status) => {
    if (status === "paid") return "#16A34A";
    if (status === "approved") return "#3B82F6";
    return "#F59E0B";
  };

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
              Earnings
            </AppText>
            <AppText style={styles.headerSub}>
              Track your payouts & settlements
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
          data={settlements}
          keyExtractor={(item) => item._id}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          contentContainerStyle={{ padding: 16 }}
          ListHeaderComponent={
            <>
              {/* SUMMARY CARDS */}
              <View style={styles.summaryContainer}>
                <LinearGradient
                  colors={["#16A34A", "#15803D"]}
                  style={styles.summaryCard}
                >
                  <Feather name="check-circle" size={18} color="#fff" />
                  <AppText style={styles.summaryLabel}>
                    Total Paid
                  </AppText>
                  <AppText weight="bold" style={styles.summaryAmount}>
                    ₹{summary?.totalPaid || 0}
                  </AppText>
                </LinearGradient>

                <LinearGradient
                  colors={["#F59E0B", "#D97706"]}
                  style={styles.summaryCard}
                >
                  <Feather name="clock" size={18} color="#fff" />
                  <AppText style={styles.summaryLabel}>
                    Pending
                  </AppText>
                  <AppText weight="bold" style={styles.summaryAmount}>
                    ₹{summary?.pendingAmount || 0}
                  </AppText>
                </LinearGradient>
              </View>

              <AppText weight="bold" style={styles.sectionTitle}>
                Settlement History
              </AppText>
            </>
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Feather name="dollar-sign" size={40} color="#CBD5E1" />
              <AppText style={styles.emptyText}>
                No settlements yet
              </AppText>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.historyCard}>
              <View style={styles.historyRow}>
                <AppText weight="bold" style={styles.historyAmount}>
                  ₹{item.totalDriverPayout}
                </AppText>

                <AppText
                  style={{
                    color: getStatusColor(item.status),
                    fontWeight: "bold",
                  }}
                >
                  {item.status.toUpperCase()}
                </AppText>
              </View>

              {item.payoutInfo?.transactionId && (
                <AppText style={styles.transactionId}>
                  TXN: {item.payoutInfo.transactionId}
                </AppText>
              )}

              <AppText style={styles.historyDate}>
                {new Date(item.createdAt).toLocaleDateString()}
              </AppText>
            </View>
          )}
        />
      </SafeAreaView>
    </View>
  );
};

export default EarningsScreen;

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
  summaryContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  summaryCard: {
    width: "48%",
    padding: 16,
    borderRadius: 16,
  },
  summaryLabel: {
    color: "#fff",
    marginTop: 6,
  },
  summaryAmount: {
    color: "#fff",
    fontSize: 18,
    marginTop: 6,
  },
  sectionTitle: {
    fontSize: 16,
    marginBottom: 12,
  },
  historyCard: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 3,
  },
  historyRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  historyAmount: {
    fontSize: 16,
  },
  transactionId: {
    fontSize: 12,
    color: "#64748B",
  },
  historyDate: {
    fontSize: 12,
    color: "#94A3B8",
    marginTop: 4,
  },
  emptyContainer: {
    alignItems: "center",
    marginTop: 80,
  },
  emptyText: {
    marginTop: 10,
    color: "#94A3B8",
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});