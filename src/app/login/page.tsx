'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import VerifyOTPPopup from './verify-otp-popup';
import MasherLogo from '@/components/MasherLogo';

export default function LoginPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    emailOrUsername: '',
    password: '',
    rememberMe: false
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showOTPPopup, setShowOTPPopup] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Trigger slide-in animation after component mounts
    requestAnimationFrame(() => {
    setIsVisible(true);
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 403 && data.error === 'Please verify your email before logging in') {
          // Send OTP before showing popup
          try {
            const otpResponse = await fetch('/api/auth/send-otp', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ 
                email: formData.emailOrUsername,
                isVerification: true 
              }),
            });

            if (!otpResponse.ok) {
              throw new Error('Failed to send OTP');
            }

            setShowOTPPopup(true);
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to send OTP');
          }
        } else {
          throw new Error(data.error || 'Login failed');
        }
        return;
      }

      // Store token in localStorage
      localStorage.setItem('token', data.token);
      
      // Store user data in localStorage
      localStorage.setItem('user', JSON.stringify(data.user));

      // Clear session storage to ensure fresh animations on first visit
      console.log('=== LOGIN PROCESS - CLEARING SESSION STORAGE ===');
      console.log('Before clearing - sessionStorage:', {
        hasVisitedInstructor: sessionStorage.getItem('hasVisitedInstructor'),
        hasVisitedDashboard: sessionStorage.getItem('hasVisitedDashboard')
      });
      
      sessionStorage.removeItem('hasVisitedInstructor');
      sessionStorage.removeItem('hasVisitedDashboard');
      
      console.log('After clearing - sessionStorage:', {
        hasVisitedInstructor: sessionStorage.getItem('hasVisitedInstructor'),
        hasVisitedDashboard: sessionStorage.getItem('hasVisitedDashboard')
      });
      console.log('Login: Session storage cleared for fresh animations');

      console.log('Login - User roles for redirect:', data.user.roles);
      
      // Redirect based on user roles
      if (data.user.roles?.includes('admin') || data.user.roles?.includes('super_admin')) {
        console.log('Login - Redirecting admin to /admin');
        router.push('/admin');
      } else if (data.user.roles?.includes('instructor')) {
        console.log('Login - Redirecting instructor to /instructor');
        router.push('/instructor');
      } else if (data.user.roles?.includes('ta_scheduler')) {
        console.log('Login - Redirecting scheduler to /ta-scheduler');
        router.push('/ta-scheduler');
      } else {
        console.log('Login - Redirecting to /dashboard (default)');
        router.push('/dashboard');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOTPVerify = async (otp: string) => {
    try {
      const response = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.emailOrUsername,
          otp,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Verification failed');
      }

      // If verification successful, try login again
      await handleSubmit(new Event('submit') as any);
    } catch (err) {
      throw err;
    }
  };

  const handleLogout = async () => {
    try {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.emailOrUsername,
        }),
      });

      if (!response.ok) {
        throw new Error('Logout failed');
      }

      // Clear local storage
      localStorage.removeItem('token');
      localStorage.removeItem('user');

      // Redirect to login page
      router.push('/login');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleForgotPassword = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsExiting(true);
    // Wait for animation to complete before navigating
    setTimeout(() => {
      router.push('/forgot-password');
    }, 700);
  };

  return (
    <div className="min-h-screen flex">
      {/* Left side - Form */}
      <div 
        className={`flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 bg-white transition-transform duration-500 ease-in-out ${
          isVisible ? 'translate-x-0' : '-translate-x-full'
        } ${isExiting ? '-translate-x-full' : ''}`}
      >
        <div className="max-w-md w-full space-y-8">
          <div>
            <div className="flex justify-center">
              <MasherLogo
                width={200}
                height={50}
                badgeWidth={50}
                badgeHeight={25}
                colors={['#FF4D4D', '#4D7FFF']}
              />
            </div>
            <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
              Welcome Back
            </h2>
            <p className="mt-2 text-center text-sm text-gray-600">
              Sign in with your UBC email or username
            </p>
          </div>

          <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-4">
              <div>
                <label htmlFor="emailOrUsername" className="block text-sm font-medium text-gray-700">
                  UBC Email or Username
                </label>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                      <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                    </svg>
                  </div>
                  <input
                    id="emailOrUsername"
                    name="emailOrUsername"
                    type="text"
                    autoComplete="username"
                    required
                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition duration-150 ease-in-out"
                    placeholder="you@ubc.ca or username"
                    value={formData.emailOrUsername}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                  Password
                </label>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    required
                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition duration-150 ease-in-out"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            {error && (
              <div className="rounded-md bg-red-50 p-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm text-red-700">{error}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="rememberMe"
                  type="checkbox"
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                  checked={formData.rememberMe}
                  onChange={handleChange}
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-900">
                  Remember me
                </label>
              </div>

              <div className="text-sm">
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="font-medium text-indigo-600 hover:text-indigo-500 transition duration-150 ease-in-out"
                >
                  Forgot your password?
                </button>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={isLoading}
                className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 transition duration-150 ease-in-out"
              >
                <span className="absolute left-0 inset-y-0 flex items-center pl-3">
                  {isLoading ? (
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  ) : (
                    <svg className="h-5 w-5 text-indigo-500 group-hover:text-indigo-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                    </svg>
                  )}
                </span>
                {isLoading ? 'Signing in...' : 'Sign in'}
              </button>
            </div>

            <div className="text-center">
              <p className="text-sm text-gray-600">
                Don't have an account?{' '}
                <Link href="/register" className="font-medium text-indigo-600 hover:text-indigo-500 transition duration-150 ease-in-out">
                  Create one now
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>

      {/* Right side - Gradient */}
      <div 
        className={`hidden lg:block relative w-0 flex-1 transition-transform duration-500 ease-in-out ${
          isVisible ? 'translate-x-0' : 'translate-x-full'
        } ${isExiting ? 'translate-x-full' : ''}`}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-600">
          <div className="absolute inset-0 bg-opacity-75 flex flex-col justify-center px-12">
            <h2 className="text-4xl font-bold text-white mb-4">
              Welcome to UBC TA Management
            </h2>
            <p className="text-xl text-white opacity-90">
              Streamline your teaching assistant experience with our comprehensive management platform.
            </p>
          </div>
        </div>
      </div>

      {/* OTP Verification Popup */}
      <VerifyOTPPopup
        email={formData.emailOrUsername}
        isOpen={showOTPPopup}
        onClose={() => setShowOTPPopup(false)}
        onVerify={handleOTPVerify}
      />
    </div>
  );
} 