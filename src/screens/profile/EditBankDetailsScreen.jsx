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
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import AppText from "../../components/AppText";
import api from "../../services/api";

const EditBankDetailsScreen = ({ navigation }) => {
  const [accountHolderName, setAccountHolderName] = useState("");
  const [bankName, setBankName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [ifscCode, setIfscCode] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!accountHolderName || !bankName || !accountNumber || !ifscCode) {
      Alert.alert("Error", "All fields are required");
      return;
    }

    try {
      setLoading(true);

      await api.put("/drivers/me/bank", {
        accountHolderName,
        bankName,
        accountNumber,
        ifscCode,
      });

      Alert.alert("Success", "Bank details updated successfully", [
        { text: "OK", onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      Alert.alert("Error", "Failed to update bank details");
    } finally {
      setLoading(false);
    }
  };

  const renderInput = (icon, label, value, setter, keyboardType = "default") => (
    <View style={styles.inputWrapper}>
      <AppText style={styles.inputLabel}>{label}</AppText>

      <View style={styles.inputContainer}>
        <Feather name={icon} size={18} color="#F97316" />
        <TextInput
          style={styles.input}
          placeholder={`Enter ${label}`}
          placeholderTextColor="#9CA3AF"
          value={value}
          onChangeText={setter}
          keyboardType={keyboardType}
        />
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
          Bank Details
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
              Account Information
            </AppText>

            {renderInput("user", "Account Holder Name", accountHolderName, setAccountHolderName)}
            {renderInput("credit-card", "Bank Name", bankName, setBankName)}
            {renderInput("hash", "Account Number", accountNumber, setAccountNumber, "numeric")}
            {renderInput("code", "IFSC Code", ifscCode, setIfscCode)}
          </View>

          {/* SAVE BUTTON */}
          <TouchableOpacity
            onPress={handleSave}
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
                    name="save"
                    size={18}
                    color="#fff"
                    style={{ marginRight: 8 }}
                  />
                  <AppText style={styles.saveButtonText}>
                    Save Changes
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
    marginLeft: 10,
    color: "#111827",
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

export default EditBankDetailsScreen;