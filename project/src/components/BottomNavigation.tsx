import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, UtensilsCrossed, Building, Shirt, Scissors, Heart, User } from 'lucide-react';
import { useFavorites } from '../context/FavoritesContext';
import { useAuth } from '../context/AuthContext';

const BottomNavigation: React.FC = () => {
  const location = useLocation();
  const { favorites } = useFavorites();
  const { profile } = useAuth();

  const profilePath = profile
    ? (profile.role === 'owner' ? '/ownerdashboard' : '/userdashboard')
    : '/register';

  const navItems = [
    { path: '/', icon: Home, label: 'Home' },
    { path: '/mess', icon: UtensilsCrossed, label: 'Mess' },
    { path: '/housing', icon: Building, label: 'Housing' },
    { path: '/laundry', icon: Shirt, label: 'Laundry' },
    { path: '/salons', icon: Scissors, label: 'Salons' },
    { path: '/favorites', icon: Heart, label: 'Likes', badge: favorites.length > 0 ? favorites.length : undefined },
    { path: profilePath, icon: User, label: 'Profile' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
      <div className="grid grid-cols-7 h-16">
        {navItems.map(({ path, icon: Icon, label }) => {
          const isActive = location.pathname === path;
          const item = navItems.find(item => item.path === path);
          return (
            <Link
              key={path}
              to={path}
              className={`relative flex flex-col items-center justify-center space-y-1 transition-colors ${
                isActive 
                  ? 'text-blue-600 bg-blue-50' 
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-xs font-medium">{label}</span>
              {item?.badge && item.badge > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                  {item.badge > 99 ? '99+' : item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNavigation;