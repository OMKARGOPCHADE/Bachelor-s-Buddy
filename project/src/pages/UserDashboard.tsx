import React, { useEffect, useState } from 'react';
import { User, Lock, LogOut, Trash2, Eye, EyeOff, Check, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { auth } from '../backend/firebase';

export default function UserDashboard() {
  const { firebaseUser, profile, signOutUser, updatePassword, sendPasswordReset, deleteAccount } = useAuth();
  const derivedName = firebaseUser?.displayName || (profile?.email ? profile.email.split('@')[0] : '');
  const [username, setUsername] = useState(derivedName);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPwd, setShowCurrentPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    setUsername(derivedName);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [derivedName]);

  const handlePasswordChange = async () => {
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
      // Re-authenticate with current password to validate it and allow sensitive operation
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

  const handleLogout = async () => {
    await signOutUser();
    setMessage({ type: 'success', text: 'Logged out successfully!' });
  };

  const handleDeleteAccount = async () => {
    try {
      await deleteAccount();
      setMessage({ type: 'success', text: 'Account deleted successfully!' });
      setShowDeleteConfirm(false);
    } catch (e: any) {
      const code: string | undefined = e?.code;
      const text = code === 'auth/requires-recent-login'
        ? 'Please log out and log in again before deleting your account.'
        : 'Failed to delete account. Please try again.';
      setMessage({ type: 'error', text });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 p-3 sm:p-4 md:p-6 flex items-center justify-center">
      <div className="w-full max-w-5xl">
        <div className="bg-white rounded-xl sm:rounded-2xl shadow-xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-4 py-4 sm:px-6 sm:py-5 text-white">
            <div className="flex items-center space-x-2 sm:space-x-3">
              <div className="bg-white/20 p-2 rounded-full flex-shrink-0">
                <User className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg sm:text-xl md:text-2xl font-bold truncate">{username || 'User'}</h1>
                <p className="text-blue-100 text-xs sm:text-sm">Manage your account settings</p>
              </div>
            </div>
          </div>

          <div className="p-4 sm:p-6">
            {/* Message Alert */}
            {message.text && (
              <div className={`mb-4 p-3 rounded-lg flex items-start sm:items-center space-x-2 text-sm ${
                message.type === 'success' 
                  ? 'bg-green-50 text-green-800 border border-green-200' 
                  : 'bg-red-50 text-red-800 border border-red-200'
              }`}>
                <div className="flex-shrink-0 mt-0.5 sm:mt-0">
                  {message.type === 'success' ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                </div>
                <span className="flex-1">{message.text}</span>
              </div>
            )}

            <div className="grid lg:grid-cols-2 gap-4 sm:gap-6">
              {/* Left Column - User Information */}
              <div>
                <h2 className="text-base sm:text-lg md:text-xl font-semibold text-gray-800 mb-3 flex items-center">
                  <User className="mr-2 text-blue-600 w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
                  <span>Account Information</span>
                </h2>
                <div className="bg-blue-50 rounded-lg p-4 border border-blue-200 mb-4">
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1.5">
                        Username
                      </label>
                      <input
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                      />
                    </div>
                    <div>
                      <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1.5">
                        Password
                      </label>
                      <input
                        type="password"
                        value="••••••••"
                        disabled
                        className="w-full px-3 py-2 text-sm bg-gray-100 border border-blue-300 rounded-lg text-gray-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Account Actions */}
                <div className="border-t border-gray-200 pt-4">
                  <h2 className="text-base sm:text-lg md:text-xl font-semibold text-gray-800 mb-3">
                    Account Actions
                  </h2>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={handleLogout}
                      className="flex items-center justify-center space-x-1.5 bg-blue-600 text-white py-2 px-3 text-xs sm:text-sm rounded-lg hover:bg-blue-700 transition font-semibold shadow-md hover:shadow-lg"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Logout</span>
                    </button>

                    <button
                      onClick={() => setShowDeleteConfirm(true)}
                      className="flex items-center justify-center space-x-1.5 bg-red-600 text-white py-2 px-3 text-xs sm:text-sm rounded-lg hover:bg-red-700 transition font-semibold shadow-md hover:shadow-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Column - Change Password */}
              <div>
                <h2 className="text-base sm:text-lg md:text-xl font-semibold text-gray-800 mb-3 flex items-center">
                  <Lock className="mr-2 text-blue-600 w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
                  <span>Change Password</span>
                </h2>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1.5">
                      Current Password
                    </label>
                    <div className="relative">
                      <input
                        type={showCurrentPwd ? "text" : "password"}
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition pr-10"
                        placeholder="Enter current password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowCurrentPwd(!showCurrentPwd)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 p-1"
                      >
                        {showCurrentPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1.5">
                      New Password
                    </label>
                    <div className="relative">
                      <input
                        type={showNewPwd ? "text" : "password"}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition pr-10"
                        placeholder="Enter new password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPwd(!showNewPwd)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 p-1"
                      >
                        {showNewPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1.5">
                      Confirm New Password
                    </label>
                    <div className="relative">
                      <input
                        type={showConfirmPwd ? "text" : "password"}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition pr-10"
                        placeholder="Confirm new password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPwd(!showConfirmPwd)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 p-1"
                      >
                        {showConfirmPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 pt-1">
                    <button
                      type="button"
                      onClick={handlePasswordChange}
                      className="flex-1 bg-blue-600 text-white py-2 text-sm rounded-lg hover:bg-blue-700 transition font-semibold shadow-md hover:shadow-lg"
                    >
                      Update Password
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!profile?.email) { setMessage({ type: 'error', text: 'No email found on profile.' }); return; }
                        try {
                          await sendPasswordReset(profile.email);
                          setMessage({ type: 'success', text: 'Password reset link sent to your email!' });
                        } catch (e) {
                          setMessage({ type: 'error', text: 'Failed to send reset email.' });
                        }
                      }}
                      className="flex-1 bg-white text-blue-600 border-2 border-blue-600 py-2 text-sm rounded-lg hover:bg-blue-50 transition font-semibold shadow-md hover:shadow-lg"
                    >
                      Forgot Password
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Delete Confirmation Modal */}
        {showDeleteConfirm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl">
              <div className="flex items-center space-x-3 text-red-600 mb-4">
                <AlertCircle size={28} />
                <h3 className="text-xl font-bold">Delete Account</h3>
              </div>
              <p className="text-gray-600 mb-6">
                Are you sure you want to delete your account? This action cannot be undone and all your data will be permanently removed.
              </p>
              <div className="flex space-x-3">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 bg-gray-200 text-gray-800 py-3 rounded-lg hover:bg-gray-300 transition font-semibold"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteAccount}
                  className="flex-1 bg-red-600 text-white py-3 rounded-lg hover:bg-red-700 transition font-semibold"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}