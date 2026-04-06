# DineSearch Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a single-page Next.js app that searches restaurants via Yelp API and displays them on a full-screen map with overlaid cards.

**Architecture:** Client-side single page with `useState` for state management. A Next.js API route proxies Yelp Fusion API to keep the key server-side. Leaflet renders a full-screen map as background with search bar and restaurant cards overlaid.

**Tech Stack:** Next.js (App Router), TypeScript, Tailwind CSS, react-leaflet, leaflet, Yelp Fusion API v3

---

### Task 1: Scaffold Next.js Project

**Files:**
- Create: `dine-search/` (via `create-next-app`)

**Step 1: Create the Next.js project**

Run from `F:/dev/_dev-practice/_coding-challenge/`:

```bash
npx create-next-app@latest dine-search --typescript --tailwind --eslint --app --src=no --import-alias="@/*" --use-npm
```

Select defaults when prompted. This gives us Next.js + TypeScript + Tailwind + App Router.

**Step 2: Install Leaflet dependencies**

```bash
cd dine-search
npm install leaflet react-leaflet
npm install -D @types/leaflet
```

**Step 3: Create environment files**

Create `.env.example`:
```
YELP_API_KEY=your_yelp_api_key_here
```

Create `.env.local`:
```
YELP_API_KEY=your_yelp_api_key_here
```

Verify `.env.local` is in `.gitignore` (create-next-app includes it by default).

**Step 4: Clean up boilerplate**

Remove default content from `app/page.tsx` — replace with a simple placeholder:

```tsx
export default function Home() {
  return <main>DineSearch</main>;
}
```

Remove default global styles from `app/globals.css` except Tailwind directives:

```css
@import "tailwindcss";
```

**Step 5: Verify it runs**

```bash
npm run dev
```

Visit `http://localhost:3000` — should show "DineSearch".

**Step 6: Commit**

```bash
git init
git add .
git commit -m "chore: scaffold Next.js project with Tailwind and Leaflet"
```

---

### Task 2: Create Shared Types

**Files:**
- Create: `types/restaurant.ts`

**Step 1: Create the Restaurant interface**

```typescript
// types/restaurant.ts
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
```

**Step 2: Commit**

```bash
git add types/restaurant.ts
git commit -m "feat: add Restaurant type definition"
```

---

### Task 3: Build the API Route

**Files:**
- Create: `app/api/search/route.ts`

**Step 1: Implement the route handler**

```typescript
// app/api/search/route.ts
import { NextRequest, NextResponse } from "next/server";

const YELP_API_URL = "https://api.yelp.com/v3/businesses/search";
const RADIUS_METERS = 8047; // ~5 miles

export async function GET(request: NextRequest) {
  const city = request.nextUrl.searchParams.get("city");

  if (!city || city.trim().length === 0) {
    return NextResponse.json(
      { error: "City parameter is required" },
      { status: 400 }
    );
  }

  const apiKey = process.env.YELP_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: "Yelp API key is not configured" },
      { status: 500 }
    );
  }

  try {
    const params = new URLSearchParams({
      location: city.trim(),
      radius: RADIUS_METERS.toString(),
      categories: "restaurants",
      sort_by: "best_match",
      limit: "20",
    });

    const response = await fetch(`${YELP_API_URL}?${params}`, {
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      return NextResponse.json(
        { error: errorData?.error?.description || "Failed to fetch restaurants" },
        { status: response.status }
      );
    }

    const data = await response.json();

    const restaurants = data.businesses.map(
      (biz: {
        id: string;
        name: string;
        rating: number;
        location: { display_address: string[] };
        coordinates: { latitude: number; longitude: number };
      }) => ({
        id: biz.id,
        name: biz.name,
        rating: biz.rating,
        address: biz.location.display_address.join(", "),
        coordinates: {
          latitude: biz.coordinates.latitude,
          longitude: biz.coordinates.longitude,
        },
      })
    );

    return NextResponse.json(restaurants);
  } catch {
    return NextResponse.json(
      { error: "Something went wrong, please try again" },
      { status: 500 }
    );
  }
}
```

**Step 2: Test manually**

```bash
npm run dev
```

Visit: `http://localhost:3000/api/search?city=Seattle`

Expected: JSON array of restaurants (requires valid `YELP_API_KEY` in `.env.local`).

Test error case: `http://localhost:3000/api/search` (no city param)

Expected: `{ "error": "City parameter is required" }` with status 400.

**Step 3: Commit**

```bash
git add app/api/search/route.ts
git commit -m "feat: add API route to proxy Yelp restaurant search"
```

---

### Task 4: Build SearchBar Component

**Files:**
- Create: `components/SearchBar.tsx`

**Step 1: Implement SearchBar**

```tsx
// components/SearchBar.tsx
"use client";

import { useState } from "react";

interface SearchBarProps {
  onSearch: (city: string) => void;
  isLoading: boolean;
}

export default function SearchBar({ onSearch, isLoading }: SearchBarProps) {
  const [city, setCity] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (city.trim()) {
      onSearch(city.trim());
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <input
        type="text"
        value={city}
        onChange={(e) => setCity(e.target.value)}
        placeholder="Enter a city..."
        className="flex-1 px-4 py-2 rounded-lg border border-gray-300 bg-white/90 backdrop-blur-sm text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      <button
        type="submit"
        disabled={!city.trim() || isLoading}
        className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {isLoading ? "Searching..." : "Search"}
      </button>
    </form>
  );
}
```

**Step 2: Commit**

```bash
git add components/SearchBar.tsx
git commit -m "feat: add SearchBar component"
```

---

### Task 5: Build RestaurantCard Component

**Files:**
- Create: `components/RestaurantCard.tsx`

**Step 1: Implement RestaurantCard**

```tsx
// components/RestaurantCard.tsx
import { Restaurant } from "@/types/restaurant";

interface RestaurantCardProps {
  restaurant: Restaurant;
}

export default function RestaurantCard({ restaurant }: RestaurantCardProps) {
  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-lg p-4 shadow-md">
      <div className="flex justify-between items-start">
        <h3 className="font-semibold text-gray-900 text-sm">{restaurant.name}</h3>
        <span className="text-yellow-500 font-medium text-sm whitespace-nowrap ml-2">
          ★ {restaurant.rating.toFixed(1)}
        </span>
      </div>
      <p className="text-gray-600 text-xs mt-1">{restaurant.address}</p>
      <p className="text-gray-400 text-xs mt-1">
        {restaurant.coordinates.latitude.toFixed(4)}, {restaurant.coordinates.longitude.toFixed(4)}
      </p>
    </div>
  );
}
```

**Step 2: Commit**

```bash
git add components/RestaurantCard.tsx
git commit -m "feat: add RestaurantCard component"
```

---

### Task 6: Build RestaurantList Component

**Files:**
- Create: `components/RestaurantList.tsx`

**Step 1: Implement RestaurantList**

```tsx
// components/RestaurantList.tsx
import { Restaurant } from "@/types/restaurant";
import RestaurantCard from "./RestaurantCard";

interface RestaurantListProps {
  restaurants: Restaurant[];
}

export default function RestaurantList({ restaurants }: RestaurantListProps) {
  if (restaurants.length === 0) return null;

  return (
    <div className="flex flex-col gap-3 overflow-y-auto max-h-[calc(100vh-140px)] pr-1">
      {restaurants.map((restaurant) => (
        <RestaurantCard key={restaurant.id} restaurant={restaurant} />
      ))}
    </div>
  );
}
```

**Step 2: Commit**

```bash
git add components/RestaurantList.tsx
git commit -m "feat: add RestaurantList component"
```

---

### Task 7: Build MapView Component

**Files:**
- Create: `components/MapView.tsx`

**Step 1: Implement MapView**

Note: Leaflet requires dynamic import (no SSR) because it accesses `window`. We also need to import Leaflet's CSS.

```tsx
// components/MapView.tsx
"use client";

import { useEffect } from "react";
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

export default function MapView({ restaurants }: MapViewProps) {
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
```

**Step 2: Leaflet requires client-only rendering — create dynamic wrapper**

Since Leaflet accesses `window`, we need to dynamically import MapView in the page. This will be handled in Task 8 when we wire up `page.tsx` using `next/dynamic` with `ssr: false`.

**Step 3: Commit**

```bash
git add components/MapView.tsx
git commit -m "feat: add MapView component with Leaflet"
```

---

### Task 8: Wire Up the Main Page

**Files:**
- Modify: `app/page.tsx`

**Step 1: Implement the main page**

```tsx
// app/page.tsx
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
```

**Step 2: Update layout metadata**

In `app/layout.tsx`, update the metadata:

```tsx
export const metadata: Metadata = {
  title: "DineSearch",
  description: "Find restaurants in any city",
};
```

**Step 3: Verify the full app works**

```bash
npm run dev
```

1. Visit `http://localhost:3000`
2. Should see map background with search bar overlay
3. Type a city (e.g., "Seattle") and click Search
4. Should see restaurant cards on the left + pins on the map
5. Test empty search — button should be disabled
6. Test invalid city — should show error message

**Step 4: Commit**

```bash
git add app/page.tsx app/layout.tsx
git commit -m "feat: wire up main page with map background and overlaid UI"
```

---

### Task 9: Polish & Final Touches

**Files:**
- Modify: `app/globals.css` (if needed)
- Create: `.env.example`
- Modify: `README.md`

**Step 1: Ensure Leaflet CSS renders correctly**

Verify the map fills the full viewport. If there are sizing issues, ensure `app/globals.css` includes:

```css
@import "tailwindcss";

html,
body {
  height: 100%;
  margin: 0;
  padding: 0;
}
```

**Step 2: Create .env.example**

```
YELP_API_KEY=your_yelp_api_key_here
```

**Step 3: Write README**

```markdown
# DineSearch

A web application that uses the Yelp API to find and display restaurants for any city on an interactive map.

## Yelp API Setup

1. Go to [https://www.yelp.com/developers](https://www.yelp.com/developers)
2. Sign up or log in
3. Click "Create New App" from the dashboard
4. Fill in the required fields (app name, description, etc.)
5. After creation, copy the **API Key** from your app's page
6. Create a `.env.local` file in the project root:
   ```
   YELP_API_KEY=your_api_key_here
   ```

## Getting Started

### Prerequisites
- Node.js 18+
- npm

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Build

```bash
npm run build
npm start
```

## Tech Stack

- **Next.js** (App Router) — Framework
- **TypeScript** — Type safety
- **Tailwind CSS** — Styling
- **Leaflet / react-leaflet** — Interactive map
- **Yelp Fusion API v3** — Restaurant data

## How It Works

1. User enters a city name and clicks Search
2. The app calls a Next.js API route (`/api/search`) which proxies the Yelp Fusion API
3. Results (up to 20 restaurants within a 5-mile radius) are displayed as cards overlaid on a full-screen map
4. Each restaurant shows: name, rating, address, and coordinates
5. Map pins mark each restaurant's location with popups showing details
```

**Step 4: Final check — run lint and build**

```bash
npm run lint
npm run build
```

Fix any lint or build errors.

**Step 5: Commit**

```bash
git add .
git commit -m "chore: add README, env example, and final polish"
```

---

## Summary

| Task | Description | Est. Time |
|------|------------|-----------|
| 1 | Scaffold Next.js project | 5 min |
| 2 | Create shared types | 2 min |
| 3 | Build API route | 10 min |
| 4 | Build SearchBar component | 5 min |
| 5 | Build RestaurantCard component | 5 min |
| 6 | Build RestaurantList component | 3 min |
| 7 | Build MapView component | 10 min |
| 8 | Wire up main page | 10 min |
| 9 | Polish & final touches | 10 min |
| **Total** | | **~60 min** |
