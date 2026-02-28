import React from 'react';
import { View, Button, StyleSheet } from 'react-native';
import { io } from 'socket.io-client';

const socket = io('http://54.174.219.57:5000');

const statuses = [
  'going_to_pickup',
  'arrived_at_pickup',
  'loading',
  'loaded',
  'in_transit',
  'arrived_at_drop',
  'delivered',
  'completed'
];

export default function TripStatusUpdateScreen({ route }) {
  const { tripId, bookingId } = route.params;

  const updateStatus = (status) => {
    socket.emit('join-booking', bookingId);
    socket.emit('trip-status-update', { tripId, status });
  };

  return (
    <View style={styles.container}>
      {statuses.map((status) => (
        <Button key={status} title={status.replace(/_/g, ' ')} onPress={() => updateStatus(status)} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
});
