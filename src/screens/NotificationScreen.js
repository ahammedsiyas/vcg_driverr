import React, { useEffect, useState } from "react";
import {
  View,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  StatusBar,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import AppText from "../components/AppText";
import api from "../services/api";

export default function NotificationScreen({ navigation }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    try {
      const res = await api.get("/notifications/me");
      setNotifications(res.data);
    } catch (err) {
      console.log("Notification fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
    api.put("/notifications/mark-read");
  }, []);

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
              Notifications
            </AppText>
            <AppText style={styles.headerSub}>
              Stay updated with activity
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
          data={notifications}
          keyExtractor={(item) => item._id}
          contentContainerStyle={{ padding: 16 }}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Feather name="bell-off" size={40} color="#CBD5E1" />
              <AppText style={styles.emptyText}>
                No notifications
              </AppText>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Feather name="bell" size={16} color="#F97316" />
                <AppText weight="bold" style={styles.title}>
                  {item.title}
                </AppText>
              </View>

              <AppText style={styles.body}>
                {item.body}
              </AppText>

              <AppText style={styles.date}>
                {new Date(item.createdAt).toLocaleString()}
              </AppText>
            </View>
          )}
        />
      </SafeAreaView>
    </View>
  );
}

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
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  title: {
    marginLeft: 8,
    fontSize: 14,
  },
  body: {
    fontSize: 13,
    color: "#475569",
    marginTop: 4,
  },
  date: {
    fontSize: 11,
    color: "#94A3B8",
    marginTop: 8,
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