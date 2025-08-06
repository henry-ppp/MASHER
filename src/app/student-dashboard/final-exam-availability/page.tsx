"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AnalyticsSidebar from '@/components/ui/sidebar';
import ProfileButton from '@/components/ProfileButton';
import FinalExamCalendar from '@/components/calendar/FinalExamCalendar';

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
  const [unavailableSlots, setUnavailableSlots] = useState<any[]>([]);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [hasAssignments, setHasAssignments] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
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
        await loadTerms(userObj.id);
      } catch (error) {
        router.push('/login');
        return;
      }
    };
    checkAuth();
    setIsLoading(false);
  }, [router]);

  // Watch for term selection changes and load eligibility
  useEffect(() => {
    if (selectedTerm && user?.id) {
      checkEligibility(user.id, selectedTerm);
    }
  }, [selectedTerm, user?.id]);


  const loadTerms = async (userId: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/final-exam/eligible-terms', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (data.success) {
        setTerms(data.terms);
        // Don't auto-select - let user choose
      }
    } catch (error) {
      console.error('Failed to load eligible terms:', error);
    }
  };

  const checkEligibility = async (userId: string, termId: string) => {
    setIsCheckingEligibility(true);
    try {
      const response = await fetch(`/api/final-exam/check-eligibility?userId=${userId}&termId=${termId}`);
      const data = await response.json();
      setEligibility(data);
      
      // Also check for existing assignments
      await checkExistingAssignments(userId, termId);
    } catch (error) {
      console.error('Failed to check eligibility:', error);
      setEligibility({ eligible: false, reason: 'Failed to check eligibility' });
    } finally {
      setIsCheckingEligibility(false);
    }
  };

  const checkExistingAssignments = async (userId: string, termId: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/final-exam/assignments?userId=${userId}&termId=${termId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setAssignments(data.assignments || []);
        setHasAssignments(data.assignments && data.assignments.length > 0);
      }
    } catch (error) {
      console.error('Failed to check existing assignments:', error);
    }
  };

  // Helper function to merge continuous slots into ranges
  const mergeContiguousSlots = (slots: any[]) => {
    if (slots.length === 0) return [];

    // Sort slots by date and time
    const sortedSlots = [...slots].sort((a, b) => a.start.getTime() - b.start.getTime());
    
    const mergedRanges = [];
    let currentGroup = null;
    
    for (const slot of sortedSlots) {
      const slotDate = slot.start.toDateString();
      const slotHour = slot.start.getHours();
      
      if (currentGroup && 
          currentGroup.date === slotDate && 
          currentGroup.endHour === slotHour) {
        // Extend current group
        currentGroup.endHour = slot.end.getHours();
        currentGroup.endTime = slot.end;
        currentGroup.slots.push(slot);
      } else {
        // Start new group
        currentGroup = {
          date: slotDate,
          startTime: slot.start,
          endTime: slot.end,
          startHour: slotHour,
          endHour: slot.end.getHours(),
          slots: [slot],
          reason: slot.reason || ''
        };
        mergedRanges.push(currentGroup);
      }
    }
    
    // Convert groups to range format with local time preserved
    return mergedRanges.map(group => ({
      start: group.startTime,
      end: group.endTime,
      reason: group.reason
    }));
  };

  const saveAvailability = async () => {
    if (!selectedTerm || !isConfirmed) {
      alert('Please confirm your final availability before saving.');
      return;
    }

    setIsSaving(true);
    try {
      const token = localStorage.getItem('token');
      
      // Merge continuous slots into ranges before saving
      const mergedRanges = mergeContiguousSlots(unavailableSlots);
      
      // Convert dates to local time strings to preserve timezone
      const rangesWithLocalTime = mergedRanges.map(range => {
        const startDate = new Date(range.start);
        const endDate = new Date(range.end);
        
        // Format as local time string (YYYY-MM-DD HH:MM:SS)
        const startLocal = startDate.getFullYear() + '-' + 
          String(startDate.getMonth() + 1).padStart(2, '0') + '-' +
          String(startDate.getDate()).padStart(2, '0') + ' ' +
          String(startDate.getHours()).padStart(2, '0') + ':' +
          String(startDate.getMinutes()).padStart(2, '0') + ':' +
          String(startDate.getSeconds()).padStart(2, '0');
          
        const endLocal = endDate.getFullYear() + '-' + 
          String(endDate.getMonth() + 1).padStart(2, '0') + '-' +
          String(endDate.getDate()).padStart(2, '0') + ' ' +
          String(endDate.getHours()).padStart(2, '0') + ':' +
          String(endDate.getMinutes()).padStart(2, '0') + ':' +
          String(endDate.getSeconds()).padStart(2, '0');
        
        return {
          start: startLocal,
          end: endLocal,
          reason: range.reason
        };
      });
      
      const response = await fetch('/api/final-exam/save-availability', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          termId: selectedTerm,
          unavailableSlots: rangesWithLocalTime
        }),
      });

      if (response.ok) {
        const data = await response.json();
        alert(`Success! ${data.message}`);
        console.log(`Saved ${mergedRanges.length} time ranges (merged from ${unavailableSlots.length} individual slots)`);
        
        // Clear localStorage since data is now saved to database
        const examPeriodStart = new Date(terms.find(t => t.id === selectedTerm)!.examPeriodStart);
        const examPeriodEnd = new Date(terms.find(t => t.id === selectedTerm)!.examPeriodEnd);
        const localStorageKey = `finalExamAvailability_${examPeriodStart.toISOString().split('T')[0]}_${examPeriodEnd.toISOString().split('T')[0]}`;
        localStorage.removeItem(localStorageKey);
      } else {
        const errorData = await response.json();
        alert(`Error: ${errorData.error}`);
      }
    } catch (error) {
      console.error('Error saving availability:', error);
      alert('Failed to save availability. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    if (user && selectedTerm && terms.length > 0) {
      checkEligibility(user.id, selectedTerm);
    }
  }, [user, selectedTerm, terms]);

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
    // Show message when no term is selected
    if (!selectedTerm) {
      return (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 mb-6">
          <div className="flex items-center justify-center">
            <div className="text-center">
              <svg className="w-8 h-8 text-gray-400 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <h3 className="text-gray-700 font-medium text-lg">Select a Term</h3>
              <p className="text-gray-600 text-sm mt-1">Please select a term from the dropdown above to check your eligibility.</p>
            </div>
          </div>
        </div>
      );
    }

    // Show loading state when checking eligibility
    if (isCheckingEligibility || !eligibility) {
      return (
        <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-6">
          <div className="flex items-center justify-center">
            <div className="flex items-center space-x-3">
              <div className="animate-spin rounded-full h-8 w-8 border-4 border-green-200 border-t-green-600"></div>
              <div className="text-center">
                <h3 className="text-green-800 font-medium text-lg">Checking Eligibility</h3>
                <p className="text-green-600 text-sm mt-1">Please wait while we verify your eligibility for this term...</p>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (eligibility.eligible) {
      // Check if user has existing assignments
      if (hasAssignments) {
        return (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <div className="flex items-start">
              <svg className="w-5 h-5 text-yellow-500 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <div>
                <h3 className="text-yellow-800 font-medium">Already Assigned to Final Exams</h3>
                <p className="text-yellow-700 text-sm mt-1">
                  You have already been assigned to {assignments.length} final exam{assignments.length > 1 ? 's' : ''} for this term. 
                  You cannot update your availability once assigned.
                </p>
                <div className="mt-3">
                  <button 
                    onClick={() => router.push('/student-dashboard/final-exam-assignments')}
                    className="bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded text-sm font-medium"
                  >
                    View My Assignments
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      }

      return (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
          <div className="flex items-center">
            <svg className="w-5 h-5 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <span className="text-green-800 font-medium">You are eligible to submit final exam unavailability for this term.</span>
          </div>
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
                <li>Must have a <strong>pending</strong> TA application for this term</li>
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
        <div className="flex-1 overflow-y-auto px-8">
          <div className="max-w-full mx-auto bg-white rounded-2xl shadow p-12 mt-8">
            <p className="text-gray-700 mb-6">
              Please indicate when you are <b>NOT available</b> during the final exam period. Most exams will be scheduled on weekdays between 8:00 AM and 9:00 PM. Your availability will help us assign invigilation duties appropriately.
            </p>
            
            {/* Term Selection */}
            <div className="flex flex-wrap items-center gap-4 mb-6">
              <label className="text-gray-700 font-medium">Select Term:</label>
              <select
                className={`border rounded px-3 py-2 ${terms.length === 0 ? 'bg-gray-100 text-gray-500' : 'bg-white'}`}
                value={selectedTerm || ''}
                onChange={e => setSelectedTerm(e.target.value)}
                disabled={terms.length === 0}
              >
                {terms.length === 0 ? (
                  <option>No terms available</option>
                ) : (
                  <>
                    <option value="">Select a term</option>
                    {terms.map(term => (
                      <option key={term.id} value={term.id}>
                        {term.name} ({term.code})
                      </option>
                    ))}
                  </>
                )}
              </select>
              {selectedTerm && terms.find(t => t.id === selectedTerm) && (
                <span className="text-gray-600">
                  Exam period: {new Date(terms.find(t => t.id === selectedTerm)!.examPeriodStart).toLocaleDateString()} – {new Date(terms.find(t => t.id === selectedTerm)!.examPeriodEnd).toLocaleDateString()}
                </span>
              )}
            </div>
            
            {/* No Terms Available Message */}
            {terms.length === 0 && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                <div className="flex items-start">
                  <svg className="w-5 h-5 text-yellow-500 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  <div>
                    <h3 className="text-yellow-800 font-medium">No Terms Available for Final Exam Availability</h3>
                    <p className="text-yellow-700 text-sm mt-1">
                      You are not eligible to submit final exam availability for any current or future terms.
                    </p>
                    <div className="mt-3 text-sm text-yellow-700">
                      <p><strong>Requirements:</strong></p>
                      <ul className="list-disc list-inside mt-1 space-y-1">
                        <li>Must be a graduate student</li>
                        <li>Must have a <strong>pending</strong> TA application for the term</li>
                        <li>Must have at least one <strong>accepted</strong> TA allocation for the term</li>
                        <li>Term must have an upcoming exam period</li>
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
            )}

            {/* Eligibility Message - Only show if terms are available */}
            {terms.length > 0 && renderEligibilityMessage()}

            {/* Main Content - Only show if eligible, not assigned, and not checking */}
            {eligibility?.eligible && !hasAssignments && !isCheckingEligibility && (
              <div>
                {/* Title Box */}
                {selectedTerm && terms.find(t => t.id === selectedTerm) && (
                  <div className="bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 rounded-3xl shadow-2xl p-8 text-white mb-8">
                    <div className="flex justify-between items-center">
                      {/* Left side - Title (vertically centered) */}
                      <div className="flex items-center">
                        <h2 className="text-4xl font-bold text-white">
                          Final Exam Availability
                        </h2>
                      </div>
                      {/* Right side - Term and Date */}
                      <div className="text-right">
                        <div className="mb-2">
                          <span className="bg-emerald-500/20 text-emerald-100 px-4 py-2 rounded-full text-sm font-medium border border-emerald-400/30">
                            {terms.find(t => t.id === selectedTerm)!.name}
                          </span>
                        </div>
                        <p className="text-emerald-100 text-lg font-medium">
                          {new Date(terms.find(t => t.id === selectedTerm)!.examPeriodStart).toLocaleDateString('en-US', { 
                            month: 'long', 
                            day: 'numeric',
                            year: 'numeric' 
                          })} - {new Date(terms.find(t => t.id === selectedTerm)!.examPeriodEnd).toLocaleDateString('en-US', { 
                            month: 'long', 
                            day: 'numeric',
                            year: 'numeric' 
                          })}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
                
                <FinalExamCalendar
                  examPeriodStart={new Date(terms.find(t => t.id === selectedTerm)!.examPeriodStart)}
                  examPeriodEnd={new Date(terms.find(t => t.id === selectedTerm)!.examPeriodEnd)}
                  onAvailabilityChange={(slots) => {
                    setUnavailableSlots(slots);
                  }}
                  existingUnavailability={[]}
                />
                <div className="flex items-center gap-3 mt-8">
                  <button
                    onClick={saveAvailability}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-6 py-2 rounded shadow disabled:bg-gray-300"
                    disabled={!isConfirmed || isSaving}
                  >
                    {isSaving ? 'Saving...' : 'Save Availability'}
                  </button>
                  <label className="flex items-center gap-2 text-gray-700">
                    <input
                      type="checkbox"
                      checked={isConfirmed}
                      onChange={(e) => setIsConfirmed(e.target.checked)}
                      disabled={isSaving}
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