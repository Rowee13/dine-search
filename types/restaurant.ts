export interface Restaurant {
  id: string;
  name: string;
  rating: number;
  address: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
}
