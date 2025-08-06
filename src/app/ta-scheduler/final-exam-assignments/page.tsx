"use client";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AnalyticsSidebar from '@/components/ui/updateSidebar';
import UpdateHeader from '@/components/ui/updateHeader';
import FinalExamAssignmentsTable from '@/components/scheduler/FinalExamAssignmentsTable';
import FinalExamFilters from '@/components/scheduler/FinalExamFilters';
import FinalExamScheduleManager from '@/components/scheduler/FinalExamScheduleManager';
import FinalExamAssignmentCalendar from '@/components/scheduler/FinalExamAssignmentCalendar';

interface FinalExamSubmission {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  termId: string;
  termName: string;
  examPeriodStart: string;
  examPeriodEnd: string;
  unavailableSlots: Array<{
    start: string;
    end: string;
    reason?: string;
  }>;
  isConfirmed: boolean;
  createdAt: string;
  updatedAt: string;
}

interface Filters {
  term: string;
  search: string;
}

export default function FinalExamAssignmentsPage() {
  const [submissions, setSubmissions] = useState<FinalExamSubmission[]>([]);
  const [filteredSubmissions, setFilteredSubmissions] = useState<FinalExamSubmission[]>([]);
  const [terms, setTerms] = useState<Array<{ 
    id: string; 
    name: string; 
    code: string;
    startDate: string;
    endDate: string;
    examPeriodStart: string;
    examPeriodEnd: string;
  }>>([]);
  const [filters, setFilters] = useState<Filters>({
    term: '',
    search: ''
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'assign-ta' | 'submissions' | 'schedules'>('assign-ta');
  const [examSchedules, setExamSchedules] = useState<any[]>([]);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [isLoadingCalendar, setIsLoadingCalendar] = useState(false);
  const [selectedTerm, setSelectedTerm] = useState<string>('');
  const router = useRouter();

  // Authorization check
  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem("user") || "{}");
    if (!userData?.roles?.includes("ta_scheduler") && !userData?.roles?.includes("super_admin")) {
      router.push("/login");
      return;
    }
    setUser(userData);
    setLoading(false);
  }, [router]);

  // Fetch terms with offerings
  useEffect(() => {
    const fetchTermsWithOfferings = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch('/api/final-exam/terms-with-offerings', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        if (response.ok) {
          const data = await response.json();
          setTerms(data.terms || []);
        } else {
          console.error('Failed to fetch terms with offerings:', response.status, response.statusText);
        }
      } catch (error) {
        console.error('Error fetching terms with offerings:', error);
      }
    };

    if (!loading) {
      fetchTermsWithOfferings();
    }
  }, [loading]);

  // Fetch final exam submissions
  useEffect(() => {
    const fetchSubmissions = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        const token = localStorage.getItem('token');
        if (!token) {
          throw new Error('Authentication required');
        }
        
        const response = await fetch('/api/final-exam/submissions', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
        
        if (!response.ok) {
          if (response.status === 401) {
            throw new Error('Authentication failed. Please log in again.');
          } else if (response.status === 403) {
            throw new Error('Access denied. TA Scheduler role required.');
          } else {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
        }
        
        const data = await response.json();
        
        if (data.error) {
          throw new Error(data.error);
        }
        
        setSubmissions(data.submissions || []);
      } catch (err) {
        console.error('Error fetching submissions:', err);
        setError(err instanceof Error ? err.message : 'Failed to fetch submissions');
        setSubmissions([]);
      } finally {
        setIsLoading(false);
      }
    };

    if (!loading) {
      fetchSubmissions();
    }
  }, [loading]);

  // Fetch exam schedules and assignments for calendar
  const fetchCalendarData = async () => {
    if (!selectedTerm || activeTab !== 'assign-ta') return;

    setIsLoadingCalendar(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication required');
      }

      // Fetch exam schedules
      const schedulesResponse = await fetch(`/api/final-exam/schedules?termId=${selectedTerm}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (schedulesResponse.ok) {
        const schedulesData = await schedulesResponse.json();
        // Process schedules to ensure they have the date field
        const processedSchedules = (schedulesData.schedules || []).map((schedule: any) => ({
          ...schedule,
          date: schedule.date || schedule.start.split('T')[0]
        }));
        setExamSchedules(processedSchedules);
      }

              // Fetch TA assignments
        const assignmentsResponse = await fetch(`/api/final-exam/assignments?termId=${selectedTerm}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        if (assignmentsResponse.ok) {
          const assignmentsData = await assignmentsResponse.json();
          setAssignments(assignmentsData.assignments || []);
        }

    } catch (error) {
      console.error('Error fetching calendar data:', error);
    } finally {
      setIsLoadingCalendar(false);
    }
  };

  // Refresh only assignments data (for background updates)
  const refreshAssignments = async () => {
    if (!selectedTerm) return;

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication required');
      }

      // Fetch only TA assignments
      const assignmentsResponse = await fetch(`/api/final-exam/assignments?termId=${selectedTerm}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (assignmentsResponse.ok) {
        const assignmentsData = await assignmentsResponse.json();
        setAssignments(assignmentsData.assignments || []);
      }
    } catch (error) {
      console.error('Error refreshing assignments:', error);
    }
  };

  useEffect(() => {
    fetchCalendarData();
  }, [selectedTerm, activeTab]);

  // Apply filters
  useEffect(() => {
    let filtered = [...submissions];

    // Filter by term
    if (filters.term) {
      filtered = filtered.filter(submission => submission.termId === filters.term);
    }



    // Filter by search
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(submission =>
        submission.userName.toLowerCase().includes(searchLower) ||
        submission.userEmail.toLowerCase().includes(searchLower) ||
        submission.termName.toLowerCase().includes(searchLower)
      );
    }

    setFilteredSubmissions(filtered);
  }, [submissions, filters]);

  if (loading) {
    return (
      <div className="flex h-screen bg-gray-50">
        {/* Sidebar */}
        <AnalyticsSidebar />
        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Header */}
          <UpdateHeader 
            heading="Final Exam Assignments"
            subheading="View and manage final exam availability submissions from graduate students"
          />
          {/* Page Content */}
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-orange-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading final exam assignments...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50 text-gray-800 overflow-hidden">
      {/* Sidebar */}
      <AnalyticsSidebar />
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <UpdateHeader 
          heading="Final Exam Assignments"
          subheading="View and manage final exam availability submissions from graduate students"
        />
        {/* Page Content */}
        <div className="flex-1 overflow-y-auto px-8">
          <div className="max-w-full mx-auto bg-white rounded-2xl shadow p-12 mt-8">

            {/* Enhanced Toggle Switch */}
            <div className="mb-8">
              <div className="flex items-center justify-center">
                <div className="relative bg-white rounded-2xl p-2 shadow-inner w-full max-w-7xl">
                  <div className="relative flex items-center bg-gray-100 rounded-xl p-1">
                    {/* Sliding Background */}
                    <div 
                      className={`absolute top-1 bottom-1 rounded-lg transition-all duration-300 ease-out ${
                        activeTab === 'assign-ta' 
                          ? 'left-1 w-[calc(33.33%-4px)] bg-gradient-to-r from-orange-500 to-orange-600' 
                          : activeTab === 'submissions'
                          ? 'left-[calc(33.33%+2px)] w-[calc(33.33%-4px)] bg-gradient-to-r from-orange-500 to-orange-600'
                          : 'left-[calc(66.66%+2px)] w-[calc(33.33%-4px)] bg-gradient-to-r from-orange-500 to-orange-600'
                      }`}
                    />
                    
                    {/* Assign TA Button */}
                    <button
                      onClick={() => setActiveTab('assign-ta')}
                      className={`relative flex-1 flex items-center justify-center gap-3 px-6 py-4 text-sm font-semibold rounded-lg transition-all duration-300 ease-out z-10 ${
                        activeTab === 'assign-ta'
                          ? 'text-white'
                          : 'text-gray-600 hover:text-gray-800'
                      }`}
                    >
                      <div className={`w-2 h-2 rounded-full transition-all duration-300 ${
                        activeTab === 'assign-ta' ? 'bg-white' : 'bg-orange-400'
                      }`} />
                      <span>Assign TA</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-bold transition-all duration-300 ${
                        activeTab === 'assign-ta' 
                          ? 'bg-white/20 text-white' 
                          : 'bg-orange-100 text-orange-700'
                      }`}>
                        New
                      </span>
                    </button>

                    {/* Student Submissions Button */}
                    <button
                      onClick={() => setActiveTab('submissions')}
                      className={`relative flex-1 flex items-center justify-center gap-3 px-6 py-4 text-sm font-semibold rounded-lg transition-all duration-300 ease-out z-10 ${
                        activeTab === 'submissions'
                          ? 'text-white'
                          : 'text-gray-600 hover:text-gray-800'
                      }`}
                    >
                      <div className={`w-2 h-2 rounded-full transition-all duration-300 ${
                        activeTab === 'submissions' ? 'bg-white' : 'bg-orange-400'
                      }`} />
                      <span>Student Submissions</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-bold transition-all duration-300 ${
                        activeTab === 'submissions' 
                          ? 'bg-white/20 text-white' 
                          : 'bg-orange-100 text-orange-700'
                      }`}>
                        {submissions.length}
                      </span>
                    </button>

                    {/* Exam Schedules Button */}
                    <button
                      onClick={() => setActiveTab('schedules')}
                      className={`relative flex-1 flex items-center justify-center gap-3 px-6 py-4 text-sm font-semibold rounded-lg transition-all duration-300 ease-out z-10 ${
                        activeTab === 'schedules'
                          ? 'text-white'
                          : 'text-gray-600 hover:text-gray-800'
                      }`}
                    >
                      <div className={`w-2 h-2 rounded-full transition-all duration-300 ${
                        activeTab === 'schedules' ? 'bg-white' : 'bg-orange-400'
                      }`} />
                      <span>Exam Schedules</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-bold transition-all duration-300 ${
                        activeTab === 'schedules' 
                          ? 'bg-white/20 text-white' 
                          : 'bg-orange-100 text-orange-700'
                      }`}>
                        Active
                      </span>
                    </button>
                  </div>
                </div>
              </div>
              
              {/* Subtle Description */}
              <div className="mt-4 text-center">
                <p className="text-sm text-gray-600">
                  {activeTab === 'assign-ta'
                    ? 'Assign TAs to final exam invigilation duties'
                    : activeTab === 'submissions' 
                    ? 'View and manage student final exam availability submissions' 
                    : 'Set and manage final exam schedules for course offerings'
                  }
                </p>
              </div>
            </div>

            {activeTab === 'assign-ta' ? (
              <div>
                {/* Term Selector for Assign TA */}
                <div className="bg-white rounded-lg shadow-sm border-2 border-orange-300 p-6 mb-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-medium text-gray-900">Select Term for Assignment</h3>
                      <p className="text-sm text-gray-600">Choose a term to view scheduled exams and assign TAs</p>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="relative">
                        <select
                          value={selectedTerm}
                          onChange={(e) => setSelectedTerm(e.target.value)}
                          className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 appearance-none cursor-pointer transition-all duration-200 hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 shadow-sm w-64"
                        >
                          <option value="" className="text-gray-500">Select Term</option>
                          {terms.map((term) => (
                            <option key={term.id} value={term.id}>
                              {term.name}
                            </option>
                          ))}
                        </select>
                        <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                          <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {!selectedTerm ? (
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
                    <div className="text-center">
                      <h3 className="text-lg font-medium text-gray-900 mb-2">Select a Term</h3>
                      <p className="text-gray-600">Please select a term from the dropdown above to view the assignment calendar.</p>
                    </div>
                  </div>
                ) : isLoadingCalendar ? (
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-orange-600"></div>
                      <span className="ml-3 text-gray-600">Loading assignment calendar...</span>
                    </div>
                  </div>
                ) : (
                  <FinalExamAssignmentCalendar
                    termId={selectedTerm}
                    term={terms.find(t => t.id === selectedTerm) || null}
                    examSchedules={examSchedules}
                    assignments={assignments}
                    onAssignmentChange={refreshAssignments}
                  />
                )}
              </div>
            ) : activeTab === 'submissions' ? (
              <>
                {/* Filters */}
                <FinalExamFilters
                  filters={filters}
                  setFilters={setFilters}
                  terms={terms}
                  submissionCount={filteredSubmissions.length}
                  totalCount={submissions.length}
                />

                {/* Error Message */}
                {error && (
                  <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                    <div className="flex">
                      <div className="flex-shrink-0">
                        <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div className="ml-3">
                        <h3 className="text-sm font-medium text-red-800">
                          Error loading submissions
                        </h3>
                        <div className="mt-2 text-sm text-red-700">
                          {error}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Table */}
                <FinalExamAssignmentsTable
                  submissions={filteredSubmissions}
                  isLoading={isLoading}
                  onRefresh={() => {
                    // Trigger a refresh by updating loading state
                    setLoading(true);
                    setTimeout(() => setLoading(false), 100);
                  }}
                />
              </>
            ) : (
              <FinalExamScheduleManager terms={terms} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
} 