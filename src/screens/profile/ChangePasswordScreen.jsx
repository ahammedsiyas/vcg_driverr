import React, { useState } from "react";
import {
  View,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  StatusBar,
} from "react-native";
import { useSelector } from "react-redux";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import AppText from "../../components/AppText";
import api from "../../services/api";

const ChangePasswordScreen = ({ navigation }) => {
  const { user } = useSelector((state) => state.auth);

  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);
  const [show, setShow] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const handleChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleChangePassword = async () => {
    if (!formData.currentPassword.trim()) {
      Alert.alert("Error", "Current password is required");
      return;
    }

    if (formData.newPassword.length < 6) {
      Alert.alert("Error", "New password must be at least 6 characters");
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      Alert.alert("Error", "Passwords do not match");
      return;
    }

    try {
      setLoading(true);
      const userId = user?._id || user?.id;

      await api.put(`/users/${userId}/password`, {
          currentPassword: formData.currentPassword,
          newPassword: formData.newPassword,
        });

        Alert.alert("Success", "Password changed successfully", [
          { text: "OK", onPress: () => navigation.goBack() },
        ]);
      } catch (error) {
        Alert.alert(
          "Error",
          error.response?.data?.message || "Failed to change password"
        );
      } finally {
        setLoading(false);
      }
    };

    const renderInput = (label, value, field, secureKey) => (
      <View style={styles.inputWrapper}>
        <AppText style={styles.inputLabel}>{label}</AppText>

        <View style={styles.inputContainer}>
          <Feather name="lock" size={18} color="#F97316" />
          <TextInput
            style={styles.input}
            value={value}
            onChangeText={(v) => handleChange(field, v)}
            placeholder={`Enter ${label}`}
            secureTextEntry={!show[secureKey]}
            placeholderTextColor="#9CA3AF"
          />
          <TouchableOpacity
            onPress={() =>
              setShow({ ...show, [secureKey]: !show[secureKey] })
            }
          >
            <Feather
              name={show[secureKey] ? "eye" : "eye-off"}
              size={18}
              color="#9CA3AF"
            />
          </TouchableOpacity>
        </View>
      </View>
    );

    return (
      <View style={{ flex: 1 }}>
        {/* TOP SAFE AREA */}
        <SafeAreaView edges={["top"]} style={{ backgroundColor: "#F97316" }} />

        {/* STATUS BAR */}
        <StatusBar
          barStyle="light-content"
          backgroundColor="#F97316"
          translucent={false}
        />

        {/* HEADER */}
        <LinearGradient
          colors={["#F97316", "#EA580C"]}
          style={styles.gradientHeader}
        >
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Feather name="arrow-left" size={22} color="#fff" />
          </TouchableOpacity>

          <AppText weight="bold" style={styles.headerTitle}>
            Change Password
          </AppText>

          <View style={{ width: 30 }} />
        </LinearGradient>

        {/* CONTENT */}
        <SafeAreaView
          edges={["bottom"]}
          style={{ flex: 1, backgroundColor: "#F3F6FB" }}
        >
          <ScrollView
            contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.card}>
              <AppText weight="bold" style={styles.sectionTitle}>
                Security
              </AppText>

              {renderInput(
                "Current Password",
                formData.currentPassword,
                "currentPassword",
                "current"
              )}

              {renderInput(
                "New Password",
                formData.newPassword,
                "newPassword",
                "new"
              )}

              {renderInput(
                "Confirm Password",
                formData.confirmPassword,
                "confirmPassword",
                "confirm"
              )}

              <AppText style={styles.hint}>
                Password must be at least 6 characters.
              </AppText>
            </View>

            {/* BUTTON */}
            <TouchableOpacity
              onPress={handleChangePassword}
              disabled={loading}
              style={{ marginTop: 10 }}
            >
              <LinearGradient
                colors={
                  loading
                    ? ["#FDBA74", "#FDBA74"]
                    : ["#F97316", "#EA580C"]
                }
                style={styles.saveButton}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <>
                    <Feather
                      name="shield"
                      size={18}
                      color="#fff"
                      style={{ marginRight: 8 }}
                    />
                    <AppText style={styles.saveButtonText}>
                      Update Password
                    </AppText>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </ScrollView>
        </SafeAreaView>
      </View>
    );
  };

  const styles = StyleSheet.create({
    gradientHeader: {
      paddingTop: 16,
      paddingBottom: 18,
      paddingHorizontal: 16,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    headerTitle: {
      fontSize: 18,
      color: "#fff",
    },
    backButton: {
      padding: 6,
    },
    card: {
      backgroundColor: "#fff",
      borderRadius: 18,
      padding: 16,
      marginBottom: 16,
      shadowColor: "#000",
      shadowOpacity: 0.08,
      shadowRadius: 8,
      elevation: 4,
    },
    sectionTitle: {
      fontSize: 15,
      marginBottom: 16,
    },
    inputWrapper: {
      marginBottom: 18,
    },
    inputLabel: {
      fontSize: 13,
      marginBottom: 8,
      color: "#6B7280",
    },
    inputContainer: {
      flexDirection: "row",
      alignItems: "center",
      borderWidth: 1,
      borderColor: "#E5E7EB",
      borderRadius: 14,
      paddingHorizontal: 14,
      paddingVertical: 12,
      backgroundColor: "#F9FAFB",
    },
    input: {
      flex: 1,
      fontSize: 14,
      marginHorizontal: 10,
      color: "#111827",
    },
    hint: {
      fontSize: 12,
      color: "#64748B",
      marginTop: 4,
    },
    saveButton: {
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      paddingVertical: 16,
      borderRadius: 14,
    },
    saveButtonText: {
      color: "#fff",
      fontWeight: "700",
      fontSize: 15,
    },
  });

  export default ChangePasswordScreen;