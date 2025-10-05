import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { MapPin, User, Heart } from "lucide-react";
import { useLocation as useLocationContext } from "../context/LocationContext";
import { useFavorites } from "../context/FavoritesContext";
import ServiceCard from "../components/ServiceCard";

const Header: React.FC = () => {
  const location = useLocation();
  const { selectedLocation, setSelectedLocation } = useLocationContext();
  const { favorites } = useFavorites();
  const [isFavoritesOpen, setIsFavoritesOpen] = useState(false);

  const locations = ["Panvel", "Kharghar", "Kamothe"];

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 glass-effect shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-r from-blue-600 to-teal-500 flex items-center justify-center">
                <svg
                  viewBox="0 0 100 100"
                  className="w-6 h-6"
                  xmlns={'./assets/logo.svg'}
                >
                  <text
                    x="48"
                    y="85"
                    fontSize="82"
                    fontWeight="bold"
                    fill="white"
                    transform="rotate(0)"
                  >
                    B
                  </text>
                  <text
                    x="70"
                    y="85"
                    fontSize="82"
                    fontWeight="bold"
                    fill="white"
                    transform="scale(-1,1) translate(-124, 0)"
                  >
                    B
                  </text>
                </svg>
              </div>

              <span className="text-xl font-bold text-gray-800 tracking-tight">
                Bachelor's <span className="text-blue-600">Buddy</span>
              </span>
            </Link>

            {/* Navigation */}
            <nav className="hidden md:flex items-center space-x-8">
              {[
                { to: "/", label: "Home" },
                { to: "/mess", label: "Mess" },
                { to: "/housing", label: "Housing" },
                { to: "/laundry", label: "Laundry" },
                { to: "/salons", label: "Salons" },
              ].map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`text-sm font-medium transition-colors ${
                    location.pathname === item.to
                      ? "text-blue-600"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            {/* Location & Actions */}
            <div className="flex items-center space-x-4">
              {/* Location Selector */}
              <div className="flex items-center space-x-2">
                <MapPin className="w-4 h-4 text-gray-500" />
                <select
                  value={selectedLocation}
                  onChange={(e) => setSelectedLocation(e.target.value)}
                  className="text-sm font-medium text-gray-700 bg-transparent border-none focus:outline-none cursor-pointer"
                >
                  {locations.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>

              {/* ❤️ Favorites Button */}
              <button
                onClick={() => setIsFavoritesOpen(true)}
                className="relative p-2 text-gray-400 hover:text-red-500 transition-colors"
              >
                <Heart className="w-5 h-5" />
                {favorites.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-4 h-4 flex items-center justify-center">
                    {favorites.length}
                  </span>
                )}
              </button>

              {/* Profile */}
              <Link
                to="/login"
                className="flex items-center space-x-2 p-2 text-gray-400 hover:text-gray-500 transition-colors"
              >
                <User className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* ❤️ Favorites Drawer */}
      {isFavoritesOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-end z-50">
          {/* Slide-in animation */}
          <div className="bg-white w-full sm:w-[400px] h-full shadow-lg p-6 relative overflow-y-auto transform transition-transform duration-300 translate-x-0">
            {/* Close button */}
            <button
              onClick={() => setIsFavoritesOpen(false)}
              className="absolute top-4 right-4 text-gray-600 hover:text-gray-800"
            >
              ✕
            </button>

            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
              <Heart className="w-6 h-6 text-red-500 mr-2" /> Your Favorites
            </h2>

            {favorites.length === 0 ? (
              <p className="text-gray-600 text-center py-12">
                No favorites yet. Add some services!
              </p>
            ) : (
              <div className="space-y-4">
                {favorites.map((service) => (
                  <ServiceCard key={service.id} service={service} />
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default Header;
