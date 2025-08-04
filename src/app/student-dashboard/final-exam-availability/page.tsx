"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AnalyticsSidebar from '@/components/ui/updateSidebar';
import ProfileButton from '@/components/ProfileButton';

interface Term {
  id: string;
  name: string;
  code: string;
  startDate: string;
  endDate: string;
  examPeriodStart: string;
  examPeriodEnd: string;
}

interface EligibilityResponse {
  eligible: boolean;
  reason?: string;
  term?: {
    id: string;
    name: string;
    code: string;
    startDate: string;
    endDate: string;
  };
  application?: {
    id: string;
    status: string;
  };
  allocations?: Array<{
    id: string;
    status: string;
    requestId: string;
    offeringId: string;
  }>;
  hasExistingUnavailability?: boolean;
  existingUnavailabilityId?: string | null;
}

export default function FinalExamAvailabilityPage() {
  const router = useRouter();
  const [selectedTerm, setSelectedTerm] = useState<string>('');
  const [terms, setTerms] = useState<Term[]>([]);
  const [eligibility, setEligibility] = useState<EligibilityResponse | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isCheckingEligibility, setIsCheckingEligibility] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem('token');
      const userData = localStorage.getItem('user');
      if (!token || !userData) {
        router.push('/login');
        return;
      }
      try {
        const userObj = JSON.parse(userData);
        if (!userObj.id) {
          router.push('/login');
          return;
        }
        const userRoles = userObj.roles || [];
        const isStudent = userRoles.includes('student') || userRoles.includes('ta') || userRoles.includes('grad_student');
        if (!isStudent) {
          if (userRoles.includes('admin')) {
            router.push('/admin');
          } else if (userRoles.includes('instructor')) {
            router.push('/instructor');
          } else if (userRoles.includes('ta_scheduler')) {
            router.push('/ta-scheduler');
          } else {
            router.push('/dashboard');
          }
          return;
        }
        setUser(userObj);
        setIsAuthenticated(true);
        loadTerms(userObj.id);
      } catch (error) {
        router.push('/login');
        return;
      }
    };
    checkAuth();
    setIsLoading(false);
  }, [router]);

  const loadTerms = async (userId: string) => {
    try {
      const response = await fetch(`/api/final-exam/terms?userId=${userId}`);
      const data = await response.json();
      if (data.success && data.terms.length > 0) {
        setTerms(data.terms);
        setSelectedTerm(data.terms[0].id);
      }
    } catch (error) {
      console.error('Failed to load terms:', error);
    }
  };

  const checkEligibility = async (userId: string, termId: string) => {
    setIsCheckingEligibility(true);
    try {
      const response = await fetch(`/api/final-exam/check-eligibility?userId=${userId}&termId=${termId}`);
      const data = await response.json();
      setEligibility(data);
    } catch (error) {
      console.error('Failed to check eligibility:', error);
      setEligibility({ eligible: false, reason: 'Failed to check eligibility' });
    } finally {
      setIsCheckingEligibility(false);
    }
  };

  useEffect(() => {
    if (user && selectedTerm) {
      checkEligibility(user.id, selectedTerm);
    }
  }, [user, selectedTerm]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500"></div>
        <span className="ml-3 text-gray-600">Loading...</span>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  const renderEligibilityMessage = () => {
    if (isCheckingEligibility) {
      return (
        <div className="flex items-center justify-center p-8">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-cyan-500 mr-3"></div>
          <span>Checking eligibility...</span>
        </div>
      );
    }

    if (!eligibility) {
      return null;
    }

    if (eligibility.eligible) {
      return (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
          <div className="flex items-center">
            <svg className="w-5 h-5 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <span className="text-green-800 font-medium">You are eligible to submit final exam unavailability for this term.</span>
          </div>
          {eligibility.application && (
            <p className="text-green-700 text-sm mt-1">
              Application Status: <span className="font-medium">{eligibility.application.status}</span>
            </p>
          )}
          {eligibility.allocations && eligibility.allocations.length > 0 && (
            <p className="text-green-700 text-sm">
              Allocations: <span className="font-medium">{eligibility.allocations.length} accepted allocation(s)</span>
            </p>
          )}
        </div>
      );
    }

    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
        <div className="flex items-start">
          <svg className="w-5 h-5 text-yellow-500 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <div>
            <h3 className="text-yellow-800 font-medium">Not Eligible for Final Exam Availability</h3>
            <p className="text-yellow-700 text-sm mt-1">{eligibility.reason}</p>
            <div className="mt-3 text-sm text-yellow-700">
              <p><strong>Requirements:</strong></p>
              <ul className="list-disc list-inside mt-1 space-y-1">
                <li>Must be a graduate student</li>
                <li>Must have an <strong>offered</strong> TA application for this term</li>
                <li>Must have at least one <strong>accepted</strong> TA allocation for this term</li>
              </ul>
            </div>
            <div className="mt-4">
              <button 
                onClick={() => router.push('/ta-application')}
                className="bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded text-sm font-medium"
              >
                Apply for TA Position
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <AnalyticsSidebar />
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="bg-white border-b border-[#dfdfdf] p-4 flex justify-between items-center flex-shrink-0">
          <h1 className="text-2xl font-bold">Final Exam Availability</h1>
          <div className="flex items-center gap-4">
            <ProfileButton />
          </div>
        </header>
        {/* Page Content */}
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow p-8 mt-8">
            <p className="text-gray-700 mb-6">
              Please indicate when you are <b>NOT available</b> during the final exam period. Most exams will be scheduled on weekdays between 8:00 AM and 9:00 PM. Your availability will help us assign invigilation duties appropriately.
            </p>
            
            {/* Term Selection */}
            <div className="flex flex-wrap items-center gap-4 mb-6">
              <label className="text-gray-700 font-medium">Select Term:</label>
              <select
                className="border rounded px-3 py-2 bg-white"
                value={selectedTerm}
                onChange={e => setSelectedTerm(e.target.value)}
                disabled={terms.length === 0}
              >
                {terms.length === 0 ? (
                  <option>Loading terms...</option>
                ) : (
                  terms.map(term => (
                    <option key={term.id} value={term.id}>
                      {term.name} ({term.code})
                    </option>
                  ))
                )}
              </select>
              {selectedTerm && terms.find(t => t.id === selectedTerm) && (
                <span className="text-gray-600">
                  Exam period: {new Date(terms.find(t => t.id === selectedTerm)!.examPeriodStart).toLocaleDateString()} – {new Date(terms.find(t => t.id === selectedTerm)!.examPeriodEnd).toLocaleDateString()}
                </span>
              )}
            </div>

            {/* Eligibility Message */}
            {renderEligibilityMessage()}

            {/* Main Content - Only show if eligible */}
            {eligibility?.eligible && (
              <div>
                <div className="flex items-center gap-4 mb-4">
                  <button className="border rounded px-3 py-2 bg-gray-50 hover:bg-gray-100">Clear All</button>
                  <button className="border rounded px-3 py-2 bg-gray-50 hover:bg-gray-100">Mark All as Available</button>
                </div>
                <div className="flex items-center gap-4 mb-2">
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 bg-red-500 rounded inline-block"></span>
                    <span className="text-gray-700">Not Available</span>
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 bg-green-200 rounded inline-block border border-green-400"></span>
                    <span className="text-gray-700">Available</span>
                  </span>
                </div>
                <div className="flex gap-8">
                  {/* Calendar grid placeholder */}
                  <div className="flex-1">
                    <div className="bg-gray-50 rounded-lg p-4 min-h-[300px] flex items-center justify-center text-gray-400">
                      Calendar component will be implemented here
                    </div>
                  </div>
                  {/* Summary Panel */}
                  <div className="w-72 bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <h2 className="font-semibold mb-2">Summary</h2>
                    <p className="text-gray-600 text-sm">No unavailability slots selected yet.</p>
                    <div className="text-gray-700 text-sm mt-2">0 of 72 hours not available</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 mt-8">
                  <button
                    className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2 rounded shadow disabled:bg-gray-300"
                    disabled={true}
                  >
                    Save Availability
                  </button>
                  <label className="flex items-center gap-2 text-gray-700">
                    <input
                      type="checkbox"
                      disabled={true}
                    />
                    I confirm this is my final availability for the exam period.
                  </label>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
} 