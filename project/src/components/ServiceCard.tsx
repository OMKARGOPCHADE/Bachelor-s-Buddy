import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Star, Heart, Clock, Phone } from 'lucide-react';
import { useFavorites } from '../context/FavoritesContext';

interface ServiceCardProps {
  service: {
    id: string;
    type: string;
    name: string;
    owner: string;
    image: string;
    rating: number;
    reviews: number;
    distance: string;
    price: string;
    location: string;
    isOpen?: boolean;
    tags?: string[];
  };
}

const ServiceCard: React.FC<ServiceCardProps> = ({ service }) => {
  const { favorites, toggleFavorite } = useFavorites();
  const isFavorite = favorites.some(fav => fav.id === service.id);

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(service);
  };

  const normalizeDrive = (url: string) => {
    if (!url) return url;
    // If user pasted only a Drive file id
    if (/^[A-Za-z0-9_-]{20,}$/.test(url)) {
      return `https://drive.google.com/uc?export=view&id=${url}`;
    }
    const fileMatch = url.match(/drive\.google\.com\/file\/d\/([^/]+)/);
    if (fileMatch && fileMatch[1]) {
      return `https://drive.google.com/uc?export=view&id=${fileMatch[1]}`;
    }
    const openMatch = url.match(/drive\.google\.com\/open\?id=([^&]+)/);
    if (openMatch && openMatch[1]) {
      return `https://drive.google.com/uc?export=view&id=${openMatch[1]}`;
    }
    return url;
  };

  const imageSrc = normalizeDrive(service.image);

  return (
    <Link to={`/service/${service.type}/${service.id}`} className="block">
      <div className="bg-white rounded-xl shadow-sm card-hover overflow-hidden animate-fade-in">
        {/* Image Container */}
        <div className="relative h-48 overflow-hidden">
          <img
            src={imageSrc}
            alt={service.name}
            className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
          />
          
          {/* Favorite Button */}
          <button
            onClick={handleFavoriteClick}
            className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-sm transition-all ${
              isFavorite 
                ? 'bg-red-500 text-white' 
                : 'bg-white/80 text-gray-600 hover:bg-white hover:text-red-500'
            }`}
          >
            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
          </button>

          {/* Status Badge */}
          {service.isOpen !== undefined && (
            <div className={`absolute top-3 left-3 px-2 py-1 rounded-full text-xs font-medium backdrop-blur-sm ${
              service.isOpen 
                ? 'bg-green-500/90 text-white' 
                : 'bg-red-500/90 text-white'
            }`}>
              {service.isOpen ? 'Open' : 'Closed'}
            </div>
          )}

          {/* Price Tag */}
          <div className="absolute bottom-3 left-3 px-3 py-1 bg-white/90 backdrop-blur-sm rounded-full">
            <span className="text-sm font-semibold text-gray-900">{service.price}</span>
          </div>
        </div>

        {/* Content */}
        <div className="p-4">
          {/* Title and Rating */}
          <div className="flex items-start justify-between mb-2">
            <h3 className="text-lg font-semibold text-gray-900 line-clamp-1">
              {service.name}
            </h3>
            <div className="flex items-center space-x-1 ml-2">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              <span className="text-sm font-medium text-gray-900">{service.rating}</span>
              <span className="text-sm text-gray-500">({service.reviews})</span>
            </div>
          </div>

          {/* Owner */}
          <p className="text-sm text-gray-600 mb-3">By {service.owner}</p>

          {/* Tags */}
          {service.tags && service.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-3">
              {service.tags.slice(0, 3).map((tag, index) => (
                <span
                  key={index}
                  className="px-2 py-1 text-xs bg-blue-50 text-blue-600 rounded-full"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Location and Distance */}
          <div className="flex items-center justify-between text-sm text-gray-500">
            <div className="flex items-center space-x-1">
              <MapPin className="w-4 h-4" />
              <span>{service.location}</span>
            </div>
            <span className="font-medium">{service.distance}</span>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center space-x-2 mt-4">
            <button className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-blue-700 transition-colors">
              Book Now
            </button>
            <button className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
              <Phone className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default ServiceCard;