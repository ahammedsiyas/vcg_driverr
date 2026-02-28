import api from './api';

export const getAllDriverTrips = async () => {
  const res = await api.get('/trips/driver/all');
  return res.data;
};

export const getAssignedTrips = async () => {
  const res = await api.get('/trips/driver/assigned');
  return res.data;
};
