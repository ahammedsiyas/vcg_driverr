import React, { useState, useEffect, useRef } from 'react';
import { AnimatedRegion } from 'react-native-maps';
import MapView, { Marker, Polyline } from 'react-native-maps';
import * as Location from 'expo-location';
import { startBackgroundTracking, stopBackgroundTracking } from '../../services/backgroundLocation.task';
import Constants from 'expo-constants';
import { sendDriverLocation } from '../../services/location.service';
import { GOOGLE_MAPS_API_KEY } from "../../utils/googleMaps";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Linking, Platform } from "react-native";
import { Feather } from '@expo/vector-icons';
import AppText from "../../components/AppText"; // adjust path if needed
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  ScrollView
} from 'react-native';
import { useSelector } from 'react-redux';
import api from '../../services/api';
import { socket } from '../../services/socket';

const TripTrackingScreen = ({ route, navigation }) => {
  const { tripId } = route.params;
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [eta, setEta] = useState(null);
  const [distanceRemaining, setDistanceRemaining] = useState(null);
  const [routeCoords, setRouteCoords] = useState([]);
  const markerRef = useRef(null);
  const mapRef = useRef(null);
  const lastETAFetch = useRef(0);
  const { token } = useSelector((state) => state.auth);

  // Status flow order
  const statusFlow = [
    { key: 'accepted', label: 'Trip Accepted', completed: false },
    { key: 'going_to_pickup', label: 'Go to Pickup', button: 'Going to Pickup' },
    { key: 'arrived_at_pickup', label: 'Arrived at Pickup', button: 'Arrived at Pickup' },
    { key: 'loading', label: 'Loading', button: 'Start Loading' },
    { key: 'loaded', label: 'Loaded', button: 'Confirm Loaded' },
    { key: 'in_transit', label: 'In Transit', button: 'Start Trip' },
    { key: 'arrived_at_drop', label: 'Arrived at Drop', button: 'Arrived at Drop' },
    { key: 'delivered', label: 'Delivered', button: 'Mark Delivered' },
  ];

  // Live location tracking logic (watchPositionAsync)
  useEffect(() => {
    let subscription;

    const startTracking = async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") return;

      if (Constants.isDevice) {
        await startBackgroundTracking(tripId);
      } else {
        subscription = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.High,
            timeInterval: 7000,
            distanceInterval: 5,
          },
          async (location) => {
            const { latitude, longitude } = location.coords;

            // 1️⃣ Move marker immediately (UI smooth)
            setTrip(prev => ({
              ...prev,
              currentLocation: {
                lat: latitude,
                lng: longitude
              }
            }));

            // 2️⃣ Send to backend (DB save)
            await sendDriverLocation(tripId);
          }
        );
      }
    };

    // 🔵 JOIN SOCKET ROOM
    socket.emit("join-trip", tripId);

    // 🔵 LISTEN FOR REAL-TIME UPDATES (if needed later)
    socket.on("location-update", (data) => {
      setTrip(prev => ({
        ...prev,
        currentLocation: {
          lat: data.latitude,
          lng: data.longitude,
          address: data.address,
          updatedAt: data.updatedAt
        }
      }));
    });

    fetchTripDetails(true);
    startTracking();

    return () => {
      if (subscription) subscription.remove();
      stopBackgroundTracking();

      socket.off("location-update");
    };
  }, []);



  // useEffect(() => {
  //   const interval = setInterval(() => {
  //     fetchTripDetails();
  //   }, 5000);

  //   return () => clearInterval(interval);
  // }, []);


  useEffect(() => {
    if (
      trip?.currentLocation?.lat &&
      trip?.booking?.dropLocation?.lat
    ) {
      const now = Date.now();

      // Only fetch ETA every 20 seconds
      if (now - lastETAFetch.current > 20000) {
        const driverLat = trip.currentLocation.lat;
        const driverLng = trip.currentLocation.lng;
        const dropLat = trip.booking.dropLocation.lat;
        const dropLng = trip.booking.dropLocation.lng;

        fetchETA(driverLat, driverLng, dropLat, dropLng);
        console.log("Fetching new ETA...", fetchETA);
        lastETAFetch.current = now;
      }

      const distance = calculateDistance(
        trip.currentLocation.lat,
        trip.currentLocation.lng,
        trip.booking.dropLocation.lat,
        trip.booking.dropLocation.lng
      );

      if (distance < 0.15 && trip.status === "in_transit") {
        updateStatus("arrived_at_drop");
      }
    }
  }, [trip?.currentLocation]);

  useEffect(() => {
    if (
      markerRef.current &&
      trip?.currentLocation?.lat != null &&
      trip?.currentLocation?.lng != null
    ) {
      markerRef.current.animateMarkerToCoordinate(
        {
          latitude: Number(trip.currentLocation.lat),
          longitude: Number(trip.currentLocation.lng),
        },
        1000
      );
    }
  }, [trip?.currentLocation]);

  useEffect(() => {
    if (
      trip?.currentLocation?.lat != null &&
      trip?.currentLocation?.lng != null &&
      mapRef.current
    ) {
      mapRef.current.animateCamera(
        {
          center: {
            latitude: trip.currentLocation.lat,
            longitude: trip.currentLocation.lng,
          },
          zoom: 15,
        },
        { duration: 1000 }
      );
    }
  }, [trip?.currentLocation]);
  const fetchTripDetails = async (initial = false) => {
    try {
      if (initial) setLoading(true);

      const response = await api.get(`/trips/${tripId}/track`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setTrip(prev => {
        if (!prev) return response.data;

        return {
          ...prev,
          status: response.data.status,
          currentLocation: response.data.currentLocation,
          updatedAt: response.data.updatedAt
        };
      });
      console.log("FULL CURRENT LOCATION:", JSON.stringify(response.data.currentLocation, null, 2));
    } catch (error) {
      console.error('Fetch trip details error:', error);
    } finally {
      if (initial) setLoading(false);
    }
  };


  const fetchETA = async (driverLat, driverLng, dropLat, dropLng) => {
    try {
      const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${driverLat},${driverLng}&destination=${dropLat},${dropLng}&mode=driving&key=${GOOGLE_MAPS_API_KEY}`;

      const response = await fetch(url);
      const data = await response.json();

      console.log("Google Response:", data);

      if (data.status !== "OK") {
        console.log("Google API Error:", data.status);
        return;
      }

      if (data.routes && data.routes.length > 0) {
        const route = data.routes[0];

        const decoded = decodePolyline(route.overview_polyline.points);
        setRouteCoords(decoded);

        const leg = route.legs[0];
        setEta(leg.duration.text);
        setDistanceRemaining(leg.distance.text);
      }
    } catch (err) {
      console.log("ETA fetch error:", err);
    }
  };

  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) *
      Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const decodePolyline = (t) => {
    let points = [];
    let index = 0, lat = 0, lng = 0;

    while (index < t.length) {
      let b, shift = 0, result = 0;
      do {
        b = t.charCodeAt(index++) - 63;
        result |= (b & 0x1f) << shift;
        shift += 5;
      } while (b >= 0x20);
      let dlat = ((result & 1) ? ~(result >> 1) : (result >> 1));
      lat += dlat;

      shift = 0;
      result = 0;
      do {
        b = t.charCodeAt(index++) - 63;
        result |= (b & 0x1f) << shift;
        shift += 5;
      } while (b >= 0x20);
      let dlng = ((result & 1) ? ~(result >> 1) : (result >> 1));
      lng += dlng;

      points.push({
        latitude: lat / 1e5,
        longitude: lng / 1e5,
      });
    }

    return points;
  };

  const updateStatus = async (newStatus) => {
    Alert.alert(
      'Update Status',
      `Confirm: ${statusFlow.find(s => s.key === newStatus)?.label}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: async () => {
            try {
              setUpdating(true);
              await api.put(`/trips/${tripId}/status`,
                { status: newStatus },
                { headers: { Authorization: `Bearer ${token}` } }
              );

              // Refresh trip data
              await fetchTripDetails();

              Alert.alert('Success', 'Status updated successfully!');

              // If delivered, navigate back
              if (newStatus === 'delivered') {
                setTimeout(() => {
                  navigation.navigate('PODUpload', { tripId });
                }, 1500);
              }
            } catch (error) {
              console.error('Update status error:', error);
              Alert.alert('Error', error.response?.data?.message || 'Failed to update status');
            } finally {
              setUpdating(false);
            }
          }
        }
      ]
    );
  };

  const getCurrentStatusIndex = () => {
    if (!trip) return -1;
    return statusFlow.findIndex(s => s.key === trip.status);
  };

  const getNextStatus = () => {
    const currentIndex = getCurrentStatusIndex();
    if (currentIndex === -1 || currentIndex >= statusFlow.length - 1) return null;
    return statusFlow[currentIndex + 1];
  };


  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#7b2ff2" />
      </View>
    );
  }


  if (!trip) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>Trip not found</Text>
      </View>
    );
  }

  const nextStatus = getNextStatus();
  const currentIndex = getCurrentStatusIndex();

  // Map region logic
  let mapRegion = null;
  let markers = [];
  if (trip.currentLocation && trip.currentLocation.lat && trip.currentLocation.lng) {
    mapRegion = {
      latitude: trip.currentLocation.lat,
      longitude: trip.currentLocation.lng,
      latitudeDelta: 0.05,
      longitudeDelta: 0.05,
    };
    markers.push({
      key: 'driver',
      title: 'Driver Location',
      coordinate: {
        latitude: trip.currentLocation.lat,
        longitude: trip.currentLocation.lng,
      },
      pinColor: 'blue',
    });
  }
  // Add pickup marker if available


  // Add drop marker if available

  const openNavigation = () => {
    if (!trip?.booking?.dropLocation?.lat) return;

    const { lat, lng } = trip.booking.dropLocation;

    const url = Platform.select({
      ios: `http://maps.apple.com/?daddr=${lat},${lng}`,
      android: `google.navigation:q=${lat},${lng}`,
    });

    Linking.openURL(url);
  };


  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>

      {/* GRADIENT HEADER */}
      <LinearGradient
        colors={["#F97316", "#F97316"]}
        style={styles.gradientHeader}
      >
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Feather name="arrow-left" size={24} color="#fff" />
        </TouchableOpacity>

        <AppText weight='bold' style={styles.headerTitle}>
          Trip Tracking
        </AppText>

        <View style={{ width: 24 }} />
      </LinearGradient>

      <View style={{ flex: 1 }}>

        {/* MAP */}
        <MapView
          ref={mapRef}
          style={{ flex: 1 }}
          initialRegion={
            mapRegion || {
              latitude: 11.2488,
              longitude: 75.7839,
              latitudeDelta: 0.05,
              longitudeDelta: 0.05,
            }
          }
          showsUserLocation
          showsMyLocationButton
        >
          {trip?.currentLocation?.lat != null &&
            trip?.currentLocation?.lng != null && (
              <Marker.Animated
                ref={markerRef}
                coordinate={{
                  latitude: Number(trip.currentLocation.lat),
                  longitude: Number(trip.currentLocation.lng),
                }}
              />
            )}

          {trip?.booking?.dropLocation?.lat && (
            <Marker
              coordinate={{
                latitude: trip.booking.dropLocation.lat,
                longitude: trip.booking.dropLocation.lng,
              }}
              pinColor="red"
            />
          )}

          {routeCoords.length > 0 && (
            <Polyline
              coordinates={routeCoords}
              strokeWidth={4}
              strokeColor="#F97316"
            />
          )}
        </MapView>

        {/* NAVIGATE BUTTON */}
        <TouchableOpacity
          style={styles.navigateBtn}
          onPress={openNavigation}
        >
          <AppText style={styles.navigateText}>
            Open in Google Maps
          </AppText>
        </TouchableOpacity>

        {/* BOTTOM SHEET */}
        <View style={styles.bottomSheet}>

          <AppText style={styles.statusLabel}>
            CURRENT STATUS
          </AppText>

          <AppText style={styles.statusTitle}>
            {statusFlow.find(s => s.key === trip.status)?.label}
          </AppText>

          {eta && (
            <AppText style={styles.etaText}>
              {eta} • {distanceRemaining}
            </AppText>
          )}

          <View style={styles.routeBlock}>
            <AppText style={styles.routeText}>
              {trip.booking?.pickup}
            </AppText>

            <AppText style={styles.arrow}>↓</AppText>

            <AppText style={styles.routeText}>
              {trip.booking?.drop}
            </AppText>
          </View>

          {nextStatus && (
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => updateStatus(nextStatus.key)}
              disabled={updating}
            >
              {updating ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <AppText style={styles.actionText}>
                  {nextStatus.button}
                </AppText>
              )}
            </TouchableOpacity>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({

  gradientHeader: {

    paddingVertical: 14,
    paddingHorizontal: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#fff",
  },

  closeText: {
    fontSize: 20,
    color: "#fff",

  },

  navigateBtn: {
    position: "absolute",
    right: 20,
    bottom: 280,   // move it higher
    backgroundColor: "#111827",
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 25,
    elevation: 6,
    zIndex: 999,   // VERY IMPORTANT
  },

  navigateText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "600",
  },

  bottomSheet: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    backgroundColor: "#fff",
    padding: 22,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 20,
  },

  statusLabel: {
    fontSize: 12,
    color: "#6B7280",
    marginBottom: 6,
  },

  statusTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
  },

  etaText: {
    marginTop: 6,
    fontSize: 14,
    color: "#F97316",
    fontWeight: "600",
  },

  routeBlock: {
    marginVertical: 18,
  },

  routeText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
  },

  arrow: {
    textAlign: "center",
    fontSize: 16,
    marginVertical: 6,
    color: "#9CA3AF",
  },

  actionButton: {
    backgroundColor: "#F97316",
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
  },

  actionText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },

  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    backgroundColor: '#7b2ff2',
    padding: 24,
    paddingTop: 50,
  },

  currentStatusBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 20,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  currentStatusText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  card: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginVertical: 12,
    padding: 20,
    borderRadius: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 18,
  },
  routeContainer: {
    marginBottom: 18,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  locationIcon: {
    fontSize: 28,
    marginRight: 14,
    marginTop: 2,
  },
  locationInfo: {
    flex: 1,
  },
  locationLabel: {
    fontSize: 12,
    color: '#888',
    marginBottom: 6,
    fontWeight: '500',
  },
  locationText: {
    fontSize: 16,
    color: '#1a1a1a',
    fontWeight: '600',
  },
  driverInfo: {
    paddingTop: 18,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    gap: 12,
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
  },
  timeline: {
    paddingVertical: 8,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  timelineLeft: {
    alignItems: 'center',
    marginRight: 18,
  },
  timelineDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2.5,
    borderColor: '#ddd',
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  timelineDotCompleted: {
    backgroundColor: '#7b2ff2',
    borderColor: '#7b2ff2',
  },
  timelineDotCurrent: {
    borderColor: '#7b2ff2',
    borderWidth: 3,
    backgroundColor: '#f8f9fa',
  },
  checkmark: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  timelineLine: {
    width: 2.5,
    flex: 1,
    backgroundColor: '#ddd',
    marginVertical: 6,
  },
  timelineLineCompleted: {
    backgroundColor: '#7b2ff2',
  },
  timelineContent: {
    flex: 1,
    paddingTop: 4,
  },
  timelineLabel: {
    fontSize: 15,
    color: '#999',
    fontWeight: '500',
  },
  timelineLabelCompleted: {
    color: '#1a1a1a',
    fontWeight: '600',
  },
  timelineLabelCurrent: {
    color: '#7b2ff2',
    fontWeight: '700',
  },
  currentIndicator: {
    fontSize: 12,
    color: '#7b2ff2',
    marginTop: 4,
    fontWeight: '600',
  },
  actionContainer: {
    padding: 18,
    paddingBottom: 28,
  },
  actionButton: {
    backgroundColor: '#7b2ff2',
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: 'center',
  },
  actionButtonDisabled: {
    opacity: 0.6,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  completedContainer: {
    alignItems: 'center',
    padding: 40,
    paddingTop: 60,
  },
  completedIcon: {
    fontSize: 80,
    marginBottom: 20,
  },
  completedText: {
    fontSize: 26,
    fontWeight: '700',
    color: '#32CD32',
  },
  errorText: {
    fontSize: 16,
    color: '#666',
  },
  container: {
    flex: 1,
  },

  bottomSheet: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    backgroundColor: "#fff",
    padding: 20,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 20,
  },

  statusRow: {
    marginBottom: 14,
  },

  statusTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
  },

  etaText: {
    marginTop: 6,
    fontSize: 14,
    color: "#F97316",
    fontWeight: "600",
  },

  routeBlock: {
    marginBottom: 20,
  },

  routeText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#374151",
  },

  arrow: {
    textAlign: "center",
    fontSize: 18,
    marginVertical: 6,
    color: "#9CA3AF",
  },

  actionButton: {
    backgroundColor: "#F97316",
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
  },

  actionText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
});

export default TripTrackingScreen;
