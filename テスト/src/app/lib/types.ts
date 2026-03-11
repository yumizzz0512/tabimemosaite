export type Trip = {
  id: string;
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  thumbnail?: string;
  itineraries: Itinerary[];
};

export type Location = {
  name: string;
  address?: string;
  placeId?: string;
  lat?: number;
  lng?: number;
  mapUrl?: string;
};

export type Itinerary = {
  id: string;
  date: string;
  time?: string;
  activity: string;
  notes?: string;
  images?: string[];
  location?: Location; // 下位互換性のため残す
  locations?: Location[]; // 複数の場所に対応
};