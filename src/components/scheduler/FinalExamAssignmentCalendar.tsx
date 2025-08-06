'use client';

import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { 
  Calendar, ChevronLeft, ChevronRight, Clock, Users, CheckCircle, XCircle, Plus, Eye, 
  AlertTriangle, Zap, Star, Target, BookOpen, MapPin, Timer, UserCheck, Sparkles,
  ArrowRight, Filter, Search, RotateCcw, RefreshCw, ChevronDown, Calendar as CalendarIcon, Trash
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';
import { Toaster } from '@/components/ui/toaster';

interface ExamSchedule {
  id: string;
  termId: string;
  offeringId: string;
  courseCode: string;
  courseName: string;
  instructorName: string;
  start: string;
  end: string;
  location?: string;
  notes?: string;
  date: string;
}

interface TAAssignment {
  id: string;
  scheduleId: string;
  taId: string;
  taName: string;
  taEmail: string;
  status: string;
  assignedAt: string;
}

interface AvailableTA {
  taId: string;
  taName: string;
  taEmail: string;
  allocationId: string;
  isAvailable: boolean;
  conflicts: Array<{ start: string; end: string }>;
}

interface Term {
  id: string;
  name: string;
  code: string;
  startDate: string;
  endDate: string;
  examPeriodStart: string;
  examPeriodEnd: string;
}

interface FinalExamAssignmentCalendarProps {
  termId: string;
  term: Term | null;
  examSchedules: ExamSchedule[];
  assignments: TAAssignment[];
  onAssignmentChange?: () => void;
}

const DAYS_OF_WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const DAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const PRIORITY_COLORS = {
  high: 'from-red-500 to-red-600',
  medium: 'from-orange-500 to-orange-600', 
  low: 'from-orange-400 to-orange-500',
  assigned: 'from-green-500 to-green-600'
};

const STATUS_COLORS = {
  unassigned: 'bg-gradient-to-r from-orange-50 to-orange-100 border-orange-200 text-orange-900',
  assigned: 'bg-gradient-to-r from-green-50 to-green-100 border-green-200 text-green-900',
  conflict: 'bg-gradient-to-r from-red-50 to-red-100 border-red-200 text-red-900'
};

export default function FinalExamAssignmentCalendar({
  termId,
  term,
  examSchedules = [],
  assignments = [],
  onAssignmentChange
}: FinalExamAssignmentCalendarProps) {
  const { toast } = useToast();
  

  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(new Date()); // For month view day selection
  const previousViewMode = useRef<'month' | 'day'>('day');
  const [selectedSchedule, setSelectedSchedule] = useState<ExamSchedule | null>(null);
  const [showAssignmentModal, setShowAssignmentModal] = useState(false);
  const [availableTAs, setAvailableTAs] = useState<AvailableTA[]>([]);
  const [unavailableTAs, setUnavailableTAs] = useState<AvailableTA[]>([]);
  const [assignedTAs, setAssignedTAs] = useState<AvailableTA[]>([]);
  const [isLoadingTAs, setIsLoadingTAs] = useState(false);
  const [selectedTA, setSelectedTA] = useState<string>('');
  const [isAssigning, setIsAssigning] = useState(false);
  const [viewMode, setViewMode] = useState<'month' | 'day'>('month');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'assigned' | 'unassigned'>('all');
  const [hoveredSchedule, setHoveredSchedule] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Enhanced exam period calculation using term data
  const examPeriodData = useMemo(() => {
    if (!term || !term.examPeriodStart || !term.examPeriodEnd) {
      return { dates: [], stats: { total: 0, assigned: 0, unassigned: 0, conflicts: 0 } };
    }
    
    try {
      // Use term's exam period dates (stored as local time strings)
      const startDate = new Date(term.examPeriodStart);
      const endDate = new Date(term.examPeriodEnd);
      
      const datesArray = [];
      const current = new Date(startDate);
      
      while (current <= endDate) {
        datesArray.push(new Date(current));
        current.setDate(current.getDate() + 1);
      }
      
      // Calculate assignment statistics
      const total = examSchedules ? examSchedules.length : 0;
      const assigned = assignments ? assignments.length : 0;
      const unassigned = total - assigned;
      const conflicts = 0; // To be calculated based on TA availability
      
      console.log('Exam period calculated:', {
        startDate: startDate.toDateString(),
        endDate: endDate.toDateString(),
        totalDays: datesArray.length,
        totalExams: total
      });
      
      return {
        dates: datesArray,
        stats: { total, assigned, unassigned, conflicts },
        startDate,
        endDate
      };
    } catch (error) {
      console.error('Error calculating exam period data:', error);
      return { dates: [], stats: { total: 0, assigned: 0, unassigned: 0, conflicts: 0 } };
    }
  }, [term, examSchedules, assignments]);

  // Initialize calendar to exam period when term data loads (only on initial load)
  useEffect(() => {
    if (examPeriodData.startDate && !examPeriodData.dates.some(date => 
      date.toDateString() === currentDate.toDateString()
    )) {
      // If current date is not within exam period, set to start of exam period
      console.log('Initializing currentDate to exam period start:', examPeriodData.startDate.toDateString());
      setCurrentDate(new Date(examPeriodData.startDate));
    }
  }, [examPeriodData.startDate, examPeriodData.dates]); // Removed currentDate from dependencies

  // Sync dates when switching view modes
  useEffect(() => {
    console.log('ViewMode changed:', previousViewMode.current, '->', viewMode);
    console.log('CurrentDate:', currentDate.toDateString());
    console.log('SelectedDate:', selectedDate.toDateString());
    
    if (viewMode === 'month' && previousViewMode.current !== 'month') {
      // Switching TO month view - sync selectedDate with currentDate
      console.log('Setting selectedDate to currentDate');
      setSelectedDate(new Date(currentDate));
    } else if (previousViewMode.current === 'month' && viewMode !== 'month') {
      // Switching FROM month view to day/week - sync currentDate with selectedDate
      console.log('Setting currentDate to selectedDate');
      setCurrentDate(new Date(selectedDate));
    }
    
    // Update the previous view mode reference
    previousViewMode.current = viewMode;
  }, [viewMode]);

  // Get assignments for a specific schedule
  const getAssignmentsForSchedule = useCallback((scheduleId: string) => {
    if (!assignments || !Array.isArray(assignments) || !scheduleId) return [];
    return assignments.filter(assignment => assignment && assignment.scheduleId === scheduleId);
  }, [assignments]);

  // Enhanced schedule retrieval with better date matching for local time strings
  const getSchedulesForDate = useCallback((date: Date) => {
    if (!examSchedules || !Array.isArray(examSchedules) || !date) return [];
    
    // Format date as YYYY-MM-DD for comparison
    const dateStr = date.getFullYear() + '-' + 
      String(date.getMonth() + 1).padStart(2, '0') + '-' +
      String(date.getDate()).padStart(2, '0');
    
    return examSchedules.filter(schedule => {
      if (!schedule) return false;
      
      // Handle both date field and start field for date matching
      let scheduleDate: string;
      if (schedule.date) {
        scheduleDate = schedule.date;
      } else if (schedule.start) {
        // Handle local time string format: "YYYY-MM-DD HH:MM:SS"
        scheduleDate = schedule.start.split(' ')[0];
      } else {
        return false;
      }
      
      return scheduleDate === dateStr;
    });
  }, [examSchedules]);

  // Smart filtering with search and status
  const filteredSchedules = useMemo(() => {
    if (!examSchedules || !Array.isArray(examSchedules)) return [];
    
    return examSchedules.filter(schedule => {
      if (!schedule) return false;
      
      const matchesSearch = searchTerm === '' || 
        (schedule.courseCode && schedule.courseCode.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (schedule.courseName && schedule.courseName.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (schedule.instructorName && schedule.instructorName.toLowerCase().includes(searchTerm.toLowerCase()));
      
      const scheduleAssignments = getAssignmentsForSchedule(schedule.id);
      const isAssigned = scheduleAssignments.length > 0;
      
      const matchesStatus = filterStatus === 'all' || 
        (filterStatus === 'assigned' && isAssigned) ||
        (filterStatus === 'unassigned' && !isAssigned);
      
      return matchesSearch && matchesStatus;
    });
  }, [examSchedules, searchTerm, filterStatus, getAssignmentsForSchedule]);

  // Format time for display
  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  // Handle exam schedule click
  const handleScheduleClick = async (schedule: ExamSchedule) => {
    setSelectedSchedule(schedule);
    setShowAssignmentModal(true);
    await loadAvailableTAs(schedule.id);
  };

  // Handle modal close with refresh
  const handleModalClose = () => {
    setShowAssignmentModal(false);
    setSelectedSchedule(null);
    setSelectedTA('');
    // Refresh assignments data when modal closes
    onAssignmentChange?.();
  };

  // Enhanced TA loading with conflict detection and analytics
  const loadAvailableTAs = useCallback(async (scheduleId: string) => {
    setIsLoadingTAs(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/final-exam/available-tas?scheduleId=${scheduleId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setAvailableTAs(data.availableTAs || []);
        setUnavailableTAs(data.unavailableTAs || []);
        setAssignedTAs(data.assignedTAs || []);
      } else {
        console.error('Failed to load available TAs');
        setAvailableTAs([]);
        setUnavailableTAs([]);
        setAssignedTAs([]);
      }
    } catch (error) {
      console.error('Error loading available TAs:', error);
      setAvailableTAs([]);
      setUnavailableTAs([]);
      setAssignedTAs([]);
    } finally {
      setIsLoadingTAs(false);
    }
  }, []);

  // Smart refresh function with visual feedback
  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      // Simulate smart refresh delay for better UX
      await new Promise(resolve => setTimeout(resolve, 800));
      window.location.reload();
    } catch (error) {
      console.error('Error refreshing:', error);
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  // Assign TA to exam
  const assignTA = async () => {
    if (!selectedSchedule || !selectedTA) return;

    setIsAssigning(true);
    try {
      const token = localStorage.getItem('token');
      const ta = availableTAs.find(ta => ta.taId === selectedTA);
      
      if (!ta) {
        alert('Selected TA not found');
        return;
      }

      const response = await fetch('/api/final-exam/assignments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          scheduleId: selectedSchedule.id,
          taId: selectedTA,
          taAllocationId: ta.allocationId,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        toast({
          title: "Success!",
          description: "TA assigned successfully!",
          variant: "default",
        });
        setSelectedTA('');
        // Refresh the TA data to show updated assignments
        if (selectedSchedule) {
          await loadAvailableTAs(selectedSchedule.id);
        }
      } else {
        const errorData = await response.json();
        toast({
          title: "Error",
          description: errorData.error || "Failed to assign TA",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Error assigning TA:', error);
      toast({
        title: "Error",
        description: "Failed to assign TA. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsAssigning(false);
    }
  };

  // Remove TA assignment
  const removeTA = async (taId: string) => {
    if (!selectedSchedule) return;

    setIsAssigning(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/final-exam/assignments/${selectedSchedule.id}/${taId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        toast({
          title: "Success!",
          description: "TA assignment removed successfully!",
          variant: "default",
        });
        // Refresh the TA data to show updated assignments
        await loadAvailableTAs(selectedSchedule.id);
      } else {
        const errorData = await response.json();
        toast({
          title: "Error",
          description: errorData.error || "Failed to remove TA assignment",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Error removing TA assignment:', error);
      toast({
        title: "Error",
        description: "Failed to remove TA assignment. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsAssigning(false);
    }
  };

  // Navigation functions - stop at exam period boundaries
  const goToPrevious = () => {
    const newDate = new Date(currentDate);
    if (viewMode === 'month') {
      newDate.setMonth(newDate.getMonth() - 1);
    } else { // day
      newDate.setDate(newDate.getDate() - 1);
    }
    
    // Stop if going before exam period start (compare dates only, ignore time)
    if (examPeriodData.startDate) {
      const newDateOnly = new Date(newDate.getFullYear(), newDate.getMonth(), newDate.getDate());
      const startDateOnly = new Date(examPeriodData.startDate.getFullYear(), examPeriodData.startDate.getMonth(), examPeriodData.startDate.getDate());
      
      if (newDateOnly < startDateOnly) {
        console.log('goToPrevious: Stopping at exam period start');
        console.log('Current date:', currentDate.toDateString());
        console.log('New date:', newDate.toDateString());
        console.log('Exam period start:', examPeriodData.startDate.toDateString());
        return; // Don't navigate
      }
    }
    
    console.log('goToPrevious: Setting currentDate to:', newDate.toDateString());
    setCurrentDate(newDate);
  };

  const goToNext = () => {
    const newDate = new Date(currentDate);
    if (viewMode === 'month') {
      newDate.setMonth(newDate.getMonth() + 1);
    } else { // day
      newDate.setDate(newDate.getDate() + 1);
    }
    
    // Stop if going after exam period end (compare dates only, ignore time)
    if (examPeriodData.endDate) {
      const newDateOnly = new Date(newDate.getFullYear(), newDate.getMonth(), newDate.getDate());
      const endDateOnly = new Date(examPeriodData.endDate.getFullYear(), examPeriodData.endDate.getMonth(), examPeriodData.endDate.getDate());
      
      if (newDateOnly > endDateOnly) {
        console.log('goToNext: Stopping at exam period end');
        return; // Don't navigate
      }
    }
    
    console.log('goToNext: Setting currentDate to:', newDate.toDateString());
    setCurrentDate(newDate);
  };

  const goToToday = () => {
    const today = new Date();
    
    // If today is within the exam period, use today
    if (examPeriodData.startDate && examPeriodData.endDate) {
      if (today >= examPeriodData.startDate && today <= examPeriodData.endDate) {
        setCurrentDate(today);
      } else {
        // If today is outside the exam period, go to the start of the exam period
        setCurrentDate(new Date(examPeriodData.startDate));
      }
    } else {
      setCurrentDate(today);
    }
  };

  // Get current week range
  const getCurrentWeekRange = () => {
    const start = new Date(currentDate);
    start.setDate(start.getDate() - start.getDay());
    const end = new Date(start);
    end.setDate(end.getDate() + 6);
    return { start, end };
  };

  // Get current month range
  const getCurrentMonthRange = () => {
    const start = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const end = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
    return { start, end };
  };

  // Get month calendar grid (including previous/next month days)
  const getMonthCalendarDays = () => {
    const monthRange = getCurrentMonthRange();
    const startOfWeek = new Date(monthRange.start);
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
    
    const days = [];
    const current = new Date(startOfWeek);
    
    // Generate 6 weeks (42 days) to cover the full month view
    for (let i = 0; i < 42; i++) {
      days.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }
    
    return days;
  };

  const weekRange = getCurrentWeekRange();
  const monthRange = getCurrentMonthRange();
  const monthDays = getMonthCalendarDays();

  // Check if navigation is possible
  const canGoToPrevious = () => {
    // For day mode, be very permissive with navigation
    if (viewMode === 'day') {
      return true; // Always allow navigation for day - boundaries will be handled in navigation functions
    }
    
    // For month mode, check boundaries
    if (!examPeriodData.startDate) return true;
    const prevMonth = new Date(currentDate);
    prevMonth.setMonth(prevMonth.getMonth() - 1);
    return prevMonth >= examPeriodData.startDate;
  };

  const canGoToNext = () => {
    // For day mode, be very permissive with navigation
    if (viewMode === 'day') {
      return true; // Always allow navigation for day - boundaries will be handled in navigation functions
    }
    
    // For month mode, check boundaries
    if (!examPeriodData.endDate) return true;
    const nextMonth = new Date(currentDate);
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    return nextMonth <= examPeriodData.endDate;
  };

  // Early return if no term is selected
  if (!termId) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
        <div className="text-center">
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Term Selected</h3>
          <p className="text-gray-600">Please select a term to view the assignment calendar.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 relative">
      {/* Header Box - Stats */}
      <div className="bg-white rounded-lg border-2 border-orange-300 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Overview</h2>
            <p className="text-gray-600">Intelligent exam scheduling with real-time conflict detection</p>
          </div>
          <div className="p-3 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl shadow-lg">
            <Sparkles className="h-8 w-8 text-white" />
          </div>
        </div>
        
        <div className="grid grid-cols-4 gap-6">
          <div className="bg-orange-50 rounded-lg p-4 text-center border border-orange-200">
            <div className="flex items-center justify-center mb-2">
              <BookOpen className="h-5 w-5 text-orange-600 mr-2" />
              <span className="text-sm font-medium text-orange-600">Total Exams</span>
            </div>
            <p className="text-3xl font-bold text-orange-600">{examPeriodData.stats.total}</p>
          </div>
          
          <div className="bg-green-50 rounded-lg p-4 text-center border border-green-200">
            <div className="flex items-center justify-center mb-2">
              <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
              <span className="text-sm font-medium text-green-600">Assigned TAs</span>
            </div>
            <p className="text-3xl font-bold text-green-600">{examPeriodData.stats.assigned}</p>
          </div>
          
          <div className="bg-orange-50 rounded-lg p-4 text-center border border-orange-200">
            <div className="flex items-center justify-center mb-2">
              <Target className="h-5 w-5 text-orange-600 mr-2" />
              <span className="text-sm font-medium text-orange-600">Need Assignment</span>
            </div>
            <p className="text-3xl font-bold text-orange-600">{examPeriodData.stats.unassigned}</p>
          </div>
          
          <div className="bg-red-50 rounded-lg p-4 text-center border border-red-200">
            <div className="flex items-center justify-center mb-2">
              <AlertTriangle className="h-5 w-5 text-red-600 mr-2" />
              <span className="text-sm font-medium text-red-600">Conflicts</span>
            </div>
            <p className="text-3xl font-bold text-red-600">{examPeriodData.stats.conflicts}</p>
          </div>
        </div>
      </div>

      {/* Controls Box */}
      <div className="bg-white rounded-lg border-2 border-orange-300 p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-4">
            <div className="flex items-center border border-gray-200 rounded-lg">
              <Button
                onClick={() => setViewMode('month')}
                variant="ghost"
                size="sm"
                className={`rounded-r-none ${viewMode === 'month' ? 'bg-orange-100 text-orange-700 hover:bg-orange-100' : ''}`}
              >
                Month
              </Button>
              <Button
                onClick={() => setViewMode('day')}
                variant="ghost"
                size="sm"
                className={`rounded-l-none ${viewMode === 'day' ? 'bg-orange-100 text-orange-700 hover:bg-orange-100' : ''}`}
              >
                Day
              </Button>
            </div>

            {/* Exam Period Info Box */}
            {examPeriodData.startDate && examPeriodData.endDate && (
              <div className="bg-orange-50 border border-orange-200 rounded-lg px-4 py-2">
                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4 text-orange-600" />
                  <span className="text-sm font-medium text-orange-800">Exam Period:</span>
                  <span className="text-sm text-orange-700">
                    {examPeriodData.startDate.toLocaleDateString('en-US', { 
                      month: 'short', 
                      day: 'numeric' 
                    })} - {examPeriodData.endDate.toLocaleDateString('en-US', { 
                      month: 'short', 
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center space-x-3">
            <Button
              onClick={goToPrevious}
              variant="outline"
              size="sm"
              disabled={!canGoToPrevious()}
              className="flex items-center gap-2"
            >
              <ChevronLeft className="h-4 w-4" />
              {viewMode === 'month' ? 'Previous Month' : 'Previous Day'}
            </Button>
            <Button
              onClick={goToToday}
              variant="outline"
              size="sm"
              className="bg-orange-500 text-white border-orange-500 hover:bg-orange-600 disabled:bg-gray-400 disabled:border-gray-400"
            >
              {viewMode === 'month' ? 'This Month' : 'Today'}
            </Button>
            <Button
              onClick={goToNext}
              variant="outline"
              size="sm"
              disabled={!canGoToNext()}
              className="flex items-center gap-2"
            >
              {viewMode === 'month' ? 'Next Month' : 'Next Day'}
              <ChevronRight className="h-4 w-4" />
            </Button>
            
            {/* Current Range Display */}
            <div className="text-sm font-medium text-gray-600 ml-2 px-3 py-2 border border-gray-300 rounded-lg bg-gray-50">
              {viewMode === 'month' && (
                `${currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}`
              )}
              {viewMode === 'day' && (
                `${currentDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}`
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search courses, instructors, or locations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
            />
          </div>
          
          <div className="relative">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as 'all' | 'assigned' | 'unassigned')}
              className="pl-4 pr-10 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 appearance-none cursor-pointer"
            >
              <option value="all">All Exams</option>
              <option value="assigned">Assigned</option>
              <option value="unassigned">Unassigned</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Revolutionary Calendar Grid */}
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden relative">
        {/* Animated Day Headers */}
        <div className="grid grid-cols-7 bg-gradient-to-r from-orange-50 via-orange-100 to-orange-50 border-b border-gray-200">
          {DAYS_OF_WEEK.map((day, index) => (
            <div key={day} className="relative">
              <div className="p-4 text-center">
                <div className="text-sm font-bold text-gray-900 mb-1">{day}</div>
                {viewMode === 'day' && index === currentDate.getDay() && (
                  <div className="text-lg font-semibold text-orange-600">
                    {currentDate.getDate()}
                  </div>
                )}
              </div>
              {/* Animated highlight bar for today */}
              {(viewMode === 'day' && index === currentDate.getDay() && currentDate.toDateString() === new Date().toDateString()) && (
                <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-8 h-1 bg-gradient-to-r from-orange-500 to-orange-600 rounded-full"></div>
              )}
            </div>
          ))}
        </div>

                {/* Ultra-Modern Calendar Days */}
        <div className={`grid ${
          viewMode === 'month' ? 'grid-cols-7' : 'grid-cols-1'
        } ${viewMode === 'month' ? 'min-h-[800px]' : 'min-h-[600px]'}`}>
          {(viewMode === 'month' ? monthDays : 
            [currentDate]
          ).map((date, i) => {
            // For month view, show schedules for selected date only on the selected day
            // For day view, show schedules for the current date
            const isSelectedDate = viewMode === 'month' && date.toDateString() === selectedDate.toDateString();
            const shouldShowSchedules = viewMode !== 'month' || isSelectedDate;
            const daySchedules = shouldShowSchedules 
              ? getSchedulesForDate(viewMode === 'month' ? selectedDate : date).filter(schedule => 
                  filteredSchedules.some(fs => fs.id === schedule.id)
                )
              : [];
            const isToday = date.toDateString() === new Date().toDateString();
            const isExamPeriod = examPeriodData.dates.some(examDate => 
              examDate.toDateString() === date.toDateString()
            );
            const isCurrentMonth = viewMode === 'month' ? date.getMonth() === currentDate.getMonth() : true;

            return (
              <div
                key={i}
                onClick={() => {
                  if (viewMode === 'month' && isExamPeriod) {
                    const newDate = new Date(date);
                    console.log('Clicked on exam period date in month view:', newDate.toDateString());
                    setSelectedDate(newDate);
                    setCurrentDate(newDate); // Sync currentDate with selectedDate
                    console.log('Updated selectedDate and currentDate to:', newDate.toDateString());
                  }
                }}
                className={`relative transition-all duration-300 ${
                  viewMode === 'month' ? (isExamPeriod ? 'p-2 cursor-pointer' : 'p-2 cursor-not-allowed') : 'p-4'
                } ${
                  viewMode === 'month' && isSelectedDate
                    ? 'bg-gradient-to-br from-orange-100 via-orange-50 to-orange-100 border-2 border-orange-400 z-10'
                    : 'border-r border-b border-gray-100'
                } ${
                  !(viewMode === 'month' && isSelectedDate) && (
                    isToday 
                      ? 'bg-gradient-to-br from-orange-50 via-white to-orange-100' 
                      : isExamPeriod 
                      ? 'bg-white' 
                      : viewMode === 'month' && !isCurrentMonth
                      ? 'bg-gray-100/50'
                      : viewMode === 'month' && !isExamPeriod
                      ? 'bg-gray-200/70 text-gray-400'
                      : 'bg-gray-50/50'
                  )
                } ${viewMode === 'month' && isExamPeriod ? 'hover:bg-gradient-to-br hover:from-orange-50 hover:to-orange-100' : ''} group`}
                style={{ 
                  minHeight: viewMode === 'day' ? '800px' : viewMode === 'month' ? '120px' : '300px' 
                }}
              >
                {/* Smart Date Header */}
                <div className={`${viewMode === 'month' ? 'mb-2' : 'mb-4'} ${
                  viewMode === 'month' ? '' : 'sticky top-0 bg-white/90 backdrop-blur-sm rounded-lg p-2 shadow-sm'
                }`}>
                  {(viewMode === 'day' || viewMode === 'month') && (
                    <div className={`${viewMode === 'month' ? 'text-sm' : 'text-2xl'} font-bold ${
                      isToday ? 'text-orange-600' : 
                      !isExamPeriod ? 'text-gray-400' : 
                      !isCurrentMonth ? 'text-gray-400' : 'text-gray-900'
                    }`}>
                      {date.getDate()}
                    </div>
                  )}
                </div>

                {/* Revolutionary Exam Schedule Cards */}
                <div className={viewMode === 'month' ? 'space-y-1' : 'space-y-3'}>
                  {daySchedules.map((schedule, scheduleIndex) => {
                    const scheduleAssignments = getAssignmentsForSchedule(schedule.id);
                    const isAssigned = scheduleAssignments.length > 0;
                    const isHovered = hoveredSchedule === schedule.id;

                    return (
                      <div
                        key={schedule.id}
                        onClick={() => handleScheduleClick(schedule)}
                        onMouseEnter={() => setHoveredSchedule(schedule.id)}
                        onMouseLeave={() => setHoveredSchedule(null)}
                        className={`relative group cursor-pointer transition-all duration-500 ${
                          viewMode === 'month'
                            ? 'bg-gradient-to-br from-orange-500 to-orange-600 border-orange-400 shadow-orange-300/50'
                            : isAssigned
                            ? 'bg-gradient-to-br from-green-50 via-white to-green-100 border-green-300 shadow-green-200/50'
                            : 'bg-gradient-to-br from-orange-50 via-white to-orange-100 border-orange-300 shadow-orange-200/50'
                        } ${
                          viewMode === 'month' 
                            ? 'rounded-lg border shadow-sm hover:shadow-md p-2' 
                            : 'rounded-2xl border-2 shadow-lg hover:shadow-2xl p-4'
                        }`}
                        style={{
                          animationDelay: `${scheduleIndex * 100}ms`
                        }}
                      >
                        {/* Animated Background Glow */}
                        <div className={`absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-20 transition-opacity duration-300 ${
                          isAssigned 
                            ? 'bg-gradient-to-br from-green-400 to-green-500' 
                            : 'bg-gradient-to-br from-orange-400 to-orange-500'
                        }`}></div>



                        {viewMode === 'month' ? (
                          /* Month view - Course Code and Time */
                          <div className="relative z-10 text-left">
                            <h4 className="text-xs font-bold text-white group-hover:text-orange-100 transition-colors mb-1">
                              {schedule.courseCode}
                            </h4>
                            <div className="text-xs text-orange-100 font-medium">
                              {formatTime(schedule.start)} - {formatTime(schedule.end)}
                            </div>
                          </div>
                        ) : (
                          /* Week and Day views - More details */
                          <>
                            {/* Course Code */}
                            <div className="relative z-10 mb-2">
                              <h4 className={`font-bold text-gray-900 group-hover:text-orange-700 transition-colors ${
                                viewMode === 'day' ? 'text-lg' : 'text-sm'
                              }`}>
                                {schedule.courseCode}
                              </h4>
                            </div>

                            {/* Course Name and Instructor - Day view only */}
                            {viewMode === 'day' && (
                              <div className="mb-3">
                                <p className="text-sm text-gray-600 font-medium truncate mb-1">
                                  {schedule.courseName}
                                </p>
                                {schedule.instructorName && (
                                  <p className="text-xs text-gray-500">
                                    {schedule.instructorName}
                                  </p>
                                )}
                              </div>
                            )}

                            {/* Time - Week and Day views */}
                            <div className="mb-2">
                              <div className="flex items-center gap-2 text-xs">
                                <div className="p-1 bg-orange-100 rounded-lg">
                                  <Timer className="h-3 w-3 text-orange-600" />
                                </div>
                                <span className="font-medium text-gray-700">
                                  {formatTime(schedule.start)} - {formatTime(schedule.end)}
                                </span>
                              </div>
                            </div>

                            {/* Location - Day view only */}
                            {viewMode === 'day' && schedule.location && (
                              <div className="mb-3">
                                <div className="flex items-center gap-2 text-sm">
                                  <div className="p-1 bg-orange-100 rounded-lg">
                                    <MapPin className="h-3 w-3 text-orange-600" />
                                  </div>
                                  <span className="text-gray-600">{schedule.location}</span>
                                </div>
                              </div>
                            )}

                            {/* Assignment Status - Week and Day views */}
                            {isAssigned ? (
                              viewMode === 'day' ? (
                                <div className="bg-green-100/80 backdrop-blur-sm rounded-xl p-3 border border-green-200">
                                  <div className="flex items-center gap-2 text-green-700">
                                    <UserCheck className="h-4 w-4" />
                                    <span className="font-semibold">
                                      {scheduleAssignments.length} TA{scheduleAssignments.length > 1 ? 's' : ''} Assigned
                                    </span>
                                  </div>
                                  <div className="text-xs text-green-600 mt-1">
                                    {scheduleAssignments.map(a => a.taName).join(', ')}
                                  </div>
                                </div>
                              ) : (
                                <div className="bg-green-100/80 rounded-lg p-2">
                                  <span className="text-xs font-semibold text-green-700">Assigned</span>
                                </div>
                              )
                            ) : (
                              viewMode === 'day' ? (
                                <div className="bg-orange-100/80 backdrop-blur-sm rounded-xl p-3 border border-orange-200 group-hover:bg-gradient-to-r group-hover:from-orange-100 group-hover:to-orange-200">
                                  <div className="flex items-center gap-2 text-orange-700">
                                    <Target className="h-4 w-4 group-hover:animate-ping" />
                                    <span className="font-semibold">Needs TA Assignment</span>
                                  </div>
                                  <div className="text-xs text-orange-600 mt-1">
                                    Click to assign a qualified TA
                                  </div>
                                </div>
                              ) : (
                                <div className="bg-orange-100/80 rounded-lg p-2">
                                  <span className="text-xs font-semibold text-orange-700">Need TA</span>
                                </div>
                              )
                            )}
                          </>
                        )}

                        {/* Hover Glow Effect */}
                        <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-orange-400/20 to-orange-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                      </div>
                    );
                  })}

                  {/* No Exams State */}
                  {daySchedules.length === 0 && shouldShowSchedules && (
                    <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                      <CalendarIcon className="h-12 w-12 mb-3 opacity-50" />
                      <p className="text-sm">No exams scheduled</p>
                      <p className="text-xs">
                        {viewMode === 'month' 
                          ? `for ${selectedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
                          : 'for this day'
                        }
                      </p>
                    </div>
                  )}
                </div>

                {/* Day Background Animation */}
                {isToday && (
                  <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-500 to-orange-600 animate-pulse">          </div>
        </div>
      )}
      
      {/* Toast notifications */}
      <Toaster />
    </div>
  );
})}
        </div>
      </div>

      {/* Revolutionary Assignment Modal */}
      {showAssignmentModal && selectedSchedule && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-6xl w-full max-h-[95vh] overflow-hidden relative">
            {/* Animated Background */}
            <div className="absolute inset-0 bg-gradient-to-br from-orange-50 via-white to-orange-100 opacity-50"></div>
            
            {/* Header */}
            <div className="relative z-10 px-8 py-6 border-b border-gray-200 bg-white/90 backdrop-blur-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl shadow-lg">
                    <UserCheck className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                      Smart TA Assignment
                    </h3>
                    <p className="text-gray-600 text-sm">AI-powered conflict detection and optimal matching</p>
                  </div>
                </div>
                <button
                  onClick={handleModalClose}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <XCircle className="h-6 w-6 text-gray-400 hover:text-gray-600" />
                </button>
              </div>
            </div>

            <div className="relative z-10 p-8 max-h-[80vh] overflow-y-auto">
              {/* Enhanced Exam Details */}
              <div className="bg-gradient-to-br from-orange-50 via-white to-orange-100 rounded-2xl p-6 mb-8 border border-orange-200 shadow-lg">
                <div className="flex items-center space-x-3 mb-4">
                  <BookOpen className="h-6 w-6 text-orange-600" />
                  <h4 className="text-xl font-bold text-gray-900">Exam Details</h4>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-orange-100 rounded-lg">
                        <BookOpen className="h-4 w-4 text-orange-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Course</p>
                        <p className="font-bold text-gray-900 text-lg">
                          {selectedSchedule.courseCode} - {selectedSchedule.courseName}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-orange-100 rounded-lg">
                        <CalendarIcon className="h-4 w-4 text-orange-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Date</p>
                        <p className="font-semibold text-gray-900">
                          {new Date(selectedSchedule.start).toLocaleDateString('en-US', { 
                            weekday: 'long', 
                            year: 'numeric', 
                            month: 'long', 
                            day: 'numeric' 
                          })}
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-orange-100 rounded-lg">
                        <Timer className="h-4 w-4 text-orange-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Time</p>
                        <p className="font-semibold text-gray-900">
                          {formatTime(selectedSchedule.start)} - {formatTime(selectedSchedule.end)}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-orange-100 rounded-lg">
                        <MapPin className="h-4 w-4 text-orange-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Location</p>
                        <p className="font-semibold text-gray-900">{selectedSchedule.location || 'TBD'}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Revolutionary TA Selection */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Available TAs */}
                <div>
                  <div className="flex items-center space-x-3 mb-6">
                    <UserCheck className="h-6 w-6 text-green-600" />
                    <h4 className="text-xl font-bold text-gray-900">Available TAs</h4>
                    {availableTAs.length > 0 && (
                      <Badge className="bg-green-500">
                        {availableTAs.length} available
                      </Badge>
                    )}
                  </div>
                  
                  {isLoadingTAs ? (
                    <div className="flex items-center justify-center py-12 bg-gradient-to-br from-orange-50 to-orange-100 rounded-2xl">
                      <div className="text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-4 border-orange-500 border-t-transparent mx-auto mb-4"></div>
                        <p className="text-gray-600 font-medium">Analyzing TA availability...</p>
                        <p className="text-gray-500 text-sm">Checking conflicts and qualifications</p>
                      </div>
                    </div>
                  ) : availableTAs.length === 0 ? (
                    <div className="text-center py-12 bg-gradient-to-br from-orange-50 to-orange-100 rounded-2xl border border-orange-200">
                      <AlertTriangle className="h-16 w-16 text-orange-400 mx-auto mb-4" />
                      <h5 className="text-xl font-bold text-orange-700 mb-2">No Available TAs</h5>
                      <p className="text-orange-600 mb-4">
                        {unavailableTAs.length > 0 
                          ? `All ${unavailableTAs.length} TAs have scheduling conflicts for this exam time`
                          : 'No qualified TAs found for this course'
                        }
                      </p>
                      <div className="flex justify-center">
                        {unavailableTAs.length > 0 && (
                          <Button 
                            className="bg-orange-500 text-white hover:bg-orange-600"
                            onClick={() => {
                              // Scroll to conflicts section or expand it
                              const conflictsSection = document.querySelector('[data-section="conflicts"]');
                              if (conflictsSection) {
                                conflictsSection.scrollIntoView({ behavior: 'smooth' });
                              }
                            }}
                          >
                            Review Conflicts
                          </Button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
                      {availableTAs.map((ta, index) => (
                        <div
                          key={ta.taId}
                          onClick={() => setSelectedTA(ta.taId)}
                          className={`relative group cursor-pointer transition-all duration-300 ${
                            selectedTA === ta.taId
                              ? 'ring-2 ring-orange-500 bg-gradient-to-br from-orange-50 to-orange-100 border-orange-300'
                              : 'hover:shadow-lg border-gray-200 bg-white hover:border-orange-200'
                          } rounded-2xl border p-4 shadow-sm`}
                          style={{ animationDelay: `${index * 100}ms` }}
                        >
                          <div className="flex items-center space-x-4">
                            <div className={`p-3 rounded-full ${
                              selectedTA === ta.taId 
                                ? 'bg-orange-500' 
                                : 'bg-green-100 group-hover:bg-green-200'
                            } transition-colors`}>
                              {selectedTA === ta.taId ? (
                                <CheckCircle className="h-5 w-5 text-white" />
                              ) : (
                                <Users className="h-5 w-5 text-green-600" />
                              )}
                            </div>
                            <div className="flex-1">
                              <h5 className="font-bold text-gray-900 group-hover:text-orange-700 transition-colors">
                                {ta.taName}
                              </h5>
                              <p className="text-sm text-gray-600">{ta.taEmail}</p>
                              <div className="flex items-center gap-2 mt-2">
                                <Badge className="bg-green-100 text-green-700 text-xs">
                                  ✓ Available
                                </Badge>
                                <Badge className="bg-orange-100 text-orange-700 text-xs">
                                  Qualified
                                </Badge>
                              </div>
                            </div>
                            {selectedTA === ta.taId && (
                              <Star className="h-5 w-5 text-green-500 animate-pulse" />
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Assigned TAs */}
                {assignedTAs.length > 0 && (
                  <div>
                    <div className="flex items-center space-x-3 mb-6">
                      <CheckCircle className="h-6 w-6 text-green-600" />
                      <h4 className="text-xl font-bold text-gray-900">Assigned TAs</h4>
                      <Badge className="bg-green-500">
                        {assignedTAs.length} assigned
                      </Badge>
                    </div>
                    
                    <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
                      {assignedTAs.map((ta, index) => (
                        <div
                          key={ta.taId}
                          className="bg-gradient-to-br from-green-50 to-green-100 rounded-2xl border border-green-200 p-4"
                          style={{ animationDelay: `${index * 100}ms` }}
                        >
                          <div className="flex items-center space-x-4">
                            <div className="p-3 bg-green-100 rounded-full">
                              <CheckCircle className="h-5 w-5 text-green-600" />
                            </div>
                            <div className="flex-1">
                              <h5 className="font-bold text-green-900">{ta.taName}</h5>
                              <p className="text-sm text-green-700">{ta.taEmail}</p>
                              <div className="flex items-center gap-2 mt-2">
                                <Badge className="bg-green-200 text-green-800 text-xs">
                                  ✓ Assigned
                                </Badge>
                                <Badge className="bg-blue-100 text-blue-700 text-xs">
                                  Confirmed
                                </Badge>
                              </div>
                            </div>
                            <Button
                              onClick={() => removeTA(ta.taId)}
                              disabled={isAssigning}
                              variant="outline"
                              size="sm"
                              className="text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300"
                            >
                              <Trash className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Conflicted TAs */}
                {unavailableTAs.length > 0 && (
                  <div data-section="conflicts">
                    <div className="flex items-center space-x-3 mb-6">
                      <AlertTriangle className="h-6 w-6 text-red-600" />
                      <h4 className="text-xl font-bold text-gray-900">Unavailable TAs</h4>
                      <Badge className="bg-red-500">
                        {unavailableTAs.length} conflicts
                      </Badge>
                    </div>
                    
                    <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
                      {unavailableTAs.map((ta, index) => (
                        <div
                          key={ta.taId}
                          className="bg-gradient-to-br from-red-50 to-pink-50 rounded-2xl border border-red-200 p-4"
                          style={{ animationDelay: `${index * 100}ms` }}
                        >
                          <div className="flex items-center space-x-4">
                            <div className="p-3 bg-red-100 rounded-full">
                              <XCircle className="h-5 w-5 text-red-600" />
                            </div>
                            <div className="flex-1">
                              <h5 className="font-bold text-red-900">{ta.taName}</h5>
                              <p className="text-sm text-red-700">{ta.taEmail}</p>
                              <div className="mt-2">
                                <Badge className="bg-red-200 text-red-800 text-xs">
                                  Scheduling Conflict
                                </Badge>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Enhanced Assignment Actions */}
              <div className="flex justify-between items-center mt-8 pt-6 border-t border-gray-200">
                <div className="text-sm text-gray-600">
                  {selectedTA ? (
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <span>Ready to assign {availableTAs.find(ta => ta.taId === selectedTA)?.taName}</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <Target className="h-4 w-4 text-orange-600" />
                      <span>Select a TA to continue</span>
                    </div>
                  )}
                </div>
                
                <div className="flex space-x-4">
                  <Button
                    onClick={handleModalClose}
                    variant="outline"
                    className="px-6 py-3 hover:bg-gray-50"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={assignTA}
                    disabled={!selectedTA || isAssigning}
                    className="px-8 py-3 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-semibold shadow-lg transition-all disabled:opacity-50"
                  >
                    {isAssigning ? (
                      <div className="flex items-center gap-2">
                        <RefreshCw className="h-4 w-4 animate-spin" />
                        Assigning...
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <Zap className="h-4 w-4" />
                        Assign TA
                      </div>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Toast notifications */}
      <Toaster />
    </div>
  );
} 