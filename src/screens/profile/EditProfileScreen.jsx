import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { MaterialIcons } from '@expo/vector-icons';
import { updateUser } from '../../store/slices/authSlice';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import AppText from '../../components/AppText';
import { updateDriverProfile } from '../../store/slices/driverSlice';

const EditProfileScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { profile } = useSelector((state) => state.driver);

  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    phone: user?.phone || '',
    vehicleNumber: profile?.vehicleNumber || '',
    vehicleType: profile?.vehicleType || '',
    vehicleCapacity: profile?.vehicleCapacity || '',
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
  setFormData({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    phone: user?.phone || '',
    vehicleNumber: profile?.vehicleNumber || '',
    vehicleType: profile?.vehicleType || '',
    vehicleCapacity: profile?.vehicleCapacity || '',
  });
}, [user, profile]);

  const handleChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };



  const handleSave = async () => {
    if (!formData.firstName.trim() || !formData.lastName.trim()) {
      Alert.alert("Error", "First name and last name are required");
      return;
    }

    if (!formData.phone.trim()) {
      Alert.alert("Error", "Phone number is required");
      return;
    }

    try {
      setLoading(true);

      // 🔥 DISPATCH REDUX THUNK
      const response = await dispatch(updateDriverProfile(formData));

      console.log(response,'hi')

      Alert.alert("Success", "Profile updated successfully", [
        { text: "OK", onPress: () => navigation.goBack() },
      ]);

    } catch (error) {
      Alert.alert("Error", "Update failed");
    } finally {
      setLoading(false);
    }
  };

  const renderInput = (icon, label, value, onChange, keyboardType = "default") => (
    <View style={styles.inputWrapper}>
      <AppText style={styles.inputLabel}>{label}</AppText>

      <View style={styles.inputContainer}>
        <Feather name={icon} size={18} color="#F97316" style={{ marginRight: 10 }} />
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChange}
          placeholder={`Enter ${label}`}
          keyboardType={keyboardType}
          placeholderTextColor="#9CA3AF"
        />
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1 }}>

      {/* TOP SAFE AREA ONLY */}
      <SafeAreaView
        edges={['top']}
        style={{ backgroundColor: "#F97316" }}
      />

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
          Edit Profile
        </AppText>

        <View style={{ width: 30 }} />
      </LinearGradient>

      {/* MAIN CONTENT SAFE AREA (BOTTOM ONLY) */}
      <SafeAreaView
        edges={['bottom']}
        style={{ flex: 1, backgroundColor: "#F3F6FB" }}
      >
        <ScrollView
          contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
        >

          {/* PERSONAL CARD */}
          <View style={styles.card}>
            <AppText weight="bold" style={styles.sectionTitle}>
              Personal Information
            </AppText>

            {renderInput("user", "First Name", formData.firstName, (v) => handleChange("firstName", v))}
            {renderInput("user", "Last Name", formData.lastName, (v) => handleChange("lastName", v))}
            {renderInput("phone", "Phone", formData.phone, (v) => handleChange("phone", v), "phone-pad")}
          </View>

          {/* VEHICLE CARD */}
          <View style={styles.card}>
            <AppText weight="bold" style={styles.sectionTitle}>
              Vehicle Information
            </AppText>

            {renderInput("truck", "Vehicle Number", formData.vehicleNumber, (v) => handleChange("vehicleNumber", v))}
            {renderInput("box", "Vehicle Type", formData.vehicleType, (v) => handleChange("vehicleType", v))}
            {renderInput("archive", "Vehicle Capacity", formData.vehicleCapacity, (v) => handleChange("vehicleCapacity", v))}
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
                  <Feather name="save" size={18} color="#fff" style={{ marginRight: 8 }} />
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
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },


  placeholder: {
    width: 32,
  },
  form: {
    backgroundColor: '#fff',
    marginTop: 16,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
  },


  saveButtonDisabled: {
    backgroundColor: '#A0A0A0',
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

export default EditProfileScreen;
