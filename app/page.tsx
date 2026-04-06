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
    <div className="relative h-screen w-screen overflow-hidden">
      {/* Full-screen map background */}
      <div className="absolute inset-0 z-0">
        <MapView
          restaurants={restaurants}
          onMarkerClick={(restaurant) => setSelectedRestaurant(restaurant)}
        />
      </div>

      {/* Left panel — search bar + restaurant list */}
      <div className="absolute top-4 bottom-4 left-2 sm:left-4 z-10 w-[calc(100%-1rem)] sm:w-64 md:w-72 lg:w-80 max-w-sm flex flex-col gap-2">
        <div className="bg-white/80 backdrop-blur-md rounded-xl p-3 lg:p-4 shadow-lg">
          <h1 className="text-lg lg:text-xl font-bold text-gray-900 mb-2">DineSearch</h1>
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

        {/* Restaurant list — same width, below search bar (tablet + desktop) */}
        {restaurants.length > 0 && (
          <div className="hidden sm:block min-h-0 flex-1 overflow-y-auto">
            <RestaurantList restaurants={restaurants} />
          </div>
        )}
      </div>

      {/* Selected restaurant card — bottom (mobile only) */}
      {selectedRestaurant && (
        <div className="absolute bottom-4 left-4 right-4 z-10 sm:hidden">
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
  );
}
