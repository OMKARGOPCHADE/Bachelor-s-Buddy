import React, { useState, useMemo, useEffect } from 'react';
import ServiceCard from '../components/ServiceCard';
import FilterBar from '../components/FilterBar';
import { messServices } from '../data/services';
import { useLocation } from '../context/LocationContext';
import { db } from '../backend/firebase';
import { onValue, ref } from 'firebase/database';

const Mess: React.FC = () => {
  const { selectedLocation } = useLocation();
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    priceRange: [0, 10000],
    rating: 0,
    distance: 10,
    sortBy: 'distance'
  });

  const [remoteServices, setRemoteServices] = useState<any[]>([]);

  useEffect(() => {
    const r = ref(db, 'public/services/mess');
    const unsub = onValue(r, (snap) => {
      const data = snap.val() as Record<string, any> | null;
      const arr = data ? Object.values(data) : [];
      setRemoteServices(arr as any[]);
    });
    return () => unsub();
  }, []);

  const allServices = useMemo(() => {
    // Merge static and remote, prefer remote when same id
    const byId: Record<string, any> = {};
    [...messServices, ...remoteServices].forEach(s => { byId[s.id] = s; });
    return Object.values(byId);
  }, [remoteServices]);

  const filteredAndSortedServices = useMemo(() => {
    let filtered = allServices.filter((service: any) => {
      const matchesSearch =
        service.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        service.owner.toLowerCase().includes(searchTerm.toLowerCase()) ||
        service.tags?.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));

      const price = parseInt(service.price.replace(/[^\d]/g, '')) || 0;
      const matchesPrice =
        price >= filters.priceRange[0] && price <= filters.priceRange[1];

      const matchesRating = (service.rating || 0) >= filters.rating;

      const distance = parseFloat(service.distance.replace(/[^\d.]/g, '')) || 0;
      const matchesDistance = distance <= filters.distance;

      const matchesLocation = service.location
        .toLowerCase()
        .includes(selectedLocation.toLowerCase());

      return (
        matchesSearch &&
        matchesPrice &&
        matchesRating &&
        matchesDistance &&
        matchesLocation
      );
    });

    // Sort services
    filtered.sort((a, b) => {
      switch (filters.sortBy) {
        case 'rating':
          return (b.rating || 0) - (a.rating || 0);
        case 'price':
          const priceA = parseInt(a.price.replace(/[^\d]/g, '')) || 0;
          const priceB = parseInt(b.price.replace(/[^\d]/g, '')) || 0;
          return priceA - priceB;
        case 'reviews':
          return (b.reviews || 0) - (a.reviews || 0);
        case 'distance':
        default:
          const distanceA = parseFloat(a.distance.replace(/[^\d.]/g, '')) || 0;
          const distanceB = parseFloat(b.distance.replace(/[^\d.]/g, '')) || 0;
          return distanceA - distanceB;
      }
    });

    return filtered as any[];
  }, [searchTerm, filters, selectedLocation, allServices]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Page Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Mess Services in {selectedLocation}
          </h1>
          <p className="text-lg text-gray-600 mt-2">
            Find the best home-cooked meals and tiffin services
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <FilterBar
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        onFilterChange={setFilters}
        serviceType="mess services"
      />

      {/* Results */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {filteredAndSortedServices.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-4xl text-gray-400">🍽️</span>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No mess services found
            </h3>
            <p className="text-gray-600 mb-6">
              Try adjusting your search criteria or check other locations
            </p>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-6">
              <p className="text-gray-600">
                Found {filteredAndSortedServices.length} mess service
                {filteredAndSortedServices.length !== 1 ? 's' : ''}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredAndSortedServices.map((service) => (
                <ServiceCard key={service.id} service={service} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Mess;
