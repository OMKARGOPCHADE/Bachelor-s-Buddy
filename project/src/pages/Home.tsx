import React from 'react';
import { Link } from 'react-router-dom';
import { UtensilsCrossed, Building, Shirt, Scissors, MapPin, TrendingUp, Users } from 'lucide-react';
import ServiceCard from '../components/ServiceCard';
import { useLocation } from '../context/LocationContext';
import { getAllServices } from '../data/services';

const Home: React.FC = () => {
  const { selectedLocation } = useLocation();
  const services = getAllServices();

  const serviceCategories = [
    {
      id: 'mess',
      name: 'Mess Services',
      icon: UtensilsCrossed,
      color: 'from-orange-500 to-red-500',
      path: '/mess',
      description: 'Fresh home-cooked meals'
    },
    {
      id: 'housing',
      name: 'Housing',
      icon: Building,
      color: 'from-blue-500 to-indigo-500',
      path: '/housing',
      description: 'PG & Hostel accommodations'
    },
    {
      id: 'laundry',
      name: 'Laundry',
      icon: Shirt,
      color: 'from-green-500 to-emerald-500',
      path: '/laundry',
      description: 'Professional laundry services'
    },
    {
      id: 'salons',
      name: 'Salons',
      icon: Scissors,
      color: 'from-purple-500 to-pink-500',
      path: '/salons',
      description: 'Grooming & styling services'
    }
  ];

  const featuredServices = services.slice(0, 4);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Bachelor's Buddy in{' '}
              <span className="text-yellow-300">{selectedLocation}</span>
            </h1>
            <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto opacity-90">
              Find the best mess, housing, laundry, and salon services tailored for bachelors
            </p>
            
            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 max-w-md mx-auto mb-8">
              <div className="text-center">
                <div className="text-2xl font-bold">500+</div>
                <div className="text-sm opacity-80">Services</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">10k+</div>
                <div className="text-sm opacity-80">Happy Users</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">4.8</div>
                <div className="text-sm opacity-80">Rating</div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Background decoration */}
        <div className="absolute inset-0 bg-black opacity-10"></div>
        <div className="absolute -bottom-1 left-0 right-0 h-20 bg-gradient-to-t from-blue-50"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Service Categories */}
        <section className="mb-16">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Our Services</h2>
            <p className="text-lg text-gray-600">Everything you need as a bachelor, all in one place</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {serviceCategories.map((category) => {
              const Icon = category.icon;
              return (
                <Link
                  key={category.id}
                  to={category.path}
                  className="group relative p-6 bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-300 card-hover"
                >
                  <div className={`inline-flex p-3 rounded-lg bg-gradient-to-r ${category.color} mb-4`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {category.name}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {category.description}
                  </p>
                  
                  {/* Hover arrow */}
                  <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center">
                      <span className="text-sm">→</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Featured Services */}
        <section className="mb-16">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Featured Services</h2>
              <p className="text-lg text-gray-600">Top-rated services in your area</p>
            </div>
            <Link 
              to="/mess" 
              className="text-blue-600 font-medium hover:text-blue-700 transition-colors"
            >
              View All →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredServices.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        </section>

        {/* Location Info */}
        <section className="bg-white rounded-xl shadow-sm p-8">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
              <MapPin className="w-8 h-8 text-blue-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Serving {selectedLocation} & Nearby Areas
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              We connect bachelors with trusted local service providers in Panvel, Kharghar, and Kamothe. 
              Find everything you need within walking distance.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 bg-green-100 rounded-full mb-4">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Quality Assured</h3>
              <p className="text-gray-600">All services are verified and rated by real users</p>
            </div>
            
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 bg-orange-100 rounded-full mb-4">
                <Users className="w-6 h-6 text-orange-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Community Driven</h3>
              <p className="text-gray-600">Built by bachelors, for bachelors</p>
            </div>
            
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 bg-purple-100 rounded-full mb-4">
                <MapPin className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Local Focus</h3>
              <p className="text-gray-600">Services within your neighborhood</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Home;