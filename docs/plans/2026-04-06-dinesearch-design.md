# DineSearch — Design Document

**Date:** 2026-04-06
**Challenge deadline:** 48-72 hours

## Overview

DineSearch is a web application that uses the Yelp Fusion API to fetch and display restaurants for a given city. Users input a city name and see results on a full-screen map with overlaid restaurant cards.

## Tech Stack

| Technology | Purpose |
|-----------|---------|
| Next.js (App Router) | Framework |
| TypeScript | Type safety |
| Tailwind CSS | Styling |
| react-leaflet / leaflet | Map rendering |
| Yelp Fusion API v3 | Restaurant data |

No additional libraries — state managed with `useState`, HTTP via `fetch`.

## Yelp API Setup

1. Go to https://www.yelp.com/developers
2. Sign up or log in
3. Create a new app from the dashboard
4. Copy the API Key
5. Add to `.env.local` as `YELP_API_KEY=your_key_here`

## Architecture

```
Browser (Single Page)
  └── fetch('/api/search?city=...')
        └── Next.js API Route (/api/search)
              └── Yelp Fusion API (GET /v3/businesses/search)
```

- API key lives only in `.env.local` (gitignored), never exposed to client
- API route validates input, calls Yelp, returns only needed fields
- Yelp `radius` parameter set to 8047 meters (~5 miles)
- Yelp `categories` parameter set to `restaurants`

## Project Structure

```
dine-search/
├── app/
│   ├── page.tsx              # Main page — holds state, orchestrates
│   ├── layout.tsx            # Root layout with metadata
│   └── api/
│       └── search/
│           └── route.ts      # GET handler — proxies Yelp API
├── components/
│   ├── SearchBar.tsx          # City input + search button
│   ├── RestaurantList.tsx     # Scrollable card list
│   ├── RestaurantCard.tsx     # Single card display
│   └── MapView.tsx            # Leaflet map with pins
├── types/
│   └── restaurant.ts          # Shared Restaurant interface
├── .env.local                 # YELP_API_KEY (gitignored)
└── .env.example               # Template for required env vars
```

## Data Model

```typescript
interface Restaurant {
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

## Component Design

| Component | Responsibility | State |
|-----------|---------------|-------|
| `page.tsx` | Holds `city`, `restaurants`, `loading`, `error` state; orchestrates fetch | Parent state owner |
| `SearchBar` | Controlled input, calls `onSearch(city)` on submit | Receives callback prop |
| `RestaurantList` | Maps over restaurants, renders cards | Stateless, receives props |
| `RestaurantCard` | Displays name, rating, address, coordinates | Stateless |
| `MapView` | Renders Leaflet map, places markers, fits bounds | Receives restaurants as props |

## UI Layout

- Map is full-screen background (`absolute`, `z-0`)
- Search bar floats top-center with semi-transparent backdrop (`z-10`)
- Restaurant cards float on the left side as a scrollable panel (`z-10`)
- Cards and search bar use backdrop blur + shadow for readability
- Stacks vertically on mobile (search -> map -> list)

## Data Flow

1. User types city name, clicks "Search" or presses Enter
2. `page.tsx` sets `loading: true`, calls `GET /api/search?city=<input>`
3. API route validates input, calls Yelp Fusion with `location`, `radius=8047`, `categories=restaurants`
4. API route extracts needed fields, returns `Restaurant[]` JSON
5. `page.tsx` updates state, `RestaurantList` renders cards, `MapView` places markers and fits bounds

## Error Handling

| Scenario | Handling |
|----------|----------|
| Empty input | Disable search button, don't call API |
| City not found / no results | Show "No restaurants found for this city" |
| Yelp API error (invalid key, rate limit) | API route returns error, UI shows "Something went wrong, please try again" |
| Network failure | Catch fetch error, show error message |

No retry logic, no caching, no debouncing — kept intentionally simple.

## Decisions

- **Single-page with client state** over multi-page or Server Components — simplest architecture, easy to review
- **API Route as proxy** over direct client calls — keeps API key secure, avoids CORS
- **Leaflet** over Google Maps / Mapbox — free, no API key needed
- **No pagination** — Yelp returns up to 20 results by default, sufficient for a clean display
- **Map as background** — visually demonstrates the "within 5-mile radius" requirement
