import * as TaskManager from 'expo-task-manager';
import * as Location from 'expo-location';
import api from './api';

const LOCATION_TASK_NAME = 'background-location-task';

TaskManager.defineTask(LOCATION_TASK_NAME, async ({ data, error }) => {
  if (error) {
    console.log('[BackgroundTask] Error:', error);
    return;
  }

  if (data) {
    const { locations } = data;
    const location = locations[0];

    const lat = location.coords.latitude;
    const lng = location.coords.longitude;

    try {
      // 🔥 Reverse geocode inside background task
      const geo = await Location.reverseGeocodeAsync({
        latitude: lat,
        longitude: lng,
      });

      let address = null;

      if (geo && geo.length > 0) {
        const place = geo[0];
        address = `${place.name || ''}, ${place.city || ''}, ${place.region || ''}`;
      }

      await api.post(`/trips/${global.activeTripId}/location`, {
        lat,
        lng,
        address, // ✅ NOW address is sent
      });

      console.log('[BackgroundTask] Location + address sent');
    } catch (err) {
      console.log('[BackgroundTask] Failed sending location:', err.message);
    }
  }
});

export const stopBackgroundTracking = async () => {
  const isRunning = await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK_NAME);

  if (isRunning) {
    await Location.stopLocationUpdatesAsync(LOCATION_TASK_NAME);
    console.log('[BackgroundTask] Stopped');
  }
};