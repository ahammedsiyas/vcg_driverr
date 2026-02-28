import React, { useState } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  StatusBar,
  Platform,
} from 'react-native';
import { useSelector } from 'react-redux';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import AppText from '../../components/AppText';
import { useDispatch } from 'react-redux';
import { updateLicenseInfo } from '../../store/slices/driverSlice';

const EditLicenseScreen = ({ navigation }) => {
  const { profile } = useSelector((state) => state.driver);

  const [formData, setFormData] = useState({
    licenseNumber: profile?.licenseNumber || '',
    licenseExpiry: profile?.licenseExpiry
      ? new Date(profile.licenseExpiry)
      : new Date(),
  });

  const [loading, setLoading] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const handleChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) {
      handleChange('licenseExpiry', selectedDate);
    }
  };

  const dispatch = useDispatch();

  
const handleSave = async () => {
  if (!formData.licenseNumber.trim()) {
    Alert.alert('Error', 'License number is required');
    return;
  }

  try {
    setLoading(true);

    await dispatch(updateLicenseInfo({
      licenseNumber: formData.licenseNumber,
      licenseExpiry: formData.licenseExpiry
    }));

    // 👇 Wait 700ms BEFORE navigating
    setTimeout(() => {
      navigation.goBack();
    }, 700);

  } catch (error) {
    setLoading(false);
    Alert.alert('Error', 'Failed to update license');
  }
};

  return (
    <View style={{ flex: 1 }}>

      {/* TOP SAFE AREA */}
      <SafeAreaView edges={['top']} style={{ backgroundColor: "#F97316" }} />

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
          Edit License
        </AppText>

        <View style={{ width: 30 }} />
      </LinearGradient>

      {/* MAIN CONTENT */}
      <SafeAreaView
        edges={['bottom']}
        style={{ flex: 1, backgroundColor: "#F3F6FB" }}
      >
        <ScrollView
          contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
        >

          {/* LICENSE CARD */}
          <View style={styles.card}>
            <AppText weight="bold" style={styles.sectionTitle}>
              License Information
            </AppText>

            {/* License Number */}
            <View style={styles.inputWrapper}>
              <AppText style={styles.inputLabel}>
                License Number *
              </AppText>

              <View style={styles.inputContainer}>
                <Feather name="credit-card" size={18} color="#F97316" />
                <TextInput
                  style={styles.input}
                  value={formData.licenseNumber}
                  onChangeText={(v) => handleChange('licenseNumber', v)}
                  placeholder="Enter license number"
                  placeholderTextColor="#9CA3AF"
                />
              </View>
            </View>

            {/* Expiry Date */}
            <View style={styles.inputWrapper}>
              <AppText style={styles.inputLabel}>
                License Expiry *
              </AppText>

              <TouchableOpacity
                style={styles.inputContainer}
                onPress={() => setShowDatePicker(true)}
              >
                <Feather name="calendar" size={18} color="#F97316" />
                <AppText style={{ marginLeft: 10 }}>
                  {formData.licenseExpiry.toLocaleDateString()}
                </AppText>
              </TouchableOpacity>
            </View>

            {showDatePicker && (
              <DateTimePicker
                value={formData.licenseExpiry}
                mode="date"
                display="default"
                onChange={handleDateChange}
                minimumDate={new Date()}
              />
            )}

            {/* INFO NOTE */}
            <View style={styles.noteBox}>
              <Feather name="info" size={16} color="#64748B" />
              <AppText style={styles.noteText}>
                To update license or RC images, please re-upload
                documents from the onboarding screen.
              </AppText>
            </View>
          </View>

          {/* SAVE BUTTON */}
          <TouchableOpacity
            onPress={handleSave}
            disabled={loading}
            style={{ marginTop: 10 }}
          >
            <LinearGradient
              colors={loading ? ["#FDBA74", "#FDBA74"] : ["#F97316", "#EA580C"]}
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
      {loading && (
  <View style={styles.loadingOverlay}>
    <ActivityIndicator size="large" color="#F97316" />
  </View>
)}
    </View>
  );
};

const styles = StyleSheet.create({

  loadingOverlay: {
  ...StyleSheet.absoluteFillObject,
  backgroundColor: 'rgba(0,0,0,0.15)',
  justifyContent: 'center',
  alignItems: 'center',
  zIndex: 999,
},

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

  noteBox: {
    flexDirection: "row",
    backgroundColor: "#F1F5F9",
    padding: 12,
    borderRadius: 12,
    marginTop: 10,
    gap: 8,
  },

  noteText: {
    flex: 1,
    fontSize: 12,
    color: "#64748B",
    lineHeight: 18,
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

export default EditLicenseScreen;