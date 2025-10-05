import React, { useEffect, useState } from "react";
import { User, Shield, Crown, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

type UserRole = "user" | "owner" | "admin";

interface LoginFormData {
  email: string;
  password: string;
  role: UserRole;
}

const LoginPage: React.FC = () => {
  const [formData, setFormData] = useState<LoginFormData>({
    email: "",
    password: "",
    role: "user",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [errors, setErrors] = useState<Partial<LoginFormData>>({});
  const navigate = useNavigate();
  const { signInWithEmail, signInWithGoogle, profile, sendPasswordReset, checkEmailExists } = useAuth();

  useEffect(() => {
    if (profile) {
      navigate(profile.role === 'owner' ? '/ownerdashboard' : '/userdashboard', { replace: true });
    }
  }, [profile, navigate]);

  const roleConfig = {
    user: {
      icon: User,
      label: "User",
      color: "bg-blue-500 hover:bg-blue-600 border-blue-200",
      description: "Standard user access",
    },
    owner: {
      icon: Crown,
      label: "Owner",
      color: "bg-blue-600 hover:bg-blue-700 border-blue-300",
      description: "Business owner privileges",
    },
    admin: {
      icon: Shield,
      label: "Admin",
      color: "bg-blue-700 hover:bg-blue-800 border-blue-400",
      description: "Full system access",
    },
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<LoginFormData> = {};

    if (!formData.email) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Email is invalid";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsLoading(true);

    try {
      await signInWithEmail(formData.email, formData.password);
    } catch (error: any) {
      console.error("Login failed:", error);
      const code = error?.code as string | undefined;
      if (code === 'auth/user-not-found') {
        setErrors((prev) => ({ ...prev, email: "Email not found" }));
      } else if (code === 'auth/invalid-credential' || code === 'auth/wrong-password') {
        setErrors((prev) => ({ ...prev, password: "Incorrect email or password" }));
      } else {
        setErrors((prev) => ({ ...prev, password: "Login failed. Try again." }));
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    try {
      await signInWithGoogle({ role: formData.role });
      // redirect is handled by effect when profile is available
    } catch (error) {
      console.error("Google sign-in failed:", error);
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleForgotPasswordClick = async () => {
    const email = formData.email.trim();
    if (!email) {
      setErrors((prev) => ({ ...prev, email: "Please enter your email first" }));
      return;
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      setErrors((prev) => ({ ...prev, email: "Email is invalid" }));
      return;
    }
    try {
      try {
        const exists = await checkEmailExists(email);
        if (!exists) {
          setErrors((prev) => ({ ...prev, email: "Email not found" }));
          return;
        }
      } catch (e) {
        // If check fails due to network, proceed and let Firebase error surface
      }
      await sendPasswordReset(email);
      alert("Password reset link sent to your email.");
    } catch (e: any) {
      alert("Failed to send reset link. Please try again.");
    }
  };

  const handleInputChange = (field: keyof LoginFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleRoleSelect = (role: UserRole) => {
    setFormData((prev) => ({ ...prev, role }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-full mb-4 shadow-lg">
            <Lock className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Welcome Back
          </h1>
          <p className="text-gray-600">Sign in to your account to continue</p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
          <div className="space-y-6">
            {/* Role Selection */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Select Your Role
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {Object.entries(roleConfig).map(([role, config]) => {
                  const IconComponent = config.icon;
                  const isSelected = formData.role === role;

                  return (
                    <div
                      key={role}
                      onClick={() => handleRoleSelect(role as UserRole)}
                      className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 ${
                        isSelected
                          ? "border-blue-500 bg-blue-50 shadow-md transform scale-105"
                          : "border-gray-200 hover:border-blue-300 hover:bg-blue-25 hover:shadow-sm"
                      }`}
                    >
                      <IconComponent
                        className={`w-6 h-6 mx-auto mb-2 ${
                          isSelected ? "text-blue-600" : "text-gray-500"
                        }`}
                      />
                      <div
                        className={`text-sm font-medium text-center ${
                          isSelected ? "text-blue-700" : "text-gray-600"
                        }`}
                      >
                        {config.label}
                      </div>
                      <div className="text-xs text-gray-500 text-center mt-1">
                        {config.description}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Google Sign In */}
            <div
              onClick={handleGoogleSignIn}
              className={`w-full flex items-center justify-center py-3 px-4 border-2 border-gray-200 rounded-xl transition-all duration-200 hover:border-blue-300 hover:shadow-sm cursor-pointer ${
                isGoogleLoading ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              {isGoogleLoading ? (
                <div className="flex items-center">
                  <div className="w-5 h-5 border-2 border-blue-300 border-t-blue-600 rounded-full animate-spin mr-3"></div>
                  <span className="text-gray-600 font-medium">
                    Signing in...
                  </span>
                </div>
              ) : (
                <div className="flex items-center">
                  <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                  <span className="text-gray-700 font-medium">
                    Continue with Google
                  </span>
                </div>
              )}
            </div>

            {/* Divider */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-white text-gray-500">
                  Or sign in with email
                </span>
              </div>
            </div>

            {/* Email Input */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  className={`w-full pl-10 pr-4 py-3 border rounded-xl text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                    errors.email
                      ? "border-red-400 bg-red-50"
                      : "border-gray-200 focus:bg-white"
                  }`}
                  placeholder="Enter your email address"
                />
              </div>
              {errors.email && (
                <p className="mt-2 text-sm text-red-600">{errors.email}</p>
              )}
            </div>

            {/* Password Input */}
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={(e) =>
                    handleInputChange("password", e.target.value)
                  }
                  className={`w-full pl-10 pr-12 py-3 border rounded-xl text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                    errors.password
                      ? "border-red-400 bg-red-50"
                      : "border-gray-200 focus:bg-white"
                  }`}
                  placeholder="Enter your password"
                />
                <div
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </div>
              </div>
              {errors.password && (
                <p className="mt-2 text-sm text-red-600">{errors.password}</p>
              )}
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  className="w-4 h-4 text-blue-600 bg-white border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                />
                <span className="ml-2 text-sm text-gray-600">Remember me</span>
              </label>
              <div onClick={handleForgotPasswordClick} className="text-sm text-blue-600 hover:text-blue-800 transition-colors cursor-pointer font-medium">
                Forgot password?
              </div>
            </div>

            {/* Submit Button */}
            <div
              onClick={handleSubmit}
              className={`w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                isLoading
                  ? "opacity-50 cursor-not-allowed transform-none"
                  : "cursor-pointer"
              }`}
            >
              {isLoading ? (
                <div className="flex items-center justify-center">
                  <div className="w-5 h-5 border-2 border-white border-opacity-30 border-t-white rounded-full animate-spin mr-2"></div>
                  Signing in...
                </div>
              ) : (
                `Sign in as ${roleConfig[formData.role].label}`
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="mt-8 text-center">
            <p className="text-gray-600 text-sm">
              Don't have an account?{" "}
              <Link
                to="/register"
                className="text-blue-600 hover:text-blue-800 transition-colors font-semibold"
              >
                Create account
              </Link>
            </p>
          </div>
        </div>

        {/* Security Badge */}
        <div className="mt-6 text-center">
          <div className="inline-flex items-center px-4 py-2 bg-white rounded-full shadow-sm border border-gray-100">
            <Lock className="w-4 h-4 text-blue-600 mr-2" />
            <span className="text-xs text-gray-600 font-medium">
              Secured with 256-bit SSL encryption
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
