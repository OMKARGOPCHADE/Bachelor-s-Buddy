import React, { createContext, useContext, useState } from 'react';

interface Service {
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
}

interface FavoritesContextType {
  favorites: Service[];
  toggleFavorite: (service: Service) => void;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

export const FavoritesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [favorites, setFavorites] = useState<Service[]>([]);

  const toggleFavorite = (service: Service) => {
    setFavorites(prev => {
      const exists = prev.find(fav => fav.id === service.id);
      if (exists) {
        return prev.filter(fav => fav.id !== service.id);
      } else {
        return [...prev, service];
      }
    });
  };

  return (
    <FavoritesContext.Provider value={{ favorites, toggleFavorite }}>
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => {
  const context = useContext(FavoritesContext);
  if (context === undefined) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
};