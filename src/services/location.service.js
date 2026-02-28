import api from './api';
import * as Location from 'expo-location';

export const sendDriverLocation = async (tripId) => {
  try {
    let { coords } = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });

    const lat = coords.latitude;
    const lng = coords.longitude;

    // 🔥 Reverse geocode
    const geo = await Location.reverseGeocodeAsync({
      latitude: lat,
      longitude: lng,
    });

    let address = null;

    if (geo && geo.length > 0) {
      const place = geo[0];
      address = `${place.name || ''}, ${place.city || ''}, ${place.region || ''}`;
    }

    console.log("Sending driver location:", { lat, lng, address });
    

    await api.post(`/trips/${tripId}/location`, {
      lat,
      lng,
      address   // ✅ NOW sending address
    });

  } catch (error) {
    console.error('Failed to send driver location:', error.message);
  }
};