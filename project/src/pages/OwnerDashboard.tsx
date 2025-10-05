// OwnerDashboard.tsx - Complete Owner Dashboard Component
import React, { useEffect, useMemo, useState } from 'react';
import { 
  Plus, 
  Edit, 
  Trash2, 
  MapPin, 
  Phone, 
  Mail, 
  Upload, 
  X, 
  Save,
  Eye,
  Star,
  Wifi,
  Car,
  Utensils,
  Tv,
  Wind,
  Droplets,
  Shield,
  Clock,
  Users,
  Crown
} from 'lucide-react';

type OwnerType = 'pg_owner' | 'mess_owner' | 'laundry_owner' | 'saloon_owner';

interface BusinessListing {
  id: string;
  name: string;
  description: string;
  location: string;
  mapUrl: string;
  ownerName?: string;
  contactPhone: string;
  contactEmail: string;
  images: string[];
  amenities: string[];
  price?: string;
  rating: number;
  reviews: number;
  distance: string;
  timings: string;
  isOpen: boolean;
  isActive: boolean;
}

interface FormData extends Omit<BusinessListing, 'id' | 'rating' | 'reviews' | 'isActive'> {}

import { auth, db } from '../backend/firebase';
import { onValue, push, ref, remove, set, update } from 'firebase/database';
import { storage } from '../backend/firebase';
import { getDownloadURL, ref as storageRef, uploadBytes } from 'firebase/storage';
import { useAuth } from '../context/AuthContext';

const OwnerDashboard: React.FC = () => {
  const { firebaseUser, profile, signOutUser, updatePassword, sendPasswordReset, deleteAccount } = useAuth();
  const ownerTypeFromProfile = (profile?.ownerType as OwnerType) || 'pg_owner';
  const [ownerType] = useState<OwnerType>(ownerTypeFromProfile);
  const [listings, setListings] = useState<BusinessListing[]>([]);
  
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<FormData>({
    name: '',
    description: '',
    location: '',
    mapUrl: '',
    ownerName: '',
    contactPhone: '',
    contactEmail: '',
    images: [],
    amenities: [],
    price: '',
    distance: '',
    timings: '',
  });
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error' | '' ; text: string }>({ type: '', text: '' });
  const [showSecurity, setShowSecurity] = useState(false);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPwd, setShowCurrentPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);

  const businessConfig = {
    pg_owner: {
      title: 'PG Accommodations',
      singular: 'PG',
      amenities: ['WiFi', 'AC', 'Meals', 'Parking', 'Laundry', 'Security', '24/7 Water', 'Power Backup'],
      fields: ['price']
    },
    mess_owner: {
      title: 'Mess Services',
      singular: 'Mess',
      amenities: ['Breakfast', 'Lunch', 'Dinner', 'Snacks', 'Pure Veg', 'Non-Veg', 'Home Delivery', 'Tiffin Service'],
      fields: ['price']
    },
    laundry_owner: {
      title: 'Laundry Services',
      singular: 'Laundry',
      amenities: ['Wash & Fold', 'Dry Cleaning', 'Iron & Press', 'Pick & Drop', 'Express Service', 'Stain Removal'],
      fields: ['price']
    },
    saloon_owner: {
      title: 'Saloon Services',
      singular: 'Saloon',
      amenities: ['Hair Cut', 'Hair Wash', 'Beard Trim', 'Facial', 'Massage', 'Hair Color', 'Styling', 'Manicure'],
      fields: ['price']
    }
  };

  const config = businessConfig[ownerType];
  const publicType = useMemo(() => {
    switch (ownerType) {
      case 'pg_owner': return 'housing';
      case 'mess_owner': return 'mess';
      case 'laundry_owner': return 'laundry';
      case 'saloon_owner': return 'salons';
      default: return 'housing';
    }
  }, [ownerType]);
  const amenityIcons: { [key: string]: React.ReactNode } = {
    'WiFi': <Wifi className="w-4 h-4" />,
    'AC': <Wind className="w-4 h-4" />,
    'Meals': <Utensils className="w-4 h-4" />,
    'Parking': <Car className="w-4 h-4" />,
    'Security': <Shield className="w-4 h-4" />,
    '24/7 Water': <Droplets className="w-4 h-4" />,
    'TV': <Tv className="w-4 h-4" />
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      location: '',
      mapUrl: '',
      ownerName: '',
      contactPhone: '',
      contactEmail: '',
      images: [],
      amenities: [],
      price: '',
      distance: '',
      timings: '',
    });
  };

  const handleAddNew = () => {
    resetForm();
    setEditingId(null);
    setShowAddForm(true);
  };

  const handleEdit = (listing: BusinessListing) => {
    setFormData({
      name: listing.name,
      description: listing.description,
      location: listing.location,
      mapUrl: listing.mapUrl,
      ownerName: listing.ownerName || '',
      contactPhone: listing.contactPhone,
      contactEmail: listing.contactEmail,
      images: listing.images,
      amenities: listing.amenities,
      price: listing.price || '',
      distance: listing.distance || '',
      timings: listing.timings || '',
    });
    setEditingId(listing.id);
    setShowAddForm(true);
  };

  const ownerListingsRef = () => ref(db, `owners/${profile?.uid}/listings`);
  const publicListingRefById = (id: string) => ref(db, `public/services/${publicType}/${id}`);
  const displayName = firebaseUser?.displayName || (profile?.email ? profile.email.split('@')[0] : 'Owner');

  useEffect(() => {
    if (!profile?.uid) return;
    const r = ownerListingsRef();
    const unsub = onValue(r, (snap) => {
      const data = snap.val() as Record<string, BusinessListing> | null;
      if (!data) { setListings([]); return; }
      const arr = Object.entries(data).map(([id, v]) => ({ ...v, id }));
      setListings(arr);
    });
    return () => unsub();
  }, [profile?.uid]);

  const handleSave = async () => {
    if (!profile?.uid) return;
    if (editingId) {
      const target = ref(db, `owners/${profile.uid}/listings/${editingId}`);
      await update(target, { ...formData });
      await update(publicListingRefById(editingId), {
        id: editingId,
        type: publicType,
        name: formData.name,
        owner: formData.ownerName || profile.email || 'Owner',
        image: formData.images[0] || '',
        rating: Number.isFinite(Number((formData as any).rating)) ? Number((formData as any).rating) : 0,
        reviews: Number.isFinite(Number((formData as any).reviews)) ? Number((formData as any).reviews) : 0,
        distance: formData.distance || '',
        price: formData.price || '',
        location: formData.location,
        isOpen: (formData as any).isOpen ?? true,
        tags: formData.amenities || [],
        description: formData.description || '',
        facilities: formData.amenities || [],
        timings: formData.timings || '',
        contact: formData.contactPhone || formData.contactEmail || '',
        images: formData.images || [],
        embedMapurl: formData.mapUrl || ''
      });
    } else {
      const target = ownerListingsRef();
      const newRef = push(target);
      const newListing: Omit<BusinessListing, 'id'> = {
        ...formData,
        rating: Number.isFinite(Number((formData as any).rating)) ? Number((formData as any).rating) : 0,
        reviews: Number.isFinite(Number((formData as any).reviews)) ? Number((formData as any).reviews) : 0,
        distance: formData.distance || '',
        timings: formData.timings || '',
        isOpen: (formData as any).isOpen ?? true,
        isActive: true
      } as any;
      await set(newRef, newListing as any);
      const newId = newRef.key as string;
      await set(publicListingRefById(newId), {
        id: newId,
        type: publicType,
        name: formData.name,
        owner: formData.ownerName || profile.email || 'Owner',
        image: formData.images[0] || '',
        rating: Number.isFinite(Number((formData as any).rating)) ? Number((formData as any).rating) : 0,
        reviews: Number.isFinite(Number((formData as any).reviews)) ? Number((formData as any).reviews) : 0,
        distance: formData.distance || '',
        price: formData.price || '',
        location: formData.location,
        isOpen: (formData as any).isOpen ?? true,
        tags: formData.amenities || [],
        description: formData.description || '',
        facilities: formData.amenities || [],
        timings: formData.timings || '',
        contact: formData.contactPhone || formData.contactEmail || '',
        images: formData.images || [],
        embedMapurl: formData.mapUrl || ''
      });
    }
    setShowAddForm(false);
    resetForm();
  };

  const handleDelete = async (id: string) => {
    if (!profile?.uid) return;
    if (window.confirm('Are you sure you want to delete this listing?')) {
      await remove(ref(db, `owners/${profile.uid}/listings/${id}`));
      await remove(publicListingRefById(id));
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length || !profile?.uid) return;
    setUploading(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of files) {
        const path = `owner_uploads/${profile.uid}/${Date.now()}_${file.name}`;
        const sref = storageRef(storage, path);
        await uploadBytes(sref, file);
        const url = await getDownloadURL(sref);
        uploadedUrls.push(url);
      }
      setFormData(prev => ({ ...prev, images: [...prev.images, ...uploadedUrls] }));
    } finally {
      setUploading(false);
    }
  };

  const handleOwnerPasswordChange = async () => {
    setMessage({ type: '', text: '' });
    if (!currentPassword || !newPassword || !confirmPassword) {
      setMessage({ type: 'error', text: 'All password fields are required' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setMessage({ type: 'error', text: 'New passwords do not match' });
      return;
    }
    if (newPassword.length < 6) {
      setMessage({ type: 'error', text: 'Password must be at least 6 characters' });
      return;
    }
    try {
      if (!profile?.email || !auth.currentUser) {
        setMessage({ type: 'error', text: 'Not authenticated. Please log in again.' });
        return;
      }
      const { EmailAuthProvider, reauthenticateWithCredential } = await import('firebase/auth');
      const credential = EmailAuthProvider.credential(profile.email, currentPassword);
      await reauthenticateWithCredential(auth.currentUser, credential);
      await updatePassword(newPassword);
      setMessage({ type: 'success', text: 'Password changed successfully!' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (e: any) {
      const code: string | undefined = e?.code;
      const text = code === 'auth/invalid-credential' || code === 'auth/wrong-password'
        ? 'Current password is incorrect.'
        : code === 'auth/requires-recent-login'
        ? 'Please log out and log in again to change password.'
        : 'Failed to change password. Please try again.';
      setMessage({ type: 'error', text });
    }
  };

  const removeImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const toggleAmenity = (amenity: string) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity]
    }));
  };

  const toggleListingStatus = async (id: string) => {
    const target = listings.find(l => l.id === id);
    if (!profile?.uid || !target) return;
    await update(ref(db, `owners/${profile.uid}/listings/${id}`), { isActive: !target.isActive });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <div className="flex items-center justify-center w-12 h-12 bg-blue-600 rounded-full mr-4">
                <Crown className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">{displayName}</h1>
                <p className="text-gray-600">Manage your {config.title.toLowerCase()}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowSecurity(true)}
                className="px-3 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                Account Security
              </button>
              <button
                onClick={signOutUser}
                className="px-3 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-900"
              >
                Logout
              </button>
              <button
                onClick={handleAddNew}
                className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                <Plus className="w-5 h-5 mr-2" />
                Add New {config.singular}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Message Alert */}
        {message.text && (
          <div className={`mb-4 p-3 rounded-lg flex items-start space-x-2 text-sm ${
            message.type === 'success'
              ? 'bg-green-50 text-green-800 border border-green-200'
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}>
            <span className="flex-1">{message.text}</span>
          </div>
        )}
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
            <div className="flex items-center">
              <div className="bg-blue-100 rounded-lg p-3 mr-4">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Listings</p>
                <p className="text-2xl font-bold text-gray-800">{listings.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
            <div className="flex items-center">
              <div className="bg-green-100 rounded-lg p-3 mr-4">
                <Eye className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Active Listings</p>
                <p className="text-2xl font-bold text-gray-800">
                  {listings.filter(l => l.isActive).length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
            <div className="flex items-center">
              <div className="bg-yellow-100 rounded-lg p-3 mr-4">
                <Star className="w-6 h-6 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Avg Rating</p>
                <p className="text-2xl font-bold text-gray-800">
                  {listings.length > 0 
                    ? (listings.reduce((sum, l) => sum + l.rating, 0) / listings.length).toFixed(1)
                    : '0.0'
                  }
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
            <div className="flex items-center">
              <div className="bg-purple-100 rounded-lg p-3 mr-4">
                <Clock className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Reviews</p>
                <p className="text-2xl font-bold text-gray-800">
                  {listings.reduce((sum, l) => sum + l.reviews, 0)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Listings Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {listings.map((listing) => (
            <div key={listing.id} className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
              {/* Image */}
              <div className="relative h-48 bg-gray-200">
                {listing.images[0] ? (
                  <img
                    src={listing.images[0]}
                    alt={listing.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-400">
                    <Upload className="w-12 h-12" />
                  </div>
                )}
                <div className={`absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-medium ${
                  listing.isActive 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-red-100 text-red-800'
                }`}>
                  {listing.isActive ? 'Active' : 'Inactive'}
                </div>
              </div>

              {/* Content */}
              <div className="p-6">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-lg font-bold text-gray-800">{listing.name}</h3>
                  <div className="flex items-center text-yellow-500">
                    <Star className="w-4 h-4 fill-current" />
                    <span className="text-sm text-gray-600 ml-1">
                      {listing.rating} ({listing.reviews})
                    </span>
                  </div>
                </div>

                <p className="text-gray-600 text-sm mb-3 line-clamp-2">{listing.description}</p>

                <div className="flex items-center text-gray-500 text-sm mb-3">
                  <MapPin className="w-4 h-4 mr-1" />
                  <span className="truncate">{listing.location}</span>
                </div>

                {listing.price && (
                  <div className="text-blue-600 font-semibold text-lg mb-3">{listing.price}</div>
                )}

                {/* Amenities */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {listing.amenities.slice(0, 3).map((amenity) => (
                    <span
                      key={amenity}
                      className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                    >
                      {amenityIcons[amenity] && <span className="mr-1">{amenityIcons[amenity]}</span>}
                      {amenity}
                    </span>
                  ))}
                  {listing.amenities.length > 3 && (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                      +{listing.amenities.length - 3} more
                    </span>
                  )}
                </div>

                {/* Actions */}
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleEdit(listing)}
                    className="flex-1 inline-flex items-center justify-center px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-all duration-200"
                  >
                    <Edit className="w-4 h-4 mr-1" />
                    Edit
                  </button>
                  <button
                    onClick={() => toggleListingStatus(listing.id)}
                    className={`flex-1 inline-flex items-center justify-center px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                      listing.isActive
                        ? 'bg-yellow-100 hover:bg-yellow-200 text-yellow-800'
                        : 'bg-green-100 hover:bg-green-200 text-green-800'
                    }`}
                  >
                    <Eye className="w-4 h-4 mr-1" />
                    {listing.isActive ? 'Hide' : 'Show'}
                  </button>
                  <button
                    onClick={() => handleDelete(listing.id)}
                    className="px-3 py-2 bg-red-100 hover:bg-red-200 text-red-800 text-sm font-medium rounded-lg transition-all duration-200"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {listings.length === 0 && (
          <div className="text-center py-12">
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-12 max-w-md mx-auto">
              <Upload className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-800 mb-2">No listings yet</h3>
              <p className="text-gray-600 mb-6">Start by adding your first {config.singular.toLowerCase()}</p>
              <button
                onClick={handleAddNew}
                className="inline-flex items-center px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                <Plus className="w-5 h-5 mr-2" />
                Add New {config.singular}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Account Security Modal */}
      {showSecurity && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-800">Account Security</h2>
              <button onClick={() => setShowSecurity(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>
            <div className="p-6 space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
                  <div className="relative">
                    <input
                      type={showCurrentPwd ? 'text' : 'password'}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition pr-10"
                      placeholder="Enter current password"
                    />
                    <button type="button" onClick={() => setShowCurrentPwd(!showCurrentPwd)} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500">
                      {showCurrentPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                  <div className="relative">
                    <input
                      type={showNewPwd ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition pr-10"
                      placeholder="Enter new password"
                    />
                    <button type="button" onClick={() => setShowNewPwd(!showNewPwd)} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500">
                      {showNewPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
                  <div className="relative">
                    <input
                      type={showConfirmPwd ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition pr-10"
                      placeholder="Confirm new password"
                    />
                    <button type="button" onClick={() => setShowConfirmPwd(!showConfirmPwd)} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500">
                      {showConfirmPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={handleOwnerPasswordChange}
                  className="flex-1 bg-blue-600 text-white py-2 text-sm rounded-lg hover:bg-blue-700 transition font-semibold shadow-md hover:shadow-lg"
                >
                  Update Password
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (!profile?.email) { setMessage({ type: 'error', text: 'No email found on profile.' }); return; }
                    try { await sendPasswordReset(profile.email); setMessage({ type: 'success', text: 'Password reset link sent to your email!' }); }
                    catch { setMessage({ type: 'error', text: 'Failed to send reset email.' }); }
                  }}
                  className="flex-1 bg-white text-blue-600 border-2 border-blue-600 py-2 text-sm rounded-lg hover:bg-blue-50 transition font-semibold shadow-md hover:shadow-lg"
                >
                  Forgot Password
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (!window.confirm('Are you sure you want to delete your account? This cannot be undone.')) return;
                    try { await deleteAccount(); setMessage({ type: 'success', text: 'Account deleted successfully!' }); setShowSecurity(false); }
                    catch (e:any) { setMessage({ type: 'error', text: e?.code === 'auth/requires-recent-login' ? 'Please re-login and try again.' : 'Failed to delete account.' }); }
                  }}
                  className="flex-1 bg-red-600 text-white py-2 text-sm rounded-lg hover:bg-red-700 transition font-semibold shadow-md hover:shadow-lg"
                >
                  Delete Account
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Form Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-800">
                  {editingId ? 'Edit' : 'Add New'} {config.singular}
                </h2>
                <button
                  onClick={() => setShowAddForm(false)}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X className="w-6 h-6 text-gray-500" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Basic Info */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-800">Basic Information</h3>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      {config.singular} Name *
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder={`Enter ${config.singular.toLowerCase()} name`}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Description *
                    </label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                      rows={4}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Describe your business..."
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Location *
                    </label>
                    <input
                      type="text"
                      value={formData.location}
                      onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter full address"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Owner Name
                    </label>
                    <input
                      type="text"
                      value={formData.ownerName}
                      onChange={(e) => setFormData(prev => ({ ...prev, ownerName: e.target.value }))}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter owner/business name"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Distance (e.g., 1.5 km)</label>
                      <input
                        type="text"
                        value={formData.distance}
                        onChange={(e) => setFormData(prev => ({ ...prev, distance: e.target.value }))}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="e.g., 1.2 km"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Timings</label>
                      <input
                        type="text"
                        value={formData.timings}
                        onChange={(e) => setFormData(prev => ({ ...prev, timings: e.target.value }))}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="e.g., 9:00 AM - 11:00 PM"
                      />
                    </div>
                  </div>

                  {config.fields.includes('price') && (
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Price
                      </label>
                      <input
                        type="text"
                        value={formData.price}
                        onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="e.g., ₹8,000/month"
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Rating (0-5)</label>
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        max="5"
                        value={(formData as any).rating ?? ''}
                        onChange={(e) => setFormData(prev => ({ ...prev, rating: Number(e.target.value) }))}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="4.5"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Reviews</label>
                      <input
                        type="number"
                        min="0"
                        value={(formData as any).reviews ?? ''}
                        onChange={(e) => setFormData(prev => ({ ...prev, reviews: Number(e.target.value) }))}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="10"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Is Open</label>
                      <select
                        value={String((formData as any).isOpen ?? true)}
                        onChange={(e) => setFormData(prev => ({ ...prev, isOpen: e.target.value === 'true' }))}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="true">True</option>
                        <option value="false">False</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Contact Info */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-800">Contact Information</h3>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Phone Number *
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <input
                        type="tel"
                        value={formData.contactPhone}
                        onChange={(e) => setFormData(prev => ({ ...prev, contactPhone: e.target.value }))}
                        className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Enter phone number"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <input
                        type="email"
                        value={formData.contactEmail}
                        onChange={(e) => setFormData(prev => ({ ...prev, contactEmail: e.target.value }))}
                        className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Enter email address"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Map URL
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <input
                        type="url"
                        value={formData.mapUrl}
                        onChange={(e) => setFormData(prev => ({ ...prev, mapUrl: e.target.value }))}
                        className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Google Maps URL"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Amenities */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Amenities & Features</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {config.amenities.map((amenity) => (
                    <label
                      key={amenity}
                      className={`flex items-center p-3 border-2 rounded-xl cursor-pointer transition-all ${
                        formData.amenities.includes(amenity)
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-blue-300'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={formData.amenities.includes(amenity)}
                        onChange={() => toggleAmenity(amenity)}
                        className="sr-only"
                      />
                      <div className="flex items-center">
                        {amenityIcons[amenity] && (
                          <span className="mr-2">{amenityIcons[amenity]}</span>
                        )}
                        <span className="text-sm font-medium">{amenity}</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* Images */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Photos</h3>
                
                <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center mb-4">
                  <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 mb-2">Drag & drop images here or click to browse {uploading ? '(Uploading...)' : ''}</p>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageUpload}
                    className="hidden"
                    id="image-upload"
                  />
                  <label
                    htmlFor="image-upload"
                    className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg cursor-pointer transition-colors"
                  >
                    Choose Images
                  </label>
                </div>

              {/* Alternative: Add image by URL (e.g., Google Drive public link or any CDN) */}
              <div className="flex flex-col sm:flex-row gap-3 mb-4">
                <input
                  type="url"
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                  className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Paste image URL (Google Drive 'Anyone with the link' or any direct URL)"
                />
                <button
                  type="button"
                  onClick={() => {
                    const url = imageUrlInput.trim();
                    if (!url) return;
                    setFormData(prev => ({ ...prev, images: [...prev.images, url] }));
                    setImageUrlInput('');
                  }}
                  className="px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl"
                >
                  Add URL
                </button>
              </div>

                {/* Image Preview */}
                {formData.images.length > 0 && (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {formData.images.map((image, index) => (
                      <div key={index} className="relative">
                        <img
                          src={image}
                          alt={`Upload ${index + 1}`}
                          className="w-full h-24 object-cover rounded-lg"
                        />
                        <button
                          onClick={() => removeImage(index)}
                          className="absolute top-1 right-1 p-1 bg-red-500 hover:bg-red-600 text-white rounded-full transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-gray-200 flex justify-end space-x-4">
              <button
                onClick={() => setShowAddForm(false)}
                className="px-6 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="inline-flex items-center px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
              >
                <Save className="w-4 h-4 mr-2" />
                {editingId ? 'Update' : 'Save'} {config.singular}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OwnerDashboard;