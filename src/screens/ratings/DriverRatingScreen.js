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
import AppText from "../../components/AppText";
import api from "../../services/api";

const DriverRatingsScreen = ({ navigation }) => {
  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRatings();
  }, []);

  const fetchRatings = async () => {
    try {
      const res = await api.get("/ratings/my-ratings");
      setRatings(res.data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 0; i < 5; i++) {
      stars.push(
        <Feather
          key={i}
          name="star"
          size={16}
          color={i < rating ? "#F59E0B" : "#E5E7EB"}
          style={{ marginRight: 3 }}
        />
      );
    }
    return stars;
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={{ flexDirection: "row" }}>
          {renderStars(item.rating)}
        </View>
        <AppText weight="bold" style={styles.ratingText}>
          {item.rating}.0
        </AppText>
      </View>

      <AppText style={styles.comment}>
        {item.comment || "No comment provided"}
      </AppText>

      <AppText style={styles.user}>
        By {item.user.firstName} {item.user.lastName}
      </AppText>

      <AppText style={styles.date}>
        {new Date(item.createdAt).toLocaleDateString()}
      </AppText>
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
              My Ratings
            </AppText>
            <AppText style={styles.headerSub}>
              Customer feedback & reviews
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
          data={ratings}
          keyExtractor={(item) => item._id}
          contentContainerStyle={{ padding: 16 }}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Feather name="star" size={40} color="#CBD5E1" />
              <AppText style={styles.emptyText}>
                No ratings yet
              </AppText>
            </View>
          }
          renderItem={renderItem}
        />
      </SafeAreaView>
    </View>
  );
};

export default DriverRatingsScreen;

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
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  ratingText: {
    fontSize: 14,
  },
  comment: {
    fontSize: 14,
    color: "#475569",
    marginTop: 6,
  },
  user: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 10,
  },
  date: {
    fontSize: 11,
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