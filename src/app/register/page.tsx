"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import MasherLogo from '@/components/MasherLogo';
import PasswordStrengthMeter from '@/components/ui/PasswordStrengthMeter';
import { validatePassword, validatePasswordConfirmation } from '@/lib/passwordValidation';
import { ShootingStars } from "@/components/ui/shooting-stars";
import { StarsBackground } from "@/components/ui/stars-background";

export default function SignUpPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const verifiedEmail = searchParams.get("email");
  const isVerified = searchParams.get("verified") === "true";

  /* ───────────────────────── form state ───────────────────────── */
  const [form, setForm] = useState({
    email: verifiedEmail || "",
    username: "",
    first: "",
    last: "",
    password: "",
    confirmPassword: "",
    role: "" as "student" | "grad_student" | "",
  });
  const [status, setStatus] = useState<
    "idle" | "submitting" | "success" | string
  >("idle");
  const [step, setStep] = useState<"email" | "role" | "details">("email");
  const [isVisible, setIsVisible] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const [selectedRole, setSelectedRole] = useState<"student" | "grad_student" | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    setIsVisible(true);
    if (verifiedEmail && isVerified) {
      setForm(prev => ({ ...prev, email: verifiedEmail }));
      setStep("role");
    } else if (verifiedEmail) {
      // If there's an email but it's not verified, stay on email step
      setForm(prev => ({ ...prev, email: verifiedEmail }));
      setStep("email");
    }
  }, [verifiedEmail, isVerified]);

  /* ───────────────────────── handlers ─────────────────────────── */
  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  const handleBackToLogin = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsExiting(true);
    setTimeout(() => {
      router.push('/login');
    }, 500);
  };

  const handleRoleSelect = (role: "student" | "grad_student") => {
    setSelectedRole(role);
    setForm(prev => ({ ...prev, role }));
  };

  const handleRoleContinue = () => {
    if (selectedRole) {
      setStep("details");
    }
  };

  async function handleEmailSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("submitting");
    try {
      console.log("Sending email for verification:", form.email);
      const r = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email }),
      });
      
      const data = await r.json();
      console.log("Response from send-otp:", data);

      if (!r.ok) {
        throw new Error(data.error || "Failed to send verification code");
      }
      
      router.push(`/verify-otp?email=${encodeURIComponent(form.email)}`);
    } catch (err: any) {
      console.error("Error in handleEmailSubmit:", err);
      setStatus(err.message ?? "error");
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    
    // Validate password strength
    try {
      const passwordValidation = await validatePassword(form.password);
      if (!passwordValidation.isValid) {
        setStatus("Password does not meet requirements");
        return;
      }
    } catch (error) {
      console.error('Password validation error:', error);
      setStatus("Error validating password");
      return;
    }

    // Validate password confirmation
    if (!validatePasswordConfirmation(form.password, form.confirmPassword)) {
      setStatus("Passwords do not match");
      return;
    }

    setStatus("submitting");
    try {
      const r = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      
      const data = await r.json();
      console.log("Response from register:", data);

      if (!r.ok) {
        throw new Error(data.error || "Failed to create account");
      }

      setStatus("success");
      setTimeout(() => {
        router.push("/login");
      }, 2000);
    } catch (err: any) {
      console.error("Error in handleSubmit:", err);
      setStatus(err.message ?? "error");
    }
  }

  /* ───────────────────────── UI ──────────────────────────────── */
  const inputCls = "w-full rounded-lg border border-gray-300 p-3 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 outline-none";
  const labelCls = "block text-sm font-medium text-gray-700 mb-1";

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-indigo-600 to-purple-600 p-4 relative overflow-hidden">
      {/* Shooting Stars and Star Background */}
      <ShootingStars 
        minSpeed={15}
        maxSpeed={35}
        minDelay={800}
        maxDelay={3000}
        starColor="#FFFFFF"
        trailColor="#E0E7FF"
        starWidth={8}
        starHeight={1}
      />
      <StarsBackground 
        starDensity={0.0002}
        allStarsTwinkle={true}
        twinkleProbability={0.8}
        minTwinkleSpeed={0.3}
        maxTwinkleSpeed={0.8}
      />
      {/* Registration Box */}
      <div 
        className={`w-full max-w-4xl bg-white rounded-2xl shadow-2xl transition-all duration-500 ease-in-out transform relative ${
          isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
        } ${isExiting ? 'translate-y-4 opacity-0' : ''}`}
      >
        {/* MASHER Logo - Positioned relative to the box */}
        <div className="absolute -top-20 left-1/2 transform -translate-x-1/2 text-white text-center">
          <div className="flex justify-center mb-4">
            <MasherLogo
              width={300}
              height={75}
              badgeWidth={75}
              badgeHeight={37}
              colors={['#FFFFFF', '#E0E7FF']}
            />
          </div>
        </div>
        <div className="p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-3">Create your account</h1>
            <p className="text-gray-600 text-lg">Join our community and start your journey</p>
          </div>

          {/* Progress Steps */}
          <div className="flex items-center justify-center space-x-4 mb-8">
            <div className={`flex items-center ${step === "email" ? "text-indigo-600" : step === "role" || step === "details" ? "text-green-600" : "text-gray-400"}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium border-2 ${
                step === "email" ? "bg-indigo-600 text-white border-indigo-600" : 
                step === "role" || step === "details" ? "bg-green-600 text-white border-green-600" : 
                "bg-gray-200 text-gray-400 border-gray-300"
              }`}>
                {step === "email" ? "1" : "✓"}
              </div>
              <span className="ml-2 text-sm font-medium">Email</span>
            </div>
            <div className={`w-8 h-0.5 ${step === "role" || step === "details" ? "bg-green-600" : "bg-gray-300"}`}></div>
            <div className={`flex items-center ${step === "role" ? "text-indigo-600" : step === "details" ? "text-green-600" : "text-gray-400"}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium border-2 ${
                step === "role" ? "bg-indigo-600 text-white border-indigo-600" : 
                step === "details" ? "bg-green-600 text-white border-green-600" : 
                "bg-gray-200 text-gray-400 border-gray-300"
              }`}>
                {step === "role" ? "2" : step === "details" ? "✓" : "2"}
              </div>
              <span className="ml-2 text-sm font-medium">Role</span>
            </div>
            <div className={`w-8 h-0.5 ${step === "details" ? "bg-green-600" : "bg-gray-300"}`}></div>
            <div className={`flex items-center ${step === "details" ? "text-indigo-600" : "text-gray-400"}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium border-2 ${
                step === "details" ? "bg-indigo-600 text-white border-indigo-600" : 
                "bg-gray-200 text-gray-400 border-gray-300"
              }`}>
                {step === "details" ? "3" : "3"}
              </div>
              <span className="ml-2 text-sm font-medium">Details</span>
            </div>
          </div>

          {step === "email" ? (
            <form onSubmit={handleEmailSubmit} className="space-y-5">
              <div>
                <label htmlFor="email" className={labelCls}>UBC Email</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                      <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                    </svg>
                  </div>
                  <input
                    id="email"
                    className={`${inputCls} pl-10`}
                    name="email"
                    type="email"
                    required
                    placeholder="you@ubc.ca"
                    value={form.email}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={status === "submitting"}
              >
                {status === "submitting" ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Sending verification code...
                  </span>
                ) : (
                  "Continue"
                )}
              </button>
            </form>
          ) : step === "role" ? (
            <div className="space-y-6">
              <div className="text-center">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Choose your student type</h2>
                <p className="text-gray-600">Select the option that best describes your current status</p>
              </div>

              <div className="space-y-4">
                {/* Undergraduate Option */}
                <div 
                  className={`relative p-6 rounded-xl border-2 cursor-pointer transition-all duration-300 transform hover:scale-105 ${
                    selectedRole === "student" 
                      ? "border-indigo-500 bg-indigo-50 shadow-lg" 
                      : "border-gray-200 bg-white hover:border-gray-300 hover:shadow-md"
                  }`}
                  onClick={() => handleRoleSelect("student")}
                >
                  <div className="flex items-center space-x-4">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      selectedRole === "student" ? "bg-indigo-600" : "bg-gray-100"
                    }`}>
                      <svg className={`w-6 h-6 ${selectedRole === "student" ? "text-white" : "text-gray-600"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900">Undergraduate</h3>
                      <p className="text-gray-600 text-sm">Currently pursuing a bachelor's degree</p>
                      <div className="mt-2">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          Undergraduate Student
                        </span>
                      </div>
                    </div>
                    {selectedRole === "student" && (
                      <div className="w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center">
                        <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      </div>
                    )}
                  </div>
                </div>

                {/* Graduate Option */}
                <div 
                  className={`relative p-6 rounded-xl border-2 cursor-pointer transition-all duration-300 transform hover:scale-105 ${
                    selectedRole === "grad_student" 
                      ? "border-indigo-500 bg-indigo-50 shadow-lg" 
                      : "border-gray-200 bg-white hover:border-gray-300 hover:shadow-md"
                  }`}
                  onClick={() => handleRoleSelect("grad_student")}
                >
                  <div className="flex items-center space-x-4">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      selectedRole === "grad_student" ? "bg-indigo-600" : "bg-gray-100"
                    }`}>
                      <svg className={`w-6 h-6 ${selectedRole === "grad_student" ? "text-white" : "text-gray-600"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0V6a2 2 0 012 2v6a2 2 0 01-2 2H8a2 2 0 01-2-2V8a2 2 0 012-2V6" />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900">Graduate</h3>
                      <p className="text-gray-600 text-sm">Pursuing a master's or doctoral degree</p>
                      <div className="mt-2">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                          Graduate Student
                        </span>
                      </div>
                    </div>
                    {selectedRole === "grad_student" && (
                      <div className="w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center">
                        <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <button
                onClick={handleRoleContinue}
                disabled={!selectedRole}
                className="w-full bg-indigo-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Continue
              </button>
            </div>
          ) : (
            <form id="registration-form" onSubmit={handleSubmit} className="grid grid-cols-2 gap-8 relative">
              {/* Left Column - Basic Info */}
              <div className="space-y-5">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label htmlFor="email" className={labelCls}>UBC Email</label>
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                      form.role === "grad_student" ? "bg-purple-100 text-purple-800" : "bg-blue-100 text-blue-800"
                    }`}>
                      {form.role === "grad_student" ? "Graduate Student" : "Undergraduate"}
                    </span>
                  </div>
                  <div className="relative">
                    <div className="absolute top-4 left-3 pointer-events-none">
                      <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                        <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                      </svg>
                    </div>
                    <input
                      id="email"
                      className={`${inputCls} pl-10 bg-gray-50`}
                      name="email"
                      type="email"
                      required
                      value={form.email}
                      disabled
                    />
                    <p className="mt-1 text-xs text-green-600">✓ Email verified</p>
                  </div>
                </div>

                <div>
                  <label htmlFor="username" className={labelCls}>Username</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <input
                      id="username"
                      className={`${inputCls} pl-10`}
                      name="username"
                      required
                      placeholder="Choose a username"
                      value={form.username}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="first" className={labelCls}>First name</label>
                    <input
                      id="first"
                      className={inputCls}
                      name="first"
                      required
                      placeholder="First name"
                      value={form.first}
                      onChange={handleChange}
                    />
                  </div>
                  <div>
                    <label htmlFor="last" className={labelCls}>Last name</label>
                    <input
                      id="last"
                      className={inputCls}
                      name="last"
                      required
                      placeholder="Last name"
                      value={form.last}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </div>

              {/* Vertical Divider */}
              <div className="absolute left-1/2 top-0 bottom-0 w-px bg-gray-300 opacity-70 transform -translate-x-1/2"></div>

              {/* Right Column - Password */}
              <div className="space-y-5">
                <div>
                  <label htmlFor="password" className={labelCls}>Password</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <input
                      id="password"
                      className={`${inputCls} pl-10 pr-10`}
                      name="password"
                      type={showPassword ? "text" : "password"}
                      required
                      placeholder="Create a strong password"
                      value={form.password}
                      onChange={handleChange}
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 right-0 pr-3 flex items-center"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                        </svg>
                      ) : (
                        <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      )}
                    </button>
                  </div>
                  
                  {/* Password Strength Meter */}
                  {form.password && (
                    <div className="mt-3">
                      <PasswordStrengthMeter password={form.password} />
                    </div>
                  )}
                </div>

                <div>
                  <label htmlFor="confirmPassword" className={labelCls}>Confirm Password</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <input
                      id="confirmPassword"
                      className={`${inputCls} pl-10 pr-10`}
                      name="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      required
                      placeholder="Confirm your password"
                      value={form.confirmPassword}
                      onChange={handleChange}
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 right-0 pr-3 flex items-center"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    >
                      {showConfirmPassword ? (
                        <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                        </svg>
                      ) : (
                        <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      )}
                    </button>
                  </div>
                  
                  {/* Password Match Indicator */}
                  {form.confirmPassword && (
                    <div className="mt-2 flex items-center space-x-2">
                      {validatePasswordConfirmation(form.password, form.confirmPassword) ? (
                        <>
                          <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                          <span className="text-xs text-green-600">Passwords match</span>
                        </>
                      ) : (
                        <>
                          <svg className="w-4 h-4 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                          </svg>
                          <span className="text-xs text-red-600">Passwords do not match</span>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </form>
          )}

          {/* Submit Button - Full Width */}
          {step === "details" && (
            <div className="mt-8">
              <button
                type="submit"
                form="registration-form"
                className="w-full bg-indigo-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={status === "submitting"}
              >
                {status === "submitting" ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Creating account...
                  </span>
                ) : (
                  "Create Account"
                )}
              </button>
            </div>
          )}

          {status === "success" && (
            <div className="mt-4 p-4 bg-green-50 rounded-lg">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-green-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-green-800">
                    Account created successfully! You can now sign in.
                  </p>
                </div>
              </div>
            </div>
          )}

          {status !== "idle" && status !== "success" && status !== "submitting" && (
            <div className="mt-4 p-4 bg-red-50 rounded-lg">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-red-800">{status}</p>
                </div>
              </div>
            </div>
          )}

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Already have an account?{" "}
              <button
                onClick={handleBackToLogin}
                className="font-medium text-indigo-600 hover:text-indigo-500 transition-colors duration-200"
              >
                Sign in
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
