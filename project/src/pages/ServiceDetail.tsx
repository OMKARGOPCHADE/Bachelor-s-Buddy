import React, { useEffect, useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  Star,
  MapPin,
  Clock,
  Phone,
  Heart,
  Share2,
  MessageCircle,
} from "lucide-react";
import { getAllServices } from "../data/services";
import { db } from "../backend/firebase";
import { onValue, ref } from "firebase/database";
import { useFavorites } from "../context/FavoritesContext";

const ServiceDetail: React.FC = () => {
  const { type, id } = useParams();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const { favorites, toggleFavorite } = useFavorites();

  const [remoteService, setRemoteService] = useState<any | null>(null);

  useEffect(() => {
    if (!type || !id) return;
    const r = ref(db, `public/services/${type}/${id}`);
    const unsub = onValue(r, (snap) => {
      setRemoteService(snap.val());
    });
    return () => unsub();
  }, [type, id]);

  const service = useMemo(() => {
    const local = getAllServices().find((s) => s.id === id && s.type === type);
    return remoteService || local || null;
  }, [remoteService, id, type]);

  if (!service) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">
            Service not found
          </h2>
          <Link to="/" className="text-blue-600 mt-4 inline-block">
            Go back to home
          </Link>
        </div>
      </div>
    );
  }

  const isFavorite = favorites.some((fav) => fav.id === service.id);
  const normalizeDrive = (url: string) => {
    if (!url) return url;
    // Convert common Google Drive share URLs to direct view URL
    // e.g., https://drive.google.com/file/d/FILE_ID/view?usp=sharing -> https://drive.google.com/uc?export=view&id=FILE_ID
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

  const images = (service.images && service.images.length > 0 ? service.images : (service.image ? [service.image] : []))
    .map((u: string) => normalizeDrive(u));

  const getDigits = (s: string) => (s || '').replace(/\D/g, '');
  const buildWhatsAppLink = (preset: string) => {
    const number = getDigits(service.contact || '');
    const text = encodeURIComponent(preset);
    // WhatsApp click-to-chat
    return number ? `https://wa.me/${number}?text=${text}` : `https://wa.me/?text=${text}`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm sticky top-16 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Link
              to={`/${type}`}
              className="flex items-center text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="w-5 h-5 mr-2" /> Back to {type}
            </Link>
            <div className="flex items-center space-x-3">
              <button className="p-2 text-gray-600 hover:text-gray-900 transition-colors">
                <Share2 className="w-5 h-5" />
              </button>
              <button
                onClick={() => toggleFavorite(service)}
                className={`p-2 transition-colors ${
                  isFavorite
                    ? "text-red-500"
                    : "text-gray-600 hover:text-red-500"
                }`}
              >
                <Heart
                  className={`w-5 h-5 ${isFavorite ? "fill-current" : ""}`}
                />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-8">
            {/* Image Gallery */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <div className="relative h-100">
                <img
                  src={images[currentImageIndex]}
                  alt={service.name}
                  className="w-full h-full object-cover"
                />
                {images.length > 1 && (
                  <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
                    {images.map((_, index) => (
                      <button
                        key={index}
                        onClick={() => setCurrentImageIndex(index)}
                        className={`w-3 h-3 rounded-full transition-colors ${
                          index === currentImageIndex
                            ? "bg-white"
                            : "bg-white/50"
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
              {images.length > 1 && (
                <div className="p-4 bg-gray-50 flex space-x-2 overflow-x-auto">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentImageIndex(idx)}
                      className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors ${
                        idx === currentImageIndex
                          ? "border-blue-500"
                          : "border-gray-200"
                      }`}
                    >
                      <img
                        src={img}
                        alt={`${service.name} ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Service Info */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">
                    {service.name}
                  </h1>
                  <p className="text-lg text-gray-600">By {service.owner}</p>
                </div>
                <div className="text-right">
                  <div className="flex items-center space-x-1 mb-1">
                    <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                    <span className="text-lg font-semibold">
                      {service.rating}
                    </span>
                    <span className="text-gray-600">
                      ({service.reviews} reviews)
                    </span>
                  </div>
                  <p className="text-2xl font-bold text-blue-600">
                    {service.price}
                  </p>
                </div>
              </div>
              {service.tags && service.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-6">
                  {service.tags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-sm"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
              <p className="text-gray-700 text-lg leading-relaxed mb-6">
                {service.description}
              </p>
              <div className="mb-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  Facilities & Services
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {service.facilities?.map((fac, idx) => (
                    <div key={idx} className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-gray-700">{fac}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Location & Timings */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 bg-gray-50 rounded-lg">
                <div className="flex items-start space-x-3">
                  <MapPin className="w-5 h-5 text-gray-500 mt-1" />
                  <div>
                    <p className="font-medium text-gray-900">Location</p>
                    <p className="text-gray-600">{service.location}</p>
                    <p className="text-sm text-gray-500">
                      {service.distance} away
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <Clock className="w-5 h-5 text-gray-500 mt-1" />
                  <div>
                    <p className="font-medium text-gray-900">Timings</p>
                    <p className="text-gray-600">{service.timings}</p>
                  </div>
                </div>
              </div>

              {/* Google Map Embed */}
              {/* Google Map Embed */}
              <div className="w-full max-w-4xl mx-auto px-4">
                <div className="aspect-video rounded-lg overflow-hidden shadow-lg">
                  <iframe
                    title={service.name}
                    src={service.embedMapurl}
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    // allowFullScreen=""
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  ></iframe>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-xl shadow-sm p-6 sticky top-32">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">
                Contact & Book
              </h3>
              <div className="space-y-4">
                <a
                  href={buildWhatsAppLink(`Hi ${service.owner || 'there'}, I want to book ${service.name}.`) }
                  target="_blank"
                  rel="noreferrer"
                  className="w-full inline-block text-center bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                >
                  Book Now
                </a>
                <div className="flex space-x-3">
                  <button className="flex-1 border border-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-center space-x-2">
                    <Phone className="w-4 h-4" />
                    <span>Call</span>
                  </button>
                  <a
                    href={buildWhatsAppLink(`Hi ${service.owner || 'there'}, I have a query about ${service.name}.`) }
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 inline-flex items-center justify-center border border-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-50 transition-colors space-x-2"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Chat</span>
                  </a>
                </div>
                <div className="pt-4 border-t">
                  <p className="text-sm text-gray-600 mb-2">Contact Number</p>
                  <p className="font-medium text-gray-900">{service.contact}</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">
                About the Owner
              </h3>
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-teal-500 rounded-full flex items-center justify-center">
                  <span className="text-white font-semibold text-lg">
                    {service.owner.charAt(0)}
                  </span>
                </div>
                <div>
                  <p className="font-medium text-gray-900">{service.owner}</p>
                  <p className="text-sm text-gray-600">Service Provider</p>
                </div>
              </div>
              <p className="text-gray-600 text-sm">
                Experienced service provider committed to quality and customer
                satisfaction.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServiceDetail;
