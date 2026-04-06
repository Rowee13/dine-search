"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import SearchBar from "@/components/SearchBar";
import RestaurantList from "@/components/RestaurantList";
import RestaurantCard from "@/components/RestaurantCard";
import { Restaurant } from "@/types/restaurant";

const MapView = dynamic(() => import("@/components/MapView"), { ssr: false });

export default function Home() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);

  const handleSearch = async (city: string) => {
    setLoading(true);
    setError(null);
    setRestaurants([]);
    setSelectedRestaurant(null);

    try {
      const response = await fetch(
        `/api/search?city=${encodeURIComponent(city)}`
      );
      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Something went wrong, please try again");
        return;
      }

      if (data.length === 0) {
        setError("No restaurants found for this city");
        return;
      }

      setRestaurants(data);
    } catch {
      setError("Something went wrong, please try again");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden">
      {/* Header — full width */}
      <header className="bg-white shadow-md z-10 px-6 py-3">
        <h1 className="text-2xl font-bold text-gray-900 text-center">DineSearch</h1>
      </header>

      {/* Map area — fills remaining space */}
      <div className="relative flex-1">
        <div className="absolute inset-0 z-0">
          <MapView
            restaurants={restaurants}
            onMarkerClick={(restaurant) => setSelectedRestaurant(restaurant)}
          />
        </div>

        {/* Search bar overlay — top center */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 w-full max-w-xl px-2 md:px-4">
          <div className="bg-white/80 backdrop-blur-md rounded-xl p-3 md:p-4 shadow-lg">
            <SearchBar
              onSearch={handleSearch}
              onClear={() => {
                setRestaurants([]);
                setError(null);
                setSelectedRestaurant(null);
              }}
              isLoading={loading}
            />
            {error && (
              <p className="text-red-600 text-sm mt-2">{error}</p>
            )}
          </div>
        </div>

        {/* Restaurant list overlay — left side (desktop only) */}
        {restaurants.length > 0 && (
          <div className="absolute top-24 left-4 z-10 w-80 hidden md:block">
            <RestaurantList restaurants={restaurants} />
          </div>
        )}

        {/* Selected restaurant card — bottom (mobile only) */}
        {selectedRestaurant && (
          <div className="absolute bottom-4 left-4 right-4 z-10 md:hidden">
            <div className="relative">
              <button
                onClick={() => setSelectedRestaurant(null)}
                className="absolute -top-2 -right-2 bg-white rounded-full w-6 h-6 flex items-center justify-center shadow-md text-gray-500 hover:text-gray-800 text-sm z-20"
              >
                x
              </button>
              <RestaurantCard restaurant={selectedRestaurant} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
