import React, { useState } from "react";
import {
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import api from "../../services/api";
import AppText from "../../components/AppText";

const ForgotPasswordScreen = ({ navigation }) => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!email.trim()) {
      Alert.alert("Error", "Please enter your email");
      return;
    }

    setLoading(true);
    try {
      await api.post("/auth/forgot-password", { email });

      navigation.navigate("ResetPassword", { email });

    } catch (e) {
      Alert.alert(
        "Error",
        e.response?.data?.message || "Request failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <SafeAreaView edges={["top"]} style={{ backgroundColor: "#F97316" }} />
      <StatusBar barStyle="light-content" backgroundColor="#F97316" />

      <LinearGradient
        colors={["#F97316", "#EA580C", "#FB923C"]}
        style={{ flex: 1 }}
      >
        <View style={styles.container}>
          <View style={styles.header}>
            <Feather name="mail" size={42} color="#fff" />
            <AppText weight="bold" style={styles.title}>
              Forgot Password
            </AppText>
            <AppText style={styles.subtitle}>
              Enter your email to receive OTP
            </AppText>
          </View>

          <View style={styles.card}>
            <View style={styles.inputWrapper}>
              <Feather name="mail" size={18} color="#94A3B8" />
              <TextInput
                style={styles.input}
                placeholder="Enter your email"
                autoCapitalize="none"
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
                editable={!loading}
              />
            </View>

            <TouchableOpacity
              style={styles.button}
              onPress={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <AppText style={styles.buttonText}>
                  Send OTP
                </AppText>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={{ marginTop: 15 }}
            >
              <AppText style={styles.backText}>
                Back to Login
              </AppText>
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>

      {loading && (
        <View style={styles.overlay}>
          <ActivityIndicator size="large" color="#F97316" />
          <AppText style={{ marginTop: 10 }}>
            Sending OTP...
          </AppText>
        </View>
      )}
    </View>
  );
};

export default ForgotPasswordScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
  },
  header: {
    marginBottom: 30,
  },
  title: {
    color: "#fff",
    fontSize: 26,
    marginTop: 12,
  },
  subtitle: {
    color: "rgba(255,255,255,0.85)",
    marginTop: 6,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9FAFB",
    borderRadius: 16,
    paddingHorizontal: 14,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  input: {
    flex: 1,
    paddingVertical: 16,
    marginLeft: 8,
  },
  button: {
    backgroundColor: "#F97316",
    padding: 18,
    borderRadius: 18,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  backText: {
    textAlign: "center",
    color: "#F97316",
    fontWeight: "600",
  },
  overlay: {
    position: "absolute",
    backgroundColor: "rgba(255,255,255,0.96)",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
  },
});