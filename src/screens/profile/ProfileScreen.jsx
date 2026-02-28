import { useFocusEffect } from '@react-navigation/native';
import React, { useState, useCallback } from 'react';
import { View, Text, Switch, ScrollView, TouchableOpacity, StyleSheet,Alert } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSelector, useDispatch } from 'react-redux';
import api from '../../services/api';
import { StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Feather from 'react-native-vector-icons/Feather';
import AppText from '../../components/AppText';
import { logoutUser } from "../../store/slices/authSlice";

function ProfileScreen({ navigation }) {
  const dispatch = useDispatch();
  const [activeTab, setActiveTab] = useState('personal');
  const user = useSelector((state) => state.auth.user) || {};
  const [driverProfile, setDriverProfile] = useState(null);
  const [isOnline, setIsOnline] = useState(false);
  const [loading, setLoading] = useState(false);
  const handleToggleAvailability = () => { };
   const handleLogout = () => {
      Alert.alert("Logout", "Are you sure you want to logout?", [
        { text: "Cancel", style: "cancel" },
        {
          text: "Logout",
          style: "destructive",
          onPress: async () => await dispatch(logoutUser()),
        },
      ]);
    };

  useFocusEffect(
    useCallback(() => {
      const fetchDriverProfile = async () => {
        try {
          const res = await api.get('/drivers/me');
          if (res.data && res.data.success) {
            setDriverProfile(res.data.data);
          }
        } catch (err) {
          console.log('Error fetching driver profile');
        }
      };

      fetchDriverProfile();
    }, [])
  );

  const renderPersonalTab = () => {
    const profile = driverProfile || {};

    return (
      <View style={{ paddingHorizontal: 16, marginTop: 16 }}>

        {/* PERSONAL INFO CARD */}
        <View style={styles.card}>
          <AppText weight="bold" style={styles.cardTitle}>
            Personal Information
          </AppText>

          <View style={styles.infoRow}>
            <Feather name="user" size={16} color="#F97316" />
            <AppText style={styles.label}>First Name</AppText>
            <AppText style={styles.value}>{user?.firstName || 'N/A'}</AppText>
          </View>

          <View style={styles.infoRow}>
            <Feather name="user" size={16} color="#F97316" />
            <AppText style={styles.label}>Last Name</AppText>
            <AppText style={styles.value}>{user?.lastName || 'N/A'}</AppText>
          </View>

          <View style={styles.infoRow}>
            <Feather name="mail" size={16} color="#F97316" />
            <AppText style={styles.label}>Email</AppText>
            <AppText style={styles.value}>{user?.email || 'N/A'}</AppText>
          </View>

          <View style={styles.infoRow}>
            <Feather name="phone" size={16} color="#F97316" />
            <AppText style={styles.label}>Phone</AppText>
            <AppText style={styles.value}>{user?.phone || 'N/A'}</AppText>
          </View>

          {/* Rating */}
          <View style={styles.ratingRow}>
            <Feather name="star" size={18} color="#FBBF24" />
            <AppText style={styles.ratingText}>
              {driverProfile?.averageRating?.toFixed(1) || 0}
            </AppText>
            <AppText style={styles.reviewText}>
              ({driverProfile?.totalRatings || 0} reviews)
            </AppText>
          </View>

          <TouchableOpacity
            style={styles.smallButton}
            onPress={() => navigation.navigate('DriverRatings')}
          >
            <AppText style={styles.smallButtonText}>
              View Ratings
            </AppText>
          </TouchableOpacity>
        </View>

        {/* SERVICE PLAN CARD */}
        <View style={styles.card}>
          <AppText weight="bold" style={styles.cardTitle}>
            Service Plan
          </AppText>

          <View style={styles.infoRow}>
            <Feather name="shield" size={16} color="#F97316" />
            <AppText style={styles.label}>Plan</AppText>
            <AppText style={styles.value}>
              {profile?.planType || 'N/A'}
            </AppText>
          </View>

          <View style={styles.infoRow}>
            <Feather name="percent" size={16} color="#F97316" />
            <AppText style={styles.label}>Brokerage</AppText>
            <AppText style={styles.value}>
              {profile?.planPercentage ? `${profile.planPercentage}%` : 'N/A'}
            </AppText>
          </View>
        </View>

        {/* VEHICLE CARD */}
        <View style={styles.card}>
          <AppText weight="bold" style={styles.cardTitle}>
            Vehicle Information
          </AppText>

          <View style={styles.infoRow}>
            <Feather name="truck" size={16} color="#F97316" />
            <AppText style={styles.label}>Vehicle Number</AppText>
            <AppText style={styles.value}>
              {profile?.vehicleNumber || 'N/A'}
            </AppText>
          </View>

          <View style={styles.infoRow}>
            <Feather name="box" size={16} color="#F97316" />
            <AppText style={styles.label}>Type</AppText>
            <AppText style={styles.value}>
              {profile?.vehicleType || 'N/A'}
            </AppText>
          </View>
        </View>

      </View>
    );
  };

  const renderLicenseTab = () => {
    const profile = driverProfile || {};

    return (
      <View style={{ paddingHorizontal: 16, marginTop: 16 }}>

        <View style={styles.card}>
          <AppText weight="bold" style={styles.cardTitle}>
            License Information
          </AppText>

          <View style={styles.infoRow}>
            <Feather name="credit-card" size={16} color="#F97316" />
            <AppText style={styles.label}>License Number</AppText>
            <AppText style={styles.value}>
              {profile?.licenseNumber || 'N/A'}
            </AppText>
          </View>

          <View style={styles.infoRow}>
            <Feather name="calendar" size={16} color="#F97316" />
            <AppText style={styles.label}>Expiry Date</AppText>
            <AppText style={styles.value}>
              {profile?.licenseExpiry
                ? new Date(profile.licenseExpiry).toLocaleDateString()
                : 'N/A'}
            </AppText>
          </View>

          <View style={styles.infoRow}>
            <Feather name="file" size={16} color="#F97316" />
            <AppText style={styles.label}>License Image</AppText>
            <AppText style={styles.value}>
              {profile?.licenseImageUrl ? 'Uploaded' : 'Not Uploaded'}
            </AppText>
          </View>

          <View style={styles.infoRow}>
            <Feather name="file-text" size={16} color="#F97316" />
            <AppText style={styles.label}>RC Image</AppText>
            <AppText style={styles.value}>
              {profile?.rcImageUrl ? 'Uploaded' : 'Not Uploaded'}
            </AppText>
          </View>
        </View>

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => navigation.navigate('EditLicense')}
        >
          <Feather name="edit" size={18} color="#fff" style={{ marginRight: 8 }} />
          <AppText style={styles.primaryButtonText}>
            Edit License
          </AppText>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => navigation.navigate('EditBankDetails')}
        >
          <Feather name="home" size={18} color="#fff" style={{ marginRight: 8 }} />
          <AppText style={styles.primaryButtonText}>
            Edit Bank Details
          </AppText>
        </TouchableOpacity>

      </View>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#F3F6FB" }}>

      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />

      {/* FULL ORANGE HEADER BACKGROUND */}
      <LinearGradient
        colors={["#F97316", "#EA580C"]}
        style={styles.topGradient}
      />

      <SafeAreaView style={{ flex: 1 }} edges={["top"]}>

        {/* HEADER CONTENT */}
        <View style={styles.headerContent}>

          <View style={styles.avatarContainer}>
            <Feather name="user" size={48} color="#fff" />
          </View>

          <AppText weight="bold" style={styles.nameText}>
            {user?.firstName} {user?.lastName}
          </AppText>

          <AppText style={styles.emailText}>
            {user?.email}
          </AppText>

        </View>

        {/* TABS */}
        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'personal' && styles.activeTab]}
            onPress={() => setActiveTab('personal')}
          >
            <AppText style={[styles.tabText, activeTab === 'personal' && styles.activeTabText]}>
              Personal
            </AppText>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tab, activeTab === 'license' && styles.activeTab]}
            onPress={() => setActiveTab('license')}
          >
            <AppText style={[styles.tabText, activeTab === 'license' && styles.activeTabText]}>
              License
            </AppText>
          </TouchableOpacity>
        </View>

        <ScrollView
          contentContainerStyle={{ paddingBottom: 0 }}
          showsVerticalScrollIndicator={false}
        >

          {activeTab === 'personal' ? renderPersonalTab() : renderLicenseTab()}

          {/* ACTION BUTTONS */}
          <View style={styles.buttonSection}>

            <TouchableOpacity
              style={styles.primaryButton}
              onPress={() => navigation.navigate('EditProfile')}
            >
              <Feather name="edit" size={18} color="#fff" style={styles.buttonIcon} />
              <AppText style={styles.primaryButtonText}>
                Edit Profile
              </AppText>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.outlineButton}
              onPress={() => navigation.navigate('ChangePassword')}
            >
              <Feather name="lock" size={18} color="#F97316" style={styles.buttonIcon} />
              <AppText style={styles.outlineButtonText}>
                Change Password
              </AppText>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.logoutButton}
              onPress={handleLogout}
            >
              <Feather name="log-out" size={18} color="#DC2626" style={styles.buttonIcon} />
              <AppText style={styles.logoutButtonText}>
                Logout
              </AppText>
            </TouchableOpacity>

          </View>

        </ScrollView>

      </SafeAreaView>
    </View>
  );
}

// Removed duplicate export

const styles = StyleSheet.create({

  topGradient: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 240,
  },

  headerContent: {
    alignItems: "center",
    paddingTop: 20,
    paddingBottom: 30,
  },

  avatarContainer: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 14,
  },

  nameText: {
    fontSize: 22,
    color: "#fff",
    marginBottom: 4,
  },

  emailText: {
    fontSize: 14,
    color: "rgba(255,255,255,0.9)",
  },

  tabs: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    marginTop: -20,
  },

  tab: {
    flex: 1,
    paddingVertical: 14,
    alignItems: "center",
  },

  activeTab: {
    borderBottomWidth: 3,
    borderBottomColor: "#F97316",
  },

  tabText: {
    color: "#6B7280",
    fontSize: 14,
  },

  activeTabText: {
    color: "#F97316",
    fontWeight: "700",
  },

  buttonSection: {
    paddingHorizontal: 20,
    paddingTop: -10,
  },

  primaryButton: {
    backgroundColor: "#F97316",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 14,
    borderRadius: 14,
    marginBottom: 12,
  },

  primaryButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 15,
  },

  outlineButton: {
    borderWidth: 1.5,
    borderColor: "#F97316",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 14,
    borderRadius: 14,
    marginBottom: 14,
  },

  outlineButtonText: {
    color: "#F97316",
    fontWeight: "700",
  },

  logoutButton: {
    borderWidth: 1.5,
    borderColor: "#DC2626",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 14,
    borderRadius: 14,
  },

  logoutButtonText: {
    color: "#DC2626",
    fontWeight: "700",
  },

  buttonIcon: {
    marginRight: 8,
  },
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    backgroundColor: '#007AFF',
    paddingVertical: 40,
    alignItems: 'center',
  },
 

  
 

  
  
  
  scrollView: {
    flex: 1,
  },
  tabContent: {
    flex: 1,
  },
  section: {
    backgroundColor: '#fff',
    marginTop: 16,
    paddingVertical: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  
 
 
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: '#E0E0E0',
  },
  statusApproved: {
    backgroundColor: '#D4EDDA',
  },
  statusPending: {
    backgroundColor: '#FFF3CD',
  },
  statusRejected: {
    backgroundColor: '#F8D7DA',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
  },
  warningText: {
    fontSize: 12,
    color: '#FF3B30',
    paddingHorizontal: 16,
    marginTop: 4,
  },
 
  editProfileButton: {
    backgroundColor: '#007AFF',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 8,
    marginBottom: 12,
  },
  editButton: {
    backgroundColor: '#007AFF',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 8,
    marginHorizontal: 16,
    marginTop: 16,
  },

  editButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  passwordButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#007AFF',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 8,
    marginBottom: 12,
  },
  passwordButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },

  ratingContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 8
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

  cardTitle: {
    fontSize: 15,
    marginBottom: 14,
  },

  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },

  label: {
    flex: 1,
    marginLeft: 8,
    color: "#6B7280",
    fontSize: 13,
  },

  value: {
    fontWeight: "600",
    fontSize: 13,
    color: "#111827",
  },

  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
  },

  ratingText: {
    marginLeft: 6,
    fontWeight: "700",
  },

  reviewText: {
    marginLeft: 6,
    color: "#6B7280",
    fontSize: 12,
  },

  smallButton: {
    marginTop: 12,
    backgroundColor: "#FFF7ED",
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
  },

  smallButtonText: {
    color: "#F97316",
    fontWeight: "700",
  },
});

export default ProfileScreen;
