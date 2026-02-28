import React, { useState, useEffect } from "react";
import {
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { useDispatch, useSelector } from "react-redux";
import { register } from "../../store/slices/authSlice";
import AppText from "../../components/AppText";

const RegisterScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { loading, isAuthenticated } = useSelector((state) => state.auth);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [successLoading, setSuccessLoading] = useState(false);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    planType: "10",
    planPercentage: 10,
  });

  useEffect(() => {
    if (isAuthenticated) {
      setSuccessLoading(true);
      setTimeout(() => {
        navigation.replace("DriverOnboarding");
      }, 1200);
    }
  }, [isAuthenticated]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const validate = () => {
    const { firstName, lastName, email, password, confirmPassword, phone } =
      formData;

    if (!firstName || !lastName || !email || !password || !confirmPassword || !phone) {
      Alert.alert("Error", "Please fill all fields");
      return false;
    }

    if (password.length < 6) {
      Alert.alert("Error", "Password must be at least 6 characters");
      return false;
    }

    if (password !== confirmPassword) {
      Alert.alert("Error", "Passwords do not match");
      return false;
    }

    return true;
  };

  const handleRegister = () => {
    if (!validate()) return;
    dispatch(register(formData));
  };

  const plans = [
    { type: "10", percent: 10, desc: "Brokerage only", icon: "briefcase" },
    { type: "12", percent: 12, desc: "Brokerage + Fuel discounts", icon: "droplet" },
    { type: "17", percent: 17, desc: "Fuel + Cargo Insurance", icon: "shield" },
    { type: "20", percent: 20, desc: "Full bundle coverage", icon: "truck" },
  ];

  return (
    <View style={{ flex: 1 }}>
      <SafeAreaView edges={["top"]} style={{ backgroundColor: "#F97316" }} />
      <StatusBar barStyle="light-content" backgroundColor="#F97316" />

      <LinearGradient
        colors={["#F97316", "#EA580C", "#FB923C"]}
        style={{ flex: 1 }}
      >
        <KeyboardAvoidingView
  style={{ flex: 1 }}
  behavior={Platform.OS === "ios" ? "padding" : "padding"}
  keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
>
  <ScrollView
    contentContainerStyle={[styles.container, { paddingBottom: 80 }]}
    showsVerticalScrollIndicator={false}
    keyboardShouldPersistTaps="handled"
    keyboardDismissMode="on-drag"
  >

            {/* HEADER */}
            <View style={styles.header}>
              <Feather name="user-plus" size={40} color="#fff" />
              <AppText weight="bold" style={styles.title}>
                Create Account
              </AppText>
              <AppText style={styles.subtitle}>
                Join VCG Transport today
              </AppText>
            </View>

            {/* PLAN SELECTION */}
            <View style={styles.card}>
              <AppText weight="bold" style={styles.sectionTitle}>
                Select Service Plan
              </AppText>

              {plans.map((plan) => (
                <TouchableOpacity
                  key={plan.type}
                  style={[
                    styles.planCard,
                    formData.planType === plan.type && styles.planSelected,
                  ]}
                  onPress={() =>
                    setFormData({
                      ...formData,
                      planType: plan.type,
                      planPercentage: plan.percent,
                    })
                  }
                  disabled={loading}
                >
                  <Feather
                    name={plan.icon}
                    size={22}
                    color={
                      formData.planType === plan.type
                        ? "#F97316"
                        : "#94A3B8"
                    }
                  />

                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <AppText weight="bold">
                      {plan.percent}%
                    </AppText>
                    <AppText style={{ fontSize: 13, color: "#64748B" }}>
                      {plan.desc}
                    </AppText>
                  </View>

                  {formData.planType === plan.type && (
                    <Feather name="check-circle" size={22} color="#F97316" />
                  )}
                </TouchableOpacity>
              ))}
            </View>

            {/* FORM CARD */}
            <View style={styles.card}>
              <View style={styles.row}>
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  placeholder="First Name"
                  value={formData.firstName}
                  onChangeText={(v) => handleChange("firstName", v)}
                />
                <View style={{ width: 12 }} />
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  placeholder="Last Name"
                  value={formData.lastName}
                  onChangeText={(v) => handleChange("lastName", v)}
                />
              </View>

              <TextInput
                style={styles.input}
                placeholder="Email"
                value={formData.email}
                onChangeText={(v) => handleChange("email", v)}
                autoCapitalize="none"
              />

              <TextInput
                style={styles.input}
                placeholder="Phone"
                value={formData.phone}
                onChangeText={(v) => handleChange("phone", v)}
              />

              {/* PASSWORD */}
              <View style={styles.passwordContainer}>
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Password"
                  secureTextEntry={!showPassword}
                  value={formData.password}
                  onChangeText={(v) => handleChange("password", v)}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                  <Feather
                    name={showPassword ? "eye-off" : "eye"}
                    size={20}
                    color="#94A3B8"
                  />
                </TouchableOpacity>
              </View>

              {/* CONFIRM PASSWORD */}
              <View style={styles.passwordContainer}>
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Confirm Password"
                  secureTextEntry={!showConfirmPassword}
                  value={formData.confirmPassword}
                  onChangeText={(v) =>
                    handleChange("confirmPassword", v)
                  }
                />
                <TouchableOpacity
                  onPress={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                >
                  <Feather
                    name={showConfirmPassword ? "eye-off" : "eye"}
                    size={20}
                    color="#94A3B8"
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* BUTTON */}
            <TouchableOpacity
              style={styles.button}
              onPress={handleRegister}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <AppText style={styles.buttonText}>
                  Create Account
                </AppText>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => navigation.navigate("Login")}
              style={{ marginTop: 18 }}
            >
              <AppText style={styles.loginText}>
                Already have an account? Sign in
              </AppText>
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      </LinearGradient>

      {successLoading && (
        <View style={styles.overlay}>
          <ActivityIndicator size="large" color="#F97316" />
          <AppText style={{ marginTop: 12 }}>
            Creating your account...
          </AppText>
        </View>
      )}
    </View>
  );
};

export default RegisterScreen;

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    marginTop: 20,
    marginBottom: 28,
  },
  title: {
    color: "#fff",
    fontSize: 28,
    marginTop: 10,
  },
  subtitle: {
    color: "rgba(255,255,255,0.85)",
    marginTop: 4,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    marginBottom: 14,
  },
  planCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginBottom: 12,
  },
  planSelected: {
    borderColor: "#F97316",
    backgroundColor: "#FFF7ED",
  },
  row: {
    flexDirection: "row",
    marginBottom: 12,
  },
  input: {
    backgroundColor: "#F9FAFB",
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9FAFB",
    borderRadius: 16,
    paddingHorizontal: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  passwordInput: {
    flex: 1,
    paddingVertical: 16,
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
  loginText: {
    textAlign: "center",
    color: "#fff",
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