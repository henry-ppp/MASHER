'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { X, Users, UserPlus, Clock, Calendar, Search, Filter, Plus, Trash2, CheckCircle } from 'lucide-react';

// Types shared with other calendar components
interface CourseMeeting {
  id?: string;
  offeringId?: string;
  title?: string;
  courseTitle?: string;
  start?: Date;
  end?: Date;
  startTime?: string;
  endTime?: string;
  isCourseMeeting?: boolean;
  type?: string;
  description?: string;
  location?: string;
  dayOfWeek?: number;
  offeringSection?: string;
  section?: string;
  termCode?: string;
  termName?: string;
  instructor?: string;
}

interface TAData {
  id: string;
  name: string;
  email: string;
  currentLoad: number;
  availableHours: number;
  qualification: string;
  preferences?: string[];
}

interface Duty {
  id: string;
  name: string;
  hoursPerWeek: number;
  useSectionTime: boolean;
  meetingStart: Date | string;
  meetingEnd: Date | string;
}

interface Assignment {
  taId: string;
  dutyName: string;
  hoursPerWeek: number;
  useCourseMeetingTime: boolean;
  meetingStart?: string;
  meetingEnd?: string;
}

interface AssignTAModalProps {
  sectionMeetings: CourseMeeting[];
  onClose: () => void;
  onViewTADetail: (taId: string) => void;
  onAssign: (assignments: Assignment[]) => void;
  isOpen: boolean;
}

// Helper function to get day name from day number
const getDayName = (dayOfWeek: number): string => {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[dayOfWeek] || 'Unknown';
};

// Helper function to format time for input
const formatTimeForInput = (date: Date | string): string => {
  if (!date) return '';
  
  try {
    const d = date instanceof Date ? date : new Date(date);
    if (isNaN(d.getTime())) {
      console.log('Invalid date:', date);
      return '';
    }
    
    const hours = d.getHours().toString().padStart(2, '0');
    const minutes = d.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  } catch (error) {
    console.error('Error formatting time:', error, 'Input:', date);
    return '';
  }
};

// Helper function to parse time input
const parseTimeInput = (timeString: string, baseDate: Date | string): Date => {
  const d = baseDate ? new Date(baseDate) : new Date();
  const [hours, minutes] = timeString.split(':').map(Number);
  
  if (!isNaN(hours) && !isNaN(minutes)) {
    d.setHours(hours, minutes, 0, 0);
  }
  
  return d;
};

// Helper function to format time for display
const formatTimeForDisplay = (time: string | Date): string => {
  if (!time) return '';
  
  try {
    let date: Date;
    
    if (typeof time === 'string') {
      // Handle time strings like "14:30" or "2:30 PM"
      if (time.includes(':')) {
        const [hours, minutes] = time.split(':').map(Number);
        date = new Date();
        date.setHours(hours, minutes, 0, 0);
      } else {
        date = new Date(time);
      }
    } else {
      date = time;
    }
    
    if (isNaN(date.getTime())) {
      console.log('Invalid time:', time);
      return '';
    }
    
    return date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit', 
      hour12: true 
    });
  } catch (error) {
    console.error('Error formatting time for display:', error, 'Input:', time);
    return '';
  }
};

const AssignTAModal: React.FC<AssignTAModalProps> = ({ 
  sectionMeetings, 
  onClose, 
  onViewTADetail, 
  onAssign,
  isOpen 
}) => {
  const first = sectionMeetings[0];
  
  const [duties, setDuties] = useState<Duty[]>([
    {
      id: Date.now().toString(),
      name: 'Lab',
      hoursPerWeek: 0,
      useSectionTime: true,
      meetingStart: sectionMeetings[0]?.startTime || new Date(),
      meetingEnd: sectionMeetings[0]?.endTime || new Date()
    }
  ]);
  
  const [filters, setFilters] = useState({
    minHours: 0,
    maxHours: 12,
    qualification: '',
    search: ''
  });
  
  // State for TA list and selection
  const [taList, setTaList] = useState<TAData[]>([]);
  const [selectedTA, setSelectedTA] = useState<string | null>(null);
  const [loadingTAs, setLoadingTAs] = useState(false);
  
  // State for meeting times (used for API calls)
  const [meetingStart, setMeetingStart] = useState<Date>(new Date());
  const [meetingEnd, setMeetingEnd] = useState<Date>(new Date());

  // State for dynamically fetched section data
  const [sectionData, setSectionData] = useState<CourseMeeting[]>([]);
  const [loadingSectionData, setLoadingSectionData] = useState(false);

  const calculateSectionHours = () => {
    return sectionMeetings.reduce((sum, m) => {
      if (m.startTime && m.endTime) {
        const start = new Date(m.startTime);
        const end = new Date(m.endTime);
        const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
        return sum + hours;
      }
      return sum;
    }, 0);
  };

  // Fetch section data dynamically
  const fetchSectionData = async () => {
    if (!first?.offeringId) {
      // Fallback to passed props if no offeringId
      setSectionData(sectionMeetings);
      return;
    }
    
    try {
      setLoadingSectionData(true);
      const response = await fetch(`/api/calendar/courses/sections?offeringId=${first.offeringId}`);
      const data = await response.json();
      
      if (Array.isArray(data) && data.length > 0) {
        setSectionData(data);
      } else {
        // Fallback to passed props if API doesn't return expected format
        console.log('API returned unexpected format, using passed props:', data);
        setSectionData(sectionMeetings);
      }
    } catch (err) {
      console.error('Failed to fetch section data:', err);
      // Fallback to passed props on error
      setSectionData(sectionMeetings);
    } finally {
      setLoadingSectionData(false);
    }
  };

  // Initialize with section meeting times
  useEffect(() => {
    if (isOpen && first?.offeringId) {
      fetchSectionData();
    }
  }, [isOpen, first?.offeringId]);

  // Update duties when section data is loaded
  useEffect(() => {
    if (sectionData.length > 0) {
      // Find the first meeting with time data
      const firstMeetingWithTime = sectionData.find(m => m.startTime && m.endTime);
      
      if (firstMeetingWithTime) {
        setMeetingStart(new Date(firstMeetingWithTime.startTime));
        setMeetingEnd(new Date(firstMeetingWithTime.endTime));
        
        // Calculate total hours from section meetings
        const currentSection = first?.offeringSection || first?.section;
        const sectionMeetingsWithTime = sectionData.filter(m => 
          m.startTime && 
          m.endTime && 
          (m.offeringSection === currentSection || m.section === currentSection)
        );
        
        const calculatedHours = sectionMeetingsWithTime.reduce((total, meeting) => {
          console.log('Processing meeting for initial duty setup:', meeting);
          
          // Handle different time formats
          let start, end;
          
          if (typeof meeting.startTime === 'string' && typeof meeting.endTime === 'string') {
            // If times are in "HH:MM" format, create proper Date objects
            if (meeting.startTime.includes(':') && meeting.endTime.includes(':')) {
              const today = new Date();
              const [startHours, startMinutes] = meeting.startTime.split(':').map(Number);
              const [endHours, endMinutes] = meeting.endTime.split(':').map(Number);
              
              start = new Date(today);
              start.setHours(startHours, startMinutes, 0, 0);
              
              end = new Date(today);
              end.setHours(endHours, endMinutes, 0, 0);
              
              // If end time is before start time, it's likely the next day
              if (end <= start) {
                end.setDate(end.getDate() + 1);
              }
            } else {
              // Try parsing as ISO strings
              start = new Date(meeting.startTime);
              end = new Date(meeting.endTime);
            }
          } else {
            start = new Date(meeting.startTime);
            end = new Date(meeting.endTime);
          }
          
          if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
            const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
            console.log('Initial duty setup meeting hours:', { startTime: meeting.startTime, endTime: meeting.endTime, hours });
            return total + hours;
          } else {
            console.log('Invalid time format for initial duty setup, skipping meeting');
            return total;
          }
        }, 0);
        
        console.log('Initial duty setup calculated hours:', calculatedHours);
        
        // Initialize duties with section meeting times and calculated hours
        setDuties(prevDuties => 
          prevDuties.length > 0 
            ? prevDuties.map(duty => ({
                ...duty,
                hoursPerWeek: duty.useSectionTime ? calculatedHours : duty.hoursPerWeek,
                meetingStart: duty.useSectionTime ? new Date(firstMeetingWithTime.startTime) : duty.meetingStart,
                meetingEnd: duty.useSectionTime ? new Date(firstMeetingWithTime.endTime) : duty.meetingEnd
              }))
            : [{
                id: Date.now().toString(),
                name: 'Grading',
                hoursPerWeek: calculatedHours,
                useSectionTime: true,
                meetingStart: new Date(firstMeetingWithTime.startTime),
                meetingEnd: new Date(firstMeetingWithTime.endTime)
              }]
        );
      }
    }
  }, [sectionData]);

  // Fetch available TAs
  const fetchAvailableTAs = async () => {
    try {
      setLoadingTAs(true);
      const query = new URLSearchParams();
      
      // Use the first duty's meeting time if it has flexible time
      const flexibleDuty = duties.find(d => !d.useSectionTime);
      const currentSection = first?.offeringSection || first?.section;
      const sectionMeetingsWithTime = sectionData.filter(m => 
        m.startTime && 
        m.endTime && 
        (m.offeringSection === currentSection || m.section === currentSection)
      );
      const firstMeetingWithTime = sectionMeetingsWithTime[0];
      const startTime = flexibleDuty?.meetingStart || firstMeetingWithTime?.startTime;
      const endTime = flexibleDuty?.meetingEnd || firstMeetingWithTime?.endTime;
      
      if (startTime) query.append('meetingStart', new Date(startTime).toISOString());
      if (endTime) query.append('meetingEnd', new Date(endTime).toISOString());
      
      const res = await fetch(`/api/ta-assigning/available?${query.toString()}`);
      const data = await res.json();
      
      if (Array.isArray(data)) {
        setTaList(data);
      } else {
        console.warn('Expected array when fetching available TAs, received', data);
        setTaList([]);
      }
    } catch (err) {
      console.error('Failed to fetch available TAs', err);
      setTaList([]);
    } finally {
      setLoadingTAs(false);
    }
  };
  
  // Fetch TAs when component mounts or duties change
  useEffect(() => {
    fetchAvailableTAs();
  }, [duties, sectionData]);

  // Update maxHours filter when totalHours changes
  useEffect(() => {
    const totalHours = duties.reduce((sum, duty) => sum + duty.hoursPerWeek, 0);
    if (totalHours > 0) {
      setFilters(prev => ({ 
        ...prev, 
        minHours: totalHours,
        maxHours: Math.max(prev.maxHours, totalHours)
      }));
    }
  }, [duties]);

  // Validate and correct filter ranges
  const validateAndUpdateFilters = (updates: Partial<typeof filters>) => {
    setFilters(prev => {
      const newFilters = { ...prev, ...updates };
      
      // Ensure min is never greater than max
      if (newFilters.minHours > newFilters.maxHours) {
        // If min is set higher than max, adjust max to min
        if (updates.minHours !== undefined) {
          newFilters.maxHours = newFilters.minHours;
        }
        // If max is set lower than min, adjust min to max
        else if (updates.maxHours !== undefined) {
          newFilters.minHours = newFilters.maxHours;
        }
      }
      
      // Ensure min is never less than 0
      if (newFilters.minHours < 0) {
        newFilters.minHours = 0;
      }
      
      // Ensure max is never less than 0
      if (newFilters.maxHours < 0) {
        newFilters.maxHours = 0;
      }
      
      return newFilters;
    });
  };

  // Update a specific duty
  const updateDuty = (id: string, updates: Partial<Duty>) => {
    setDuties(prevDuties => 
      prevDuties.map(duty => {
        if (duty.id === id) {
          const updatedDuty = { ...duty, ...updates };
          
          // Ensure meeting times are Date objects
          if (updates.meetingStart !== undefined) {
            updatedDuty.meetingStart = updates.meetingStart instanceof Date 
              ? new Date(updates.meetingStart) 
              : new Date(updates.meetingStart || new Date());
          }
          
          if (updates.meetingEnd !== undefined) {
            updatedDuty.meetingEnd = updates.meetingEnd instanceof Date 
              ? new Date(updates.meetingEnd) 
              : new Date(updates.meetingEnd || new Date());
          }
          
          return updatedDuty;
        }
        return duty;
      })
    );
  };

  const handleTimeOptionChange = (dutyId: string, useSectionTime: boolean) => {
    console.log('handleTimeOptionChange called:', { dutyId, useSectionTime });
    console.log('Current duties:', duties);
    console.log('Section data:', sectionData);
    
    setDuties(duties.map(duty => {
      if (duty.id === dutyId) {
        const currentSection = first?.offeringSection || first?.section;
        console.log('Current section:', currentSection);
        
        const sectionMeetingsWithTime = sectionData.filter(m => 
          m.startTime && 
          m.endTime && 
          (m.offeringSection === currentSection || m.section === currentSection)
        );
        console.log('Filtered section meetings:', sectionMeetingsWithTime);
        
        const firstMeetingWithTime = sectionMeetingsWithTime[0];
        
        // Calculate total hours from section meetings if using section time
        let calculatedHours = duty.hoursPerWeek; // Default to current value
        console.log('Initial calculated hours:', calculatedHours);
        
        if (useSectionTime && sectionMeetingsWithTime.length > 0) {
          calculatedHours = sectionMeetingsWithTime.reduce((total, meeting) => {
            console.log('Processing meeting:', meeting);
            
            // Handle different time formats
            let start, end;
            
            if (typeof meeting.startTime === 'string' && typeof meeting.endTime === 'string') {
              // If times are in "HH:MM" format, create proper Date objects
              if (meeting.startTime.includes(':') && meeting.endTime.includes(':')) {
                const today = new Date();
                const [startHours, startMinutes] = meeting.startTime.split(':').map(Number);
                const [endHours, endMinutes] = meeting.endTime.split(':').map(Number);
                
                start = new Date(today);
                start.setHours(startHours, startMinutes, 0, 0);
                
                end = new Date(today);
                end.setHours(endHours, endMinutes, 0, 0);
                
                // If end time is before start time, it's likely the next day
                if (end <= start) {
                  end.setDate(end.getDate() + 1);
                }
              } else {
                // Try parsing as ISO strings
                start = new Date(meeting.startTime);
                end = new Date(meeting.endTime);
              }
            } else {
              start = new Date(meeting.startTime);
              end = new Date(meeting.endTime);
            }
            
            console.log('Parsed times:', { start, end, startValid: !isNaN(start.getTime()), endValid: !isNaN(end.getTime()) });
            
            if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
              const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
              console.log('Meeting hours calculation:', {
                startTime: meeting.startTime,
                endTime: meeting.endTime,
                start: start.toLocaleTimeString(),
                end: end.toLocaleTimeString(),
                hours: hours,
                total: total
              });
              return total + hours;
            } else {
              console.log('Invalid time format, skipping meeting');
              return total;
            }
          }, 0);
          
          console.log('Final calculated hours:', calculatedHours);
          
          // Ensure we have a valid number
          if (isNaN(calculatedHours) || calculatedHours <= 0) {
            calculatedHours = 0; // Fallback to default
            console.log('Using fallback hours:', calculatedHours);
          }
        } else if (useSectionTime) {
          // If using section time but no meetings found, use default
          calculatedHours = 0;
          console.log('No section meetings found, using default hours:', calculatedHours);
        }
        
        const updatedDuty = {
          ...duty,
          useSectionTime,
          hoursPerWeek: calculatedHours,
          meetingStart: useSectionTime ? firstMeetingWithTime?.startTime : duty.meetingStart,
          meetingEnd: useSectionTime ? firstMeetingWithTime?.endTime : duty.meetingEnd
        };
        
        console.log('Updated duty:', updatedDuty);
        return updatedDuty;
      }
      return duty;
    }));
  };
  
  // Add a new duty
  const addDuty = () => {
    const currentSection = first?.offeringSection || first?.section;
    const sectionMeetingsWithTime = sectionData.filter(m => 
      m.startTime && 
      m.endTime && 
      (m.offeringSection === currentSection || m.section === currentSection)
    );
    const firstMeetingWithTime = sectionMeetingsWithTime[0];
    
    // Calculate total hours from section meetings
    const calculatedHours = sectionMeetingsWithTime.reduce((total, meeting) => {
      console.log('Processing meeting for new duty:', meeting);
      
      // Handle different time formats
      let start, end;
      
      if (typeof meeting.startTime === 'string' && typeof meeting.endTime === 'string') {
        // If times are in "HH:MM" format, create proper Date objects
        if (meeting.startTime.includes(':') && meeting.endTime.includes(':')) {
          const today = new Date();
          const [startHours, startMinutes] = meeting.startTime.split(':').map(Number);
          const [endHours, endMinutes] = meeting.endTime.split(':').map(Number);
          
          start = new Date(today);
          start.setHours(startHours, startMinutes, 0, 0);
          
          end = new Date(today);
          end.setHours(endHours, endMinutes, 0, 0);
          
          // If end time is before start time, it's likely the next day
          if (end <= start) {
            end.setDate(end.getDate() + 1);
          }
        } else {
          // Try parsing as ISO strings
          start = new Date(meeting.startTime);
          end = new Date(meeting.endTime);
        }
      } else {
        start = new Date(meeting.startTime);
        end = new Date(meeting.endTime);
      }
      
      if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
        const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
        console.log('New duty meeting hours:', { startTime: meeting.startTime, endTime: meeting.endTime, hours });
        return total + hours;
      } else {
        console.log('Invalid time format for new duty, skipping meeting');
        return total;
      }
    }, 0);
    
    console.log('New duty calculated hours:', calculatedHours);
    
    setDuties([
      ...duties,
      {
        id: Date.now().toString(),
        name: 'New Duty',
        hoursPerWeek: calculatedHours || 0,
        useSectionTime: true,
        meetingStart: firstMeetingWithTime?.startTime || new Date(),
        meetingEnd: firstMeetingWithTime?.endTime || new Date()
      }
    ]);
  };
  
  // Remove a duty
  const removeDuty = (id: string) => {
    if (duties.length > 1) {
      setDuties(duties.filter(duty => duty.id !== id));
    }
  };
  
  // Handle confirm button click
  const handleConfirm = () => {
    if (!selectedTA) return;
    
    const assignments = duties.map(duty => {
      const assignment: Assignment = {
        taId: selectedTA,
        dutyName: duty.name,
        hoursPerWeek: duty.hoursPerWeek,
        useCourseMeetingTime: duty.useSectionTime,
      };
      
      if (!duty.useSectionTime) {
        assignment.meetingStart = duty.meetingStart instanceof Date 
          ? duty.meetingStart.toISOString() 
          : duty.meetingStart;
        assignment.meetingEnd = duty.meetingEnd instanceof Date 
          ? duty.meetingEnd.toISOString() 
          : duty.meetingEnd;
      }
      
      return assignment;
    });
    
    onAssign(assignments);
    onClose();
  };

  const filteredTAs = useMemo(() => {
    return taList.filter(ta => {
      // Filter by available hours
      if (filters.minHours > 0 && ta.availableHours < filters.minHours) return false;
      if (filters.maxHours < 40 && ta.availableHours > filters.maxHours) return false;
      
      // Filter by qualification
      if (filters.qualification && ta.qualification !== filters.qualification) return false;
      
      // Filter by search term (name or email)
      const searchTerm = filters.search.toLowerCase();
      if (searchTerm && 
          !ta.name.toLowerCase().includes(searchTerm) && 
          !ta.email.toLowerCase().includes(searchTerm)) {
        return false;
      }
      
      return true;
    });
  }, [taList, filters]);

  const totalHours = duties.reduce((sum, duty) => sum + duty.hoursPerWeek, 0);
  const selectedTAData = taList.find(ta => ta.id === selectedTA);

  // Use sectionData for display instead of sectionMeetings
  const currentSectionData = sectionData.length > 0 ? sectionData : sectionMeetings;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-2xl w-11/12 max-w-6xl max-h-[95vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Assign Teaching Assistant</h2>
            <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
              <span className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                {currentSectionData[0]?.courseTitle} - Section {currentSectionData[0]?.offeringSection || currentSectionData[0]?.section}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                {loadingSectionData ? (
                  <span>Loading section data...</span>
                ) : (
                  <span>{currentSectionData.length} meeting{currentSectionData.length !== 1 ? 's' : ''} per week</span>
                )}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            title="Close"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="flex-1 overflow-hidden flex">
          {/* Left Panel - Duties Configuration */}
          <div className="w-1/2 p-6 border-r border-gray-200 overflow-y-auto">
            <div className="space-y-6">
              {/* Duties Section */}
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <Users className="w-5 h-5 text-blue-600" />
                    Duties Configuration
                  </h3>
                  <button
                    onClick={addDuty}
                    className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    Add Duty
                  </button>
                </div>
                
                <div className="space-y-4">
                  {duties.map((duty, index) => (
                    <div key={duty.id} className="border border-gray-200 rounded-lg p-4 bg-white shadow-sm hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-medium">
                            {index + 1}
                          </div>
                          <h4 className="font-medium text-gray-900">Duty {index + 1}</h4>
                        </div>
                        {duties.length > 1 && (
                          <button
                            onClick={() => removeDuty(duty.id)}
                            className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded transition-colors"
                            title="Remove duty"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Duty Name</label>
                          <input
                            value={duty.name}
                            onChange={e => updateDuty(duty.id, { name: e.target.value })}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                            placeholder="e.g., Grading, Office Hours, Lab Assistant"
                          />
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Hours per Week</label>
                          <input
                            type="number"
                            min={1}
                            max={40}
                            value={duty.hoursPerWeek || ''}
                            onChange={e => {
                              const value = e.target.value;
                              const numValue = value === '' ? 0 : Number(value);
                              console.log('Hours input changed:', { value, numValue });
                              updateDuty(duty.id, { hoursPerWeek: numValue });
                            }}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                          />
                        </div>
                      </div>
                      
                      <div className="mt-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Meeting Time</label>
                        
                        <div className="flex gap-3 mb-3">
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="radio"
                              name={`time-${duty.id}`}
                              checked={duty.useSectionTime}
                              onChange={() => handleTimeOptionChange(duty.id, true)}
                              className="text-blue-600 focus:ring-blue-500"
                            />
                            <span className="text-sm font-medium">Same as Section Time</span>
                          </label>
                          
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="radio"
                              name={`time-${duty.id}`}
                              checked={!duty.useSectionTime}
                              onChange={() => handleTimeOptionChange(duty.id, false)}
                              className="text-blue-600 focus:ring-blue-500"
                            />
                            <span className="text-sm font-medium">Flexible</span>
                          </label>
                        </div>
                        
                        {/* Dynamic Time Display */}
                        {duty.useSectionTime && (() => {
                          // Filter meetings to only show those for the current section
                          const currentSection = first?.offeringSection || first?.section;
                          const meetingsWithTime = sectionData.filter(m => 
                            m.startTime && 
                            m.endTime && 
                            (m.offeringSection === currentSection || m.section === currentSection)
                          );
                          console.log('Section data:', sectionData);
                          console.log('Current section:', currentSection);
                          console.log('Filtered meetings with time:', meetingsWithTime);
                          
                          if (meetingsWithTime.length > 0) {
                            return (
                              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                                <div className="space-y-1">
                                  {meetingsWithTime.map((meeting, index) => (
                                    <div key={index} className="text-sm text-blue-800">
                                      <span className="font-medium">{getDayName(meeting.dayOfWeek || 0)}:</span>
                                      <span className="ml-2">
                                        {formatTimeForDisplay(meeting.startTime)} - {formatTimeForDisplay(meeting.endTime)}
                                      </span>
                                      {meeting.location && (
                                        <span className="ml-2 text-blue-600">({meeting.location})</span>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            );
                          } else {
                            // Try fallback to original sectionMeetings
                            const fallbackMeetings = sectionMeetings.filter(m => 
                              m.startTime && 
                              m.endTime && 
                              (m.offeringSection === currentSection || m.section === currentSection)
                            );
                            if (fallbackMeetings.length > 0) {
                              return (
                                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                                  <div className="flex items-center gap-2 mb-2">
                                    <Clock className="w-4 h-4 text-blue-600" />
                                    <span className="font-medium text-blue-900">Section Times</span>
                                  </div>
                                  <div className="space-y-1">
                                    {fallbackMeetings.map((meeting, index) => (
                                      <div key={index} className="text-sm text-blue-800">
                                        <span className="font-medium">{getDayName(meeting.dayOfWeek || 0)}:</span>
                                        <span className="ml-2">
                                          {formatTimeForDisplay(meeting.startTime)} - {formatTimeForDisplay(meeting.endTime)}
                                        </span>
                                        {meeting.location && (
                                          <span className="ml-2 text-blue-600">({meeting.location})</span>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              );
                            } else {
                              return (
                                <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                                  <div className="flex items-center gap-2">
                                    <Clock className="w-4 h-4 text-yellow-600" />
                                    <span className="font-medium text-yellow-900">No section times available</span>
                                  </div>
                                </div>
                              );
                            }
                          }
                        })()}
                        {!duty.useSectionTime && (
                          <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg">
                            <div className="flex items-center gap-2">
                              <Clock className="w-4 h-4 text-gray-600" />
                              <span className="font-medium text-gray-900">No required meeting time</span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                
                {/* Summary */}
                <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-blue-900">Total Hours Required:</span>
                    <span className="text-lg font-bold text-blue-900">{totalHours} hours/week</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel - TA Selection */}
          <div className="w-1/2 p-6 overflow-y-auto">
            <div className="space-y-6">
              {/* Filters */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Filter className="w-5 h-5 text-gray-600" />
                  Filter Available TAs
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Available Hours Range</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="0"
                        max="40"
                        value={filters.minHours}
                        onChange={(e) => validateAndUpdateFilters({ minHours: +e.target.value })}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Min"
                      />
                      <span className="text-gray-500">-</span>
                      <input
                        type="number"
                        min="0"
                        max={Math.max(40, totalHours)}
                        value={filters.maxHours}
                        onChange={(e) => validateAndUpdateFilters({ maxHours: +e.target.value })}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Max"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Academic Level</label>
                    <select
                      value={filters.qualification}
                      onChange={(e) => setFilters({...filters, qualification: e.target.value})}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">All Levels</option>
                      <option value="undergrad">Undergraduate</option>
                      <option value="masters">Masters</option>
                      <option value="phd">PhD</option>
                    </select>
                  </div>
                </div>
                
                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Search TAs</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search by name or email..."
                      value={filters.search}
                      onChange={(e) => setFilters({...filters, search: e.target.value})}
                      className="w-full border border-gray-300 rounded-lg pl-10 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* TA List */}
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <Users className="w-5 h-5 text-green-600" />
                    Available Teaching Assistants
                    {filteredTAs.length !== taList.length && (
                      <span className="text-sm font-normal text-gray-500 ml-2">
                        ({filteredTAs.length} of {taList.length})
                      </span>
                    )}
                  </h3>
                </div>

                {loadingTAs ? (
                  <div className="flex justify-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-80 overflow-y-auto">
                    {filteredTAs.length === 0 ? (
                      <div className="text-center py-12 text-gray-500">
                        <Users className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                        <p className="text-lg font-medium">No TAs match the current filters</p>
                        <p className="text-sm">Try adjusting your search criteria</p>
                      </div>
                    ) : (
                      filteredTAs.map(ta => (
                        <div
                          key={ta.id}
                          className={`border rounded-lg p-4 cursor-pointer transition-all ${
                            selectedTA === ta.id 
                              ? 'border-blue-500 bg-blue-50 shadow-md' 
                              : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                          }`}
                          onClick={() => setSelectedTA(ta.id)}
                        >
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <h4 className="font-semibold text-gray-900">{ta.name}</h4>
                                {selectedTA === ta.id && (
                                  <CheckCircle className="w-5 h-5 text-blue-600" />
                                )}
                              </div>
                              <p className="text-sm text-gray-600 mb-1">{ta.email}</p>
                              <div className="flex items-center gap-4 text-xs text-gray-500">
                                <span className="capitalize">{ta.qualification}</span>
                                <span>•</span>
                                <span>Current: {ta.currentLoad}h</span>
                                <span>•</span>
                                <span className="font-medium text-green-600">Available: {ta.availableHours}h</span>
                              </div>
                            </div>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onViewTADetail(ta.id);
                              }}
                              className="text-blue-600 hover:text-blue-800 text-xs font-medium px-3 py-1 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors"
                            >
                              View Details
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>

              {/* Selection Summary */}
              {selectedTAData && (
                <div className="mt-6 p-4 bg-green-50 rounded-lg border border-green-200">
                  <div className="flex items-center gap-3 mb-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <h4 className="font-semibold text-green-900">Selected TA</h4>
                  </div>
                  <div className="text-sm text-green-800">
                    <p className="font-medium">{selectedTAData.name}</p>
                    <p className="text-green-700">{selectedTAData.email}</p>
                    <div className="flex items-center gap-4 mt-2">
                      <span>Available: {selectedTAData.availableHours}h</span>
                      <span>Required: {totalHours}h</span>
                      <span className={`font-medium ${selectedTAData.availableHours >= totalHours ? 'text-green-600' : 'text-red-600'}`}>
                        {selectedTAData.availableHours >= totalHours ? '✓ Sufficient hours' : '⚠ Insufficient hours'}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50">
          <button
            onClick={onClose}
            className="px-6 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            disabled={!selectedTA}
            onClick={handleConfirm}
            className="px-6 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed rounded-lg transition-colors flex items-center gap-2"
          >
            <UserPlus className="w-4 h-4" />
            Assign TA
          </button>
        </div>
      </div>
    </div>
  );
};

export default AssignTAModal;
