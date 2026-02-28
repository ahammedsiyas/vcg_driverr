import React, { useEffect } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Alert,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { useSelector, useDispatch } from "react-redux";
import { logoutUser } from "../../store/slices/authSlice";
import { fetchDriverProfile } from "../../store/slices/driverSlice";
import AppText from "../../components/AppText";

const PendingApprovalScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { profile } = useSelector((state) => state.driver);

  const isRejected = profile?.approvalStatus === "rejected";

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          await dispatch(logoutUser());
        },
      },
    ]);
  };

 useEffect(() => {
  const interval = setInterval(() => {
    console.log("[Pending] Polling profile...");
    dispatch(fetchDriverProfile());
  }, 15000); // 15 seconds safer

  return () => clearInterval(interval);
}, []); 

  useEffect(() => {
    if (profile?.approvalStatus === "approved") {
      navigation.replace("DriverTabs");
      return;
    }

   
  }, [profile?.approvalStatus]);

  const handleReapply = () => {
    navigation.replace("DriverOnboarding");
  };

  return (
    <View style={{ flex: 1 }}>
      <SafeAreaView edges={["top"]} style={{ backgroundColor: "#F97316" }} />
      <StatusBar barStyle="light-content" backgroundColor="#F97316" />

      {/* HEADER */}
      <LinearGradient
        colors={["#F97316", "#EA580C"]}
        style={styles.header}
      >
        <AppText weight="bold" style={styles.headerTitle}>
          Account Status
        </AppText>
      </LinearGradient>

      <SafeAreaView
        edges={["bottom"]}
        style={{ flex: 1, backgroundColor: "#F3F6FB" }}
      >
        <View style={styles.container}>
          <View style={styles.card}>
            <View style={styles.iconContainer}>
              <Feather
                name={isRejected ? "x-circle" : "clock"}
                size={60}
                color={isRejected ? "#EF4444" : "#F97316"}
              />
            </View>

            <AppText weight="bold" style={styles.title}>
              {isRejected ? "Application Rejected" : "Under Review"}
            </AppText>

            <AppText style={styles.subtitle}>
              {isRejected
                ? "Your submitted documents were rejected by admin."
                : "Your documents are being reviewed by our admin team."}
            </AppText>

            <View style={styles.statusBox}>
              <AppText style={styles.label}>Name</AppText>
              <AppText weight="semiBold" style={styles.value}>
                {user?.firstName} {user?.lastName}
              </AppText>

              <AppText style={[styles.label, { marginTop: 12 }]}>
                Email
              </AppText>
              <AppText weight="semiBold" style={styles.value}>
                {user?.email}
              </AppText>

              <AppText style={[styles.label, { marginTop: 12 }]}>
                Status
              </AppText>
              <AppText
                weight="bold"
                style={[
                  styles.value,
                  isRejected
                    ? styles.rejectedStatus
                    : styles.pendingStatus,
                ]}
              >
                {isRejected ? "Rejected" : "Pending Approval"}
              </AppText>
            </View>

            {isRejected && (
              <TouchableOpacity
                style={styles.primaryButton}
                onPress={handleReapply}
              >
                <AppText style={styles.primaryText}>
                  Reapply
                </AppText>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={styles.logoutButton}
              onPress={handleLogout}
            >
              <Feather name="log-out" size={16} color="#EF4444" />
              <AppText style={styles.logoutText}>
                Logout
              </AppText>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
};



const styles = StyleSheet.create({
  header: {
    padding: 20,
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 18,
    color: "#fff",
  },
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 24,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 4,
  },
  iconContainer: {
    alignItems: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
    marginTop: 6,
    marginBottom: 20,
  },
  statusBox: {
    backgroundColor: "#F8FAFC",
    padding: 16,
    borderRadius: 14,
    marginBottom: 20,
  },
  label: {
    fontSize: 12,
    color: "#94A3B8",
  },
  value: {
    fontSize: 15,
    marginTop: 4,
  },
  pendingStatus: {
    color: "#F97316",
  },
  rejectedStatus: {
    color: "#EF4444",
  },
  primaryButton: {
    backgroundColor: "#F97316",
    padding: 14,
    borderRadius: 14,
    alignItems: "center",
    marginBottom: 12,
  },
  primaryText: {
    color: "#fff",
    fontWeight: "bold",
  },
  logoutButton: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    padding: 12,
    gap: 6,
  },
  logoutText: {
    color: "#EF4444",
    fontWeight: "600",
  },
});

export default PendingApprovalScreen;