"use client";

import { useState } from "react";

interface SearchBarProps {
  onSearch: (city: string) => void;
  onClear: () => void;
  isLoading: boolean;
}

export default function SearchBar({ onSearch, onClear, isLoading }: SearchBarProps) {
  const [city, setCity] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (city.trim()) {
      onSearch(city.trim());
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2 md:flex-row">
      <input
        type="text"
        value={city}
        onChange={(e) => setCity(e.target.value)}
        placeholder="Enter a city..."
        className="w-full md:flex-1 px-4 py-2 rounded-lg border border-gray-300 bg-white/90 backdrop-blur-sm text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
      />
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={!city.trim() || isLoading}
          className="flex-1 md:flex-none px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
        >
          {isLoading ? "Searching..." : "Search"}
        </button>
        <button
          type="button"
          onClick={() => {
            setCity("");
            onClear();
          }}
          className="flex-1 md:flex-none px-4 py-2 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300 transition-colors text-sm"
        >
          Clear
        </button>
      </div>
    </form>
  );
}
