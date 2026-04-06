"use client";

import { useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Restaurant } from "@/types/restaurant";

// Fix Leaflet default marker icon issue with bundlers
const defaultIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

L.Marker.prototype.options.icon = defaultIcon;

interface MapViewProps {
  restaurants: Restaurant[];
  onMarkerClick?: (restaurant: Restaurant) => void;
}

function FitBounds({ restaurants }: { restaurants: Restaurant[] }) {
  const map = useMap();

  useEffect(() => {
    if (restaurants.length > 0) {
      const bounds = L.latLngBounds(
        restaurants.map((r) => [r.coordinates.latitude, r.coordinates.longitude])
      );
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [restaurants, map]);

  return null;
}

export default function MapView({ restaurants, onMarkerClick }: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Wait for DOM container to be available before mounting Leaflet
    const frame = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  if (!ready) return <div ref={containerRef} className="h-full w-full" />;

  return (
    <MapContainer
      center={[39.8283, -98.5795]}
      zoom={4}
      className="h-full w-full"
      zoomControl={false}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {restaurants.map((restaurant) => (
        <Marker
          key={restaurant.id}
          position={[restaurant.coordinates.latitude, restaurant.coordinates.longitude]}
          eventHandlers={{
            click: () => onMarkerClick?.(restaurant),
          }}
        >
          <Popup>
            <strong>{restaurant.name}</strong>
            <br />
            ★ {restaurant.rating.toFixed(1)}
            <br />
            {restaurant.address}
          </Popup>
        </Marker>
      ))}
      <FitBounds restaurants={restaurants} />
    </MapContainer>
  );
}
