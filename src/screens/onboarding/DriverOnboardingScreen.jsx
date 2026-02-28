import React, { useState } from "react";
import {
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  Image,
  ActivityIndicator,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useDispatch } from "react-redux";
import { submitOnboarding } from "../../services/driver.service";
import { fetchDriverProfile } from "../../store/slices/driverSlice";
import { logoutUser } from "../../store/slices/authSlice";
import AppText from "../../components/AppText";

const DriverOnboardingScreen = ({ navigation }) => {
  const [formData, setFormData] = useState({
    licenseNumber: "",
    licenseExpiry: "",
    vehicleNumber: "",
    vehicleType: "",
    vehicleCapacity: "",
  });

  const [licenseUri, setLicenseUri] = useState(null);
  const [rcUri, setRcUri] = useState(null);
  const [loading, setLoading] = useState(false);

  const dispatch = useDispatch();

  const handleLogout = async () => {
    await dispatch(logoutUser());
  };

  const pickImage = async (type) => {
    const { status } =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (status !== "granted") {
      Alert.alert("Permission Required", "Please allow gallery access.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.8,
    });

    if (!result.canceled) {
      if (type === "license") setLicenseUri(result.assets[0].uri);
      else setRcUri(result.assets[0].uri);
    }
  };

  const handleSubmit = async () => {
    if (!licenseUri || !rcUri)
      return Alert.alert("Error", "Upload both license and RC images");

    setLoading(true);
    try {
      await submitOnboarding({
        ...formData,
        licenseUri,
        rcUri,
      });

      await dispatch(fetchDriverProfile());

      Alert.alert("Success", "Documents submitted for review");
      navigation.replace("PendingApproval");
    } catch (err) {
      Alert.alert(
        "Error",
        err.response?.data?.message || "Onboarding failed"
      );
    } finally {
      setLoading(false);
    }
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
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={handleLogout}>
            <Feather name="log-out" size={20} color="#fff" />
          </TouchableOpacity>

          <AppText weight="bold" style={styles.headerTitle}>
            Driver Onboarding
          </AppText>

          <View style={{ width: 20 }} />
        </View>

        <AppText style={styles.headerSub}>
          Upload documents & vehicle details
        </AppText>
      </LinearGradient>

      <SafeAreaView
        edges={["bottom"]}
        style={{ flex: 1, backgroundColor: "#F3F6FB" }}
      >
        <ScrollView contentContainerStyle={{ padding: 16 }}>
          {/* DOCUMENT CARD */}
          <View style={styles.card}>
            <AppText weight="bold" style={styles.sectionTitle}>
              Documents
            </AppText>

            {/* License */}
            <TouchableOpacity
              style={styles.uploadBox}
              onPress={() => pickImage("license")}
              disabled={loading}
            >
              {licenseUri ? (
                <Image
                  source={{ uri: licenseUri }}
                  style={styles.image}
                />
              ) : (
                <>
                  <Feather name="upload-cloud" size={28} color="#F97316" />
                  <AppText style={styles.uploadText}>
                    Upload License
                  </AppText>
                </>
              )}
            </TouchableOpacity>

            {/* RC */}
            <TouchableOpacity
              style={styles.uploadBox}
              onPress={() => pickImage("rc")}
              disabled={loading}
            >
              {rcUri ? (
                <Image source={{ uri: rcUri }} style={styles.image} />
              ) : (
                <>
                  <Feather name="upload-cloud" size={28} color="#F97316" />
                  <AppText style={styles.uploadText}>
                    Upload RC
                  </AppText>
                </>
              )}
            </TouchableOpacity>
          </View>

          {/* DETAILS CARD */}
          <View style={styles.card}>
            <AppText weight="bold" style={styles.sectionTitle}>
              License Details
            </AppText>

            <TextInput
              style={styles.input}
              placeholder="License Number"
              value={formData.licenseNumber}
              onChangeText={(text) =>
                setFormData({ ...formData, licenseNumber: text })
              }
            />

            <TextInput
              style={styles.input}
              placeholder="License Expiry"
              value={formData.licenseExpiry}
              onChangeText={(text) =>
                setFormData({ ...formData, licenseExpiry: text })
              }
            />
          </View>

          <View style={styles.card}>
            <AppText weight="bold" style={styles.sectionTitle}>
              Vehicle Details
            </AppText>

            <TextInput
              style={styles.input}
              placeholder="Vehicle Number"
              value={formData.vehicleNumber}
              onChangeText={(text) =>
                setFormData({ ...formData, vehicleNumber: text })
              }
            />

            <TextInput
              style={styles.input}
              placeholder="Vehicle Type"
              value={formData.vehicleType}
              onChangeText={(text) =>
                setFormData({ ...formData, vehicleType: text })
              }
            />

            <TextInput
              style={styles.input}
              placeholder="Vehicle Capacity"
              value={formData.vehicleCapacity}
              onChangeText={(text) =>
                setFormData({ ...formData, vehicleCapacity: text })
              }
            />
          </View>

          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <AppText style={styles.submitText}>
                Submit for Approval
              </AppText>
            )}
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
};

export default DriverOnboardingScreen;

const styles = StyleSheet.create({
  header: {
    padding: 18,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerTitle: {
    color: "#fff",
    fontSize: 18,
  },
  headerSub: {
    color: "#FFEAD5",
    marginTop: 6,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 15,
    marginBottom: 12,
  },
  input: {
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
  },
  uploadBox: {
    borderWidth: 2,
    borderColor: "#F97316",
    borderStyle: "dashed",
    borderRadius: 14,
    padding: 30,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
    backgroundColor: "#FFF7ED",
  },
  uploadText: {
    marginTop: 6,
    color: "#F97316",
  },
  image: {
    width: "100%",
    height: 180,
    borderRadius: 12,
  },
  submitButton: {
    backgroundColor: "#F97316",
    padding: 16,
    borderRadius: 16,
    alignItems: "center",
    marginTop: 10,
  },
  submitText: {
    color: "#fff",
    fontWeight: "bold",
  },
});