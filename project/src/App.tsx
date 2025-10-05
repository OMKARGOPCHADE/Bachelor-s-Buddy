import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import BottomNavigation from './components/BottomNavigation';
import Home from './pages/Home';
import Mess from './pages/Mess';
import Housing from './pages/Housing';
import Laundry from './pages/Laundry';
import Salons from './pages/Salons';
import Favorites from './pages/Favorites';
import ServiceDetail from './pages/ServiceDetail';
import Profile from './pages/Profile';
import { LocationProvider } from './context/LocationContext';
import { FavoritesProvider } from './context/FavoritesContext';
import './App.css';
import LoginPage from './pages/LoginPage';
import  Register  from './pages/Register';
import OwnerDashboard from './pages/OwnerDashboard';
import UserDashboard from './pages/UserDashboard';
import { AuthProvider, useAuth } from './context/AuthContext';
import ReactDOM from 'react-dom/client';
import { Navigate } from 'react-router-dom';

const ProtectedRoute: React.FC<{ children: React.ReactElement; role?: 'user'|'owner' }>= ({ children, role }) => {
  const { loading, profile } = useAuth();
  if (loading) return <div className="p-10 text-center">Loading...</div>;
  if (!profile) return <Navigate to="/register" replace />;
  if (role && profile.role !== role) {
    return <Navigate to={profile.role === 'owner' ? '/ownerdashboard' : '/userdashboard'} replace />;
  }
  return children;
};
function App() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  return (
    <AuthProvider>
      <LocationProvider>
        <FavoritesProvider>
          <Router>
          <div className="min-h-screen bg-gray-50">
            {!isMobile && <Header />}
            <main className={`${isMobile ? 'pb-16' : 'pt-16'} min-h-screen`}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/mess" element={<Mess />} />
                <Route path="/housing" element={<Housing />} />
                <Route path="/laundry" element={<Laundry />} />
                <Route path="/salons" element={<Salons />} />
                <Route path="/favorites" element={<Favorites />} />
                <Route path="/service/:type/:id" element={<ServiceDetail />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<Register />} />
                <Route path="/ownerdashboard" element={<ProtectedRoute role="owner"><OwnerDashboard /></ProtectedRoute>} />
                <Route path="/userdashboard" element={<ProtectedRoute role="user"><UserDashboard /></ProtectedRoute>} />
              </Routes>
            </main>
            {isMobile && <BottomNavigation />}
          </div>
          </Router>
        </FavoritesProvider>
      </LocationProvider>
    </AuthProvider>
  );
}

export default App;