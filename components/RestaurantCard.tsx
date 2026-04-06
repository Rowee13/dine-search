import { Restaurant } from "@/types/restaurant";

interface RestaurantCardProps {
  restaurant: Restaurant;
}

export default function RestaurantCard({ restaurant }: RestaurantCardProps) {
  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-lg p-2 sm:p-3 lg:p-4 shadow-md">
      <div className="flex justify-between items-start">
        <h3 className="font-semibold text-gray-900 text-sm sm:text-xs lg:text-sm">{restaurant.name}</h3>
        <span className="text-yellow-500 font-medium text-sm sm:text-xs lg:text-sm whitespace-nowrap ml-2">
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
