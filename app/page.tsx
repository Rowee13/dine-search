"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import SearchBar from "@/components/SearchBar";
import RestaurantList from "@/components/RestaurantList";
import { Restaurant } from "@/types/restaurant";

const MapView = dynamic(() => import("@/components/MapView"), { ssr: false });

export default function Home() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (city: string) => {
    setLoading(true);
    setError(null);
    setRestaurants([]);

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
        <MapView restaurants={restaurants} />
      </div>

      {/* Search bar overlay — top center */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 w-full max-w-xl px-4">
        <div className="bg-white/80 backdrop-blur-md rounded-xl p-4 shadow-lg">
          <h1 className="text-xl font-bold text-gray-900 mb-2">DineSearch</h1>
          <p className="text-gray-600 text-sm mb-3">Find restaurants in any city</p>
          <SearchBar onSearch={handleSearch} isLoading={loading} />
          {error && (
            <p className="text-red-600 text-sm mt-2">{error}</p>
          )}
        </div>
      </div>

      {/* Restaurant list overlay — left side */}
      {restaurants.length > 0 && (
        <div className="absolute top-36 left-4 z-10 w-80">
          <RestaurantList restaurants={restaurants} />
        </div>
      )}
    </div>
  );
}
