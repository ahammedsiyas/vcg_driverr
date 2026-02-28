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

const ResetPasswordScreen = ({ route, navigation }) => {
  const { email } = route.params;

  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleReset = async () => {
    if (!otp.trim()) {
      Alert.alert("Error", "Please enter OTP");
      return;
    }

    if (!password || !confirmPassword) {
      Alert.alert("Error", "Please fill all fields");
      return;
    }

    if (password.length < 6) {
      Alert.alert("Error", "Password must be at least 6 characters");
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert("Error", "Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      await api.post("/auth/verify-reset-otp", {
        email,
        otp,
        newPassword: password,
      });

      Alert.alert("Success", "Password reset successfully");

      navigation.replace("Login");

    } catch (e) {
      Alert.alert(
        "Error",
        e.response?.data?.message || "Reset failed"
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
            <Feather name="shield" size={42} color="#fff" />
            <AppText weight="bold" style={styles.title}>
              Reset Password
            </AppText>
            <AppText style={styles.subtitle}>
              Enter OTP sent to your email
            </AppText>
          </View>

          <View style={styles.card}>
            {/* EMAIL DISPLAY */}
            <View style={styles.inputWrapper}>
              <Feather name="mail" size={18} color="#94A3B8" />
              <TextInput
                style={styles.input}
                value={email}
                editable={false}
              />
            </View>

            {/* OTP */}
            <View style={styles.inputWrapper}>
              <Feather name="key" size={18} color="#94A3B8" />
              <TextInput
                style={styles.input}
                placeholder="Enter OTP"
                keyboardType="number-pad"
                value={otp}
                onChangeText={setOtp}
              />
            </View>

            {/* NEW PASSWORD */}
            <View style={styles.inputWrapper}>
              <Feather name="lock" size={18} color="#94A3B8" />
              <TextInput
                style={styles.input}
                placeholder="New Password"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
              >
                <Feather
                  name={showPassword ? "eye-off" : "eye"}
                  size={18}
                  color="#94A3B8"
                />
              </TouchableOpacity>
            </View>

            {/* CONFIRM PASSWORD */}
            <View style={styles.inputWrapper}>
              <Feather name="lock" size={18} color="#94A3B8" />
              <TextInput
                style={styles.input}
                placeholder="Confirm Password"
                secureTextEntry={!showConfirmPassword}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
              />
              <TouchableOpacity
                onPress={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
              >
                <Feather
                  name={showConfirmPassword ? "eye-off" : "eye"}
                  size={18}
                  color="#94A3B8"
                />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.button}
              onPress={handleReset}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <AppText style={styles.buttonText}>
                  Reset Password
                </AppText>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>

      {loading && (
        <View style={styles.overlay}>
          <ActivityIndicator size="large" color="#F97316" />
          <AppText style={{ marginTop: 10 }}>
            Resetting password...
          </AppText>
        </View>
      )}
    </View>
  );
};

export default ResetPasswordScreen;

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