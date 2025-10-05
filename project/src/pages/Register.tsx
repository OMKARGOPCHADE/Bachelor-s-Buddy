import React, { useState } from "react";
import {
  User,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  CheckCircle,
  AlertCircle,
  Crown,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

type AccountType = "user" | "owner";
type OwnerType = "pg_owner" | "mess_owner" | "laundry_owner" | "saloon_owner";

interface CreateAccountFormData {
  accountType: AccountType;
  ownerType?: OwnerType;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

interface FormErrors {
  email?: string;
  phone?: string;
  password?: string;
  confirmPassword?: string;
  ownerType?: string;
}

const Register: React.FC = () => {
  const [formData, setFormData] = useState<CreateAccountFormData>({
    accountType: "user",
    ownerType: undefined,
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [acceptTerms, setAcceptTerms] = useState(false);
  const navigate = useNavigate();
  const { registerWithEmail, signInWithGoogle } = useAuth();
  const [submitError, setSubmitError] = useState<string>("");

  const ownerTypeOptions = {
    pg_owner: "PG Owner",
    mess_owner: "Mess Owner",
    laundry_owner: "Laundry Owner",
    saloon_owner: "Saloon Owner",
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    // Owner type validation
    if (formData.accountType === "owner" && !formData.ownerType) {
      newErrors.ownerType = "Please select your business type";
    }

    // Email validation
    if (!formData.email) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    // Phone validation
    if (!formData.phone) {
      newErrors.phone = "Phone number is required";
    } else if (
      !/^\+?[\d\s\-\(\)]{10,}$/.test(formData.phone.replace(/\s/g, ""))
    ) {
      newErrors.phone = "Please enter a valid phone number";
    }

    // Password validation
    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters long";
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) {
      newErrors.password =
        "Password must contain uppercase, lowercase, and number";
    }

    // Confirm password validation
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const getPasswordStrength = (password: string) => {
    let strength = 0;
    if (password.length >= 8) strength += 25;
    if (/(?=.*[a-z])/.test(password)) strength += 25;
    if (/(?=.*[A-Z])/.test(password)) strength += 25;
    if (/(?=.*\d)/.test(password)) strength += 25;

    return strength;
  };

  const getStrengthLabel = (strength: number) => {
    if (strength === 0) return { label: "", color: "" };
    if (strength <= 25) return { label: "Weak", color: "bg-red-500" };
    if (strength <= 50) return { label: "Fair", color: "bg-orange-500" };
    if (strength <= 75) return { label: "Good", color: "bg-yellow-500" };
    return { label: "Strong", color: "bg-green-500" };
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    if (!acceptTerms) {
      alert("Please accept the Terms of Service and Privacy Policy");
      return;
    }

    setIsLoading(true);
    setSubmitError("");

    try {
      await registerWithEmail({
        email: formData.email,
        password: formData.password,
        role: formData.accountType,
        ownerType: formData.accountType === "owner" ? formData.ownerType : undefined,
        phone: formData.phone,
      });
      navigate(formData.accountType === "owner" ? "/ownerdashboard" : "/login", { replace: true });
    } catch (error) {
      const err = error as any;
      const code: string | undefined = err?.code;
      let message = "Failed to create account. Please try again.";
      if (code === 'auth/email-already-in-use') message = 'Email already in use. Try logging in.';
      else if (code === 'auth/phone-already-in-use') message = 'Phone number already in use on another account.';
      else if (code === 'auth/invalid-email') message = 'Invalid email address.';
      else if (code === 'auth/operation-not-allowed') message = 'Email/password sign-in is disabled in Firebase Console.';
      else if (code === 'auth/weak-password') message = 'Password is too weak. Use at least 8 characters with mix of cases and numbers.';
      else if (code === 'auth/network-request-failed') message = 'Network error. Check your internet connection.';
      setSubmitError(message);
      console.error("Account creation failed:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
    setIsGoogleLoading(true);
    setSubmitError("");
    try {
      await signInWithGoogle({
        role: formData.accountType,
        ownerType: formData.accountType === "owner" ? formData.ownerType : undefined,
        phone: formData.phone,
      });
      navigate(formData.accountType === "owner" ? "/ownerdashboard" : "/login", { replace: true });
    } catch (error) {
      const err = error as any;
      const code: string | undefined = err?.code;
      let message = "Google sign-in failed. Please try again.";
      if (code === 'auth/popup-closed-by-user') message = 'Popup closed before completing sign-in.';
      else if (code === 'auth/cancelled-popup-request') message = 'Another sign-in attempt is in progress.';
      else if (code === 'auth/account-exists-with-different-credential') message = 'Account exists with different sign-in method.';
      setSubmitError(message);
      console.error("Google sign-up failed:", err);
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleInputChange = (
    field: keyof CreateAccountFormData,
    value: string | AccountType | OwnerType
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleAccountTypeChange = (type: AccountType) => {
    setFormData((prev) => ({
      ...prev,
      accountType: type,
      ownerType: type === "user" ? undefined : prev.ownerType,
    }));
    if (errors.ownerType && type === "user") {
      setErrors((prev) => ({ ...prev, ownerType: undefined }));
    }
  };

  const passwordStrength = getPasswordStrength(formData.password);
  const strengthInfo = getStrengthLabel(passwordStrength);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-full mb-4 shadow-lg">
            <User className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Create Account
          </h1>
          <p className="text-gray-600">Join us as a user or business owner</p>
        </div>

        {/* Registration Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
          <div className="space-y-6">
            {submitError && (
              <div className="p-3 rounded-lg bg-red-50 text-red-700 border border-red-200 text-sm">
                {submitError}
              </div>
            )}
            {/* Account Type Selection */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                I want to create an account as
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div
                  onClick={() => handleAccountTypeChange("user")}
                  className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 ${
                    formData.accountType === "user"
                      ? "border-blue-500 bg-blue-50 shadow-md transform scale-105"
                      : "border-gray-200 hover:border-blue-300 hover:bg-blue-25 hover:shadow-sm"
                  }`}
                >
                  <User
                    className={`w-6 h-6 mx-auto mb-2 ${
                      formData.accountType === "user"
                        ? "text-blue-600"
                        : "text-gray-500"
                    }`}
                  />
                  <div
                    className={`text-sm font-medium text-center ${
                      formData.accountType === "user"
                        ? "text-blue-700"
                        : "text-gray-600"
                    }`}
                  >
                    User
                  </div>
                  <div className="text-xs text-gray-500 text-center mt-1">
                    Find services & book
                  </div>
                </div>

                <div
                  onClick={() => handleAccountTypeChange("owner")}
                  className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 ${
                    formData.accountType === "owner"
                      ? "border-blue-500 bg-blue-50 shadow-md transform scale-105"
                      : "border-gray-200 hover:border-blue-300 hover:bg-blue-25 hover:shadow-sm"
                  }`}
                >
                  <Crown
                    className={`w-6 h-6 mx-auto mb-2 ${
                      formData.accountType === "owner"
                        ? "text-blue-600"
                        : "text-gray-500"
                    }`}
                  />
                  <div
                    className={`text-sm font-medium text-center ${
                      formData.accountType === "owner"
                        ? "text-blue-700"
                        : "text-gray-600"
                    }`}
                  >
                    Owner
                  </div>
                  <div className="text-xs text-gray-500 text-center mt-1">
                    List your business
                  </div>
                </div>
              </div>
            </div>

            {/* Owner Type Selection */}
            {formData.accountType === "owner" && (
              <div>
                <label
                  htmlFor="ownerType"
                  className="block text-sm font-semibold text-gray-700 mb-2"
                >
                  What type of business do you own? *
                </label>
                <div className="relative">
                  <select
                    id="ownerType"
                    value={formData.ownerType || ""}
                    onChange={(e) =>
                      handleInputChange(
                        "ownerType",
                        e.target.value as OwnerType
                      )
                    }
                    className={`w-full px-4 py-3 border rounded-xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all appearance-none bg-white ${
                      errors.ownerType
                        ? "border-red-400 bg-red-50"
                        : "border-gray-200 focus:bg-white"
                    }`}
                  >
                    <option value="">Select your business type</option>
                    {Object.entries(ownerTypeOptions).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                    <svg
                      className="w-4 h-4 text-gray-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </div>
                  {formData.ownerType && !errors.ownerType && (
                    <CheckCircle className="absolute right-8 top-1/2 transform -translate-y-1/2 text-green-500 w-5 h-5" />
                  )}
                </div>
                {errors.ownerType && (
                  <p className="mt-2 text-sm text-red-600 flex items-center">
                    <AlertCircle className="w-4 h-4 mr-1" />
                    {errors.ownerType}
                  </p>
                )}
              </div>
            )}

            {/* Google Sign Up */}
            <div
              onClick={handleGoogleSignUp}
              className={`w-full flex items-center justify-center py-3 px-4 border-2 border-gray-200 rounded-xl transition-all duration-200 hover:border-blue-300 hover:shadow-sm cursor-pointer ${
                isGoogleLoading ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              {isGoogleLoading ? (
                <div className="flex items-center">
                  <div className="w-5 h-5 border-2 border-blue-300 border-t-blue-600 rounded-full animate-spin mr-3"></div>
                  <span className="text-gray-600 font-medium">
                    Creating account...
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
                    Sign up with Google{" "}
                    {formData.accountType === "owner" ? "Business" : ""}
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
                  Or create {formData.accountType} account with email
                </span>
              </div>
            </div>

            {/* Email Input */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Email Address *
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
                {formData.email && !errors.email && (
                  <CheckCircle className="absolute right-3 top-1/2 transform -translate-y-1/2 text-green-500 w-5 h-5" />
                )}
              </div>
              {errors.email && (
                <p className="mt-2 text-sm text-red-600 flex items-center">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {errors.email}
                </p>
              )}
            </div>

            {/* Phone Number Input */}
            <div>
              <label
                htmlFor="phone"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Phone Number *
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleInputChange("phone", e.target.value)}
                  className={`w-full pl-10 pr-4 py-3 border rounded-xl text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                    errors.phone
                      ? "border-red-400 bg-red-50"
                      : "border-gray-200 focus:bg-white"
                  }`}
                  placeholder="Enter your phone number"
                />
                {formData.phone && !errors.phone && (
                  <CheckCircle className="absolute right-3 top-1/2 transform -translate-y-1/2 text-green-500 w-5 h-5" />
                )}
              </div>
              {errors.phone && (
                <p className="mt-2 text-sm text-red-600 flex items-center">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {errors.phone}
                </p>
              )}
            </div>

            {/* Password Input */}
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Password *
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
                  placeholder="Create a strong password"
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

              {/* Password Strength Indicator */}
              {formData.password && (
                <div className="mt-2">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-gray-600">
                      Password strength
                    </span>
                    {strengthInfo.label && (
                      <span
                        className={`text-xs font-medium ${
                          strengthInfo.color === "bg-red-500"
                            ? "text-red-600"
                            : strengthInfo.color === "bg-orange-500"
                            ? "text-orange-600"
                            : strengthInfo.color === "bg-yellow-500"
                            ? "text-yellow-600"
                            : "text-green-600"
                        }`}
                      >
                        {strengthInfo.label}
                      </span>
                    )}
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all duration-300 ${strengthInfo.color}`}
                      style={{ width: `${passwordStrength}%` }}
                    ></div>
                  </div>
                </div>
              )}

              {errors.password && (
                <p className="mt-2 text-sm text-red-600 flex items-center">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {errors.password}
                </p>
              )}
            </div>

            {/* Confirm Password Input */}
            <div>
              <label
                htmlFor="confirmPassword"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Confirm Password *
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  value={formData.confirmPassword}
                  onChange={(e) =>
                    handleInputChange("confirmPassword", e.target.value)
                  }
                  className={`w-full pl-10 pr-12 py-3 border rounded-xl text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                    errors.confirmPassword
                      ? "border-red-400 bg-red-50"
                      : "border-gray-200 focus:bg-white"
                  }`}
                  placeholder="Confirm your password"
                />
                <div
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </div>
                {formData.confirmPassword &&
                  !errors.confirmPassword &&
                  formData.password === formData.confirmPassword && (
                    <CheckCircle className="absolute right-10 top-1/2 transform -translate-y-1/2 text-green-500 w-5 h-5" />
                  )}
              </div>
              {errors.confirmPassword && (
                <p className="mt-2 text-sm text-red-600 flex items-center">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {errors.confirmPassword}
                </p>
              )}
            </div>

            {/* Terms and Conditions */}
            <div className="flex items-start">
              <input
                id="terms"
                type="checkbox"
                checked={acceptTerms}
                onChange={(e) => setAcceptTerms(e.target.checked)}
                className="w-4 h-4 text-blue-600 bg-white border-gray-300 rounded focus:ring-blue-500 focus:ring-2 mt-0.5"
              />
              <label htmlFor="terms" className="ml-3 text-sm text-gray-600">
                I agree to the{" "}
                <span className="text-blue-600 hover:text-blue-800 cursor-pointer font-medium">
                  Terms of Service
                </span>{" "}
                and{" "}
                <span className="text-blue-600 hover:text-blue-800 cursor-pointer font-medium">
                  Privacy Policy
                </span>
              </label>
            </div>

            {/* Submit Button */}
            <div
              onClick={handleSubmit}
              className={`w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                isLoading || !acceptTerms
                  ? "opacity-50 cursor-not-allowed transform-none"
                  : "cursor-pointer"
              }`}
            >
              {isLoading ? (
                <div className="flex items-center justify-center">
                  <div className="w-5 h-5 border-2 border-white border-opacity-30 border-t-white rounded-full animate-spin mr-2"></div>
                  Creating Account...
                </div>
              ) : (
                `Create ${
                  formData.accountType === "owner" ? "Business" : "User"
                } Account`
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="mt-8 text-center">
            <p className="text-gray-600 text-sm">
              Already have an account?{" "}
              <Link
                to="/login"
                className="text-blue-600 hover:text-blue-800 transition-colors font-semibold"
              >
                Sign in here
              </Link>
            </p>
          </div>
        </div>

        {/* Security Badge */}
        <div className="mt-6 text-center">
          <div className="inline-flex items-center px-4 py-2 bg-white rounded-full shadow-sm border border-gray-100">
            <Lock className="w-4 h-4 text-blue-600 mr-2" />
            <span className="text-xs text-gray-600 font-medium">
              Your data is protected with advanced security
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
