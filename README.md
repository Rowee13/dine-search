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
