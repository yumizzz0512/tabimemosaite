import { Trip } from './types';

const STORAGE_KEY = 'travel-planner-trips';

export const getTrips = (): Trip[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Failed to load trips:', error);
    return [];
  }
};

export const saveTrips = (trips: Trip[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trips));
  } catch (error) {
    console.error('Failed to save trips:', error);
  }
};

export const addTrip = (trip: Trip): void => {
  const trips = getTrips();
  trips.push(trip);
  saveTrips(trips);
};

export const updateTrip = (updatedTrip: Trip): void => {
  const trips = getTrips();
  const index = trips.findIndex(t => t.id === updatedTrip.id);
  if (index !== -1) {
    trips[index] = updatedTrip;
    saveTrips(trips);
  }
};

export const deleteTrip = (id: string): void => {
  const trips = getTrips();
  const filtered = trips.filter(t => t.id !== id);
  saveTrips(filtered);
};
