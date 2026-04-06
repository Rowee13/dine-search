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
      let errorMessage = "Failed to fetch restaurants";
      let errorCode = "";
      try {
        const errorData = await response.json();
        errorMessage = errorData?.error?.description || errorMessage;
        errorCode = errorData?.error?.code || "";
      } catch {
        // Yelp returned non-JSON error
      }

      if (errorCode === "LOCATION_NOT_FOUND") {
        errorMessage =
          "Could not find this location. Yelp covers 32 countries — some regions (e.g., South Korea, China) are not supported.";
      }

      return NextResponse.json(
        { error: errorMessage },
        { status: response.status }
      );
    }

    const data = await response.json();

    const searchCity = city.trim().toLowerCase();

    const restaurants = data.businesses
      .filter(
        (biz: { location: { city: string } }) =>
          biz.location.city.toLowerCase() === searchCity
      )
      .map(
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
