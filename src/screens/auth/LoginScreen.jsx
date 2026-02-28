import React, { useState, useEffect } from "react";
import {
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { useDispatch, useSelector } from "react-redux";
import { login } from "../../store/slices/authSlice";
import { registerForPushNotifications } from "../../services/push.service";
import AppText from "../../components/AppText";

const LoginScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { loading, error, isAuthenticated } = useSelector(
    (state) => state.auth
  );

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [successLoading, setSuccessLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      setSuccessLoading(true);
      setTimeout(() => {
        navigation.replace("DriverTabs");
      }, 1000);
    }
  }, [isAuthenticated]);

  const handleLogin = async () => {
    if (!email.trim()) {
      Alert.alert("Error", "Please enter your email");
      return;
    }
    if (!password) {
      Alert.alert("Error", "Please enter your password");
      return;
    }

    dispatch(login(email, password));
    await registerForPushNotifications();
  };

  return (
    <View style={{ flex: 1 }}>
      <SafeAreaView edges={["top"]} style={{ backgroundColor: "#F97316" }} />
      <StatusBar barStyle="light-content" backgroundColor="#F97316" />

      <LinearGradient
        colors={["#F97316", "#EA580C", "#FB923C"]}
        style={{ flex: 1 }}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
        >
          <ScrollView
            contentContainerStyle={styles.container}
            showsVerticalScrollIndicator={false}
          >
            {/* HEADER */}
            <View style={styles.header}>
              <Feather name="log-in" size={42} color="#fff" />
              <AppText weight="bold" style={styles.title}>
                Welcome Back
              </AppText>
              <AppText style={styles.subtitle}>
                Sign in to continue
              </AppText>
            </View>

            {/* FORM CARD */}
            <View style={styles.card}>
              <View style={styles.inputWrapper}>
                <Feather name="mail" size={18} color="#94A3B8" />
                <TextInput
                  style={styles.input}
                  placeholder="Email"
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                />
              </View>

              <View style={styles.inputWrapper}>
                <Feather name="lock" size={18} color="#94A3B8" />
                <TextInput
                  style={styles.input}
                  placeholder="Password"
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

              <TouchableOpacity
                onPress={() => navigation.navigate("ForgotPassword")}
                style={{ alignSelf: "flex-end", marginBottom: 10 }}
              >
                <AppText style={styles.forgotText}>
                  Forgot Password?
                </AppText>
              </TouchableOpacity>

              {error && (
                <AppText style={styles.errorText}>
                  {error}
                </AppText>
              )}

              <TouchableOpacity
                style={styles.button}
                onPress={handleLogin}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <AppText style={styles.buttonText}>
                    Sign In
                  </AppText>
                )}
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              onPress={() => navigation.navigate("Register")}
              style={{ marginTop: 20 }}
            >
              <AppText style={styles.registerText}>
                New to VCG Transport? Create account
              </AppText>
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      </LinearGradient>

      {/* SUCCESS LOADER OVERLAY */}
      {successLoading && (
        <View style={styles.overlay}>
          <ActivityIndicator size="large" color="#F97316" />
          <AppText style={{ marginTop: 12 }}>
            Signing you in...
          </AppText>
        </View>
      )}
    </View>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  container: {
    padding: 24,
    paddingBottom: 40,
  },
  header: {
    marginTop: 60,
    marginBottom: 30,
  },
  title: {
    color: "#fff",
    fontSize: 28,
    marginTop: 12,
  },
  subtitle: {
    color: "rgba(255,255,255,0.85)",
    marginTop: 4,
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
    marginBottom: 16,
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
    marginTop: 10,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  forgotText: {
    color: "#F97316",
    fontSize: 13,
    fontWeight: "600",
  },
  registerText: {
    textAlign: "center",
    color: "#fff",
    fontWeight: "600",
  },
  errorText: {
    color: "#DC2626",
    marginBottom: 10,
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