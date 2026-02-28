import React, { useState } from "react";
import {
  View,
  TouchableOpacity,
  Image,
  Alert,
  StyleSheet,
  ActivityIndicator,
  StatusBar,
  ScrollView,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import AppText from "../../components/AppText";
import api from "../../services/api";

const PODUploadScreen = ({ route, navigation }) => {
  const { tripId } = route.params;
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
    });

    if (!result.canceled) {
      setImage(result.assets[0]);
    }
  };

 const uploadPOD = async () => {
  if (!image?.uri) {
    Alert.alert("Error", "Please select image first");
    return;
  }

  const formData = new FormData();

  formData.append("pod", {
    uri: image.uri,
    type: image.mimeType || "image/jpeg",
    name: `pod_${Date.now()}.jpg`,
  });

  try {
    setLoading(true);

    await api.post(
      `/trips/${tripId}/upload-pod`,
      formData,
      {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'multipart/form-data',
        },
        transformRequest: (data) => data,
      }
    );

    Alert.alert("Success", "POD uploaded successfully", [
      { text: "OK", onPress: () => navigation.goBack() },
    ]);

  } catch (error) {
    console.log("UPLOAD ERROR:", error.message);
    Alert.alert("Error", "Upload failed");
  } finally {
    setLoading(false);
  }
};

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
              Upload POD
            </AppText>
            <AppText style={styles.headerSub}>
              Proof of Delivery
            </AppText>
          </View>
        </View>
      </LinearGradient>

      {/* CONTENT */}
      <SafeAreaView
        edges={["bottom"]}
        style={{ flex: 1, backgroundColor: "#F3F6FB" }}
      >
        <ScrollView
          contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        >
          {/* CARD */}
          <View style={styles.card}>
            <AppText weight="bold" style={styles.sectionTitle}>
              Delivery Proof
            </AppText>

            <TouchableOpacity
              style={styles.imagePicker}
              onPress={pickImage}
            >
              <Feather name="image" size={20} color="#F97316" />
              <AppText style={{ marginLeft: 8 }}>
                Select Image
              </AppText>
            </TouchableOpacity>

            {image && (
              <View style={styles.previewContainer}>
                <Image
                  source={{ uri: image.uri }}
                  style={styles.preview}
                />
              </View>
            )}
          </View>

          {/* UPLOAD BUTTON */}
          <TouchableOpacity
            onPress={uploadPOD}
            disabled={loading}
            style={{ marginTop: 10 }}
          >
            <LinearGradient
              colors={
                loading
                  ? ["#FDBA74", "#FDBA74"]
                  : ["#F97316", "#EA580C"]
              }
              style={styles.uploadButton}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Feather
                    name="upload"
                    size={18}
                    color="#fff"
                    style={{ marginRight: 8 }}
                  />
                  <AppText style={styles.uploadText}>
                    Upload POD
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
    borderRadius: 18,
    padding: 16,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  sectionTitle: {
    fontSize: 15,
    marginBottom: 16,
  },
  imagePicker: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 14,
    padding: 14,
    backgroundColor: "#F9FAFB",
  },
  previewContainer: {
    marginTop: 16,
    borderRadius: 14,
    overflow: "hidden",
  },
  preview: {
    width: "100%",
    height: 200,
  },
  uploadButton: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 16,
    borderRadius: 14,
  },
  uploadText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 15,
  },
});

export default PODUploadScreen;