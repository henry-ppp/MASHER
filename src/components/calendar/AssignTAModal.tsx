'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { X, Users, UserPlus, Clock, Calendar, Search, Filter } from 'lucide-react';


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

// Helper function to format time for time input
const formatTimeForInput = (date: Date | string): string => {
  if (!date) return '';
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) return '';
  
  const hours = d.getHours().toString().padStart(2, '0');
  const minutes = d.getMinutes().toString().padStart(2, '0');
  return `${hours}:${minutes}`;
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
      name: 'Grading',
      hoursPerWeek: 5,
      useSectionTime: true,
      meetingStart: sectionMeetings[0]?.startTime || new Date(),
      meetingEnd: sectionMeetings[0]?.endTime || new Date()
    }
  ]);
  
  const [filters, setFilters] = useState({
    minHours: 0,
    maxHours: 40,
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

  // Initialize with section meeting times
  useEffect(() => {
    if (sectionMeetings[0]?.startTime && sectionMeetings[0]?.endTime) {
      setMeetingStart(new Date(sectionMeetings[0].startTime));
      setMeetingEnd(new Date(sectionMeetings[0].endTime));
      
      // Initialize duties with section meeting times
      setDuties(prevDuties => 
        prevDuties.length > 0 
          ? prevDuties 
          : [{
              id: Date.now().toString(),
              name: 'Grading',
              hoursPerWeek: 5,
              useSectionTime: true,
              meetingStart: new Date(sectionMeetings[0].startTime),
              meetingEnd: new Date(sectionMeetings[0].endTime)
            }]
      );
    }
  }, [sectionMeetings, isOpen]);

  // Fetch available TAs
  const fetchAvailableTAs = async () => {
    try {
      setLoadingTAs(true);
      const query = new URLSearchParams();
      
      // Use the first duty's meeting time if it has flexible time
      const flexibleDuty = duties.find(d => !d.useSectionTime);
      const startTime = flexibleDuty?.meetingStart || sectionMeetings[0]?.startTime;
      const endTime = flexibleDuty?.meetingEnd || sectionMeetings[0]?.endTime;
      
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
  }, [duties]);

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
    setDuties(duties.map(duty => {
      if (duty.id === dutyId) {
        return {
          ...duty,
          useSectionTime,
          meetingStart: useSectionTime ? sectionMeetings[0]?.startTime : duty.meetingStart,
          meetingEnd: useSectionTime ? sectionMeetings[0]?.endTime : duty.meetingEnd
        };
      }
      return duty;
    }));
  };
  
  // Add a new duty
  const addDuty = () => {
    setDuties([
      ...duties,
      {
        id: Date.now().toString(),
        name: 'New Duty',
        hoursPerWeek: 5,
        useSectionTime: true,
        meetingStart: sectionMeetings[0]?.startTime || new Date(),
        meetingEnd: sectionMeetings[0]?.endTime || new Date()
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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg shadow-lg w-4/5 max-w-5xl max-h-[90vh] overflow-y-auto p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-start mb-4">
          <div>
            <h2 className="text-xl font-semibold text-gray-800">Assign TA</h2>
            <p className="text-sm text-gray-600 mt-1">
              {first.courseTitle} - Section {first.offeringSection || first.section}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
            title="Close"
          >
            <X className="h-6 w-6 text-gray-500 hover:text-gray-700" />
          </button>
        </div>

        {/* Duties List */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-lg font-semibold text-gray-800">Duties</h3>
            <button
              onClick={addDuty}
              className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
            >
              <span>+ Add Duty</span>
            </button>
          </div>
          
          <div className="space-y-4">
            {duties.map((duty, index) => (
              <div key={duty.id} className="border rounded-lg p-4 bg-gray-50">
                <div className="flex justify-between items-center mb-3">
                  <h4 className="font-medium">Duty {index + 1}</h4>
                  {duties.length > 1 && (
                    <button
                      onClick={() => removeDuty(duty.id)}
                      className="text-red-500 hover:text-red-700 text-sm"
                    >
                      Remove
                    </button>
                  )}
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Duty Name</label>
                    <input
                      value={duty.name}
                      onChange={e => updateDuty(duty.id, { name: e.target.value })}
                      className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Hours / Week</label>
                    <input
                      type="number"
                      min={1}
                      value={duty.hoursPerWeek}
                      onChange={e => updateDuty(duty.id, { hoursPerWeek: Number(e.target.value) })}
                      className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Meeting Time</label>
                    <select
                      value={duty.useSectionTime ? 'section' : 'flexible'}
                      onChange={(e) => handleTimeOptionChange(duty.id, e.target.value === 'section')}
                      className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="section">Same as section</option>
                      <option value="flexible">Flexible</option>
                    </select>
                  </div>
                </div>
                
                {!duty.useSectionTime && (
                  <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
                      <input
                        type="time"
                        value={formatTimeForInput(duty.meetingStart)}
                        onChange={e => {
                          const newDate = parseTimeInput(e.target.value, duty.meetingStart || new Date());
                          updateDuty(duty.id, { meetingStart: newDate });
                        }}
                        className="w-full border rounded px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">End Time</label>
                      <input
                        type="time"
                        value={formatTimeForInput(duty.meetingEnd)}
                        onChange={e => {
                          const newDate = parseTimeInput(e.target.value, duty.meetingEnd || new Date());
                          updateDuty(duty.id, { meetingEnd: newDate });
                        }}
                        className="w-full border rounded px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* TA Filtering */}
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <h3 className="font-medium">Filter TAs</h3>
            
            <div className="flex-1 flex flex-col sm:flex-row gap-4 items-start sm:items-center">
              {/* Hours Range */}
              <div className="flex items-center gap-2">
                <div className="w-24">
                  <label className="block text-xs text-gray-500 mb-1">Min Hours</label>
                  <input
                    type="number"
                    min="0"
                    max="40"
                    value={filters.minHours}
                    onChange={(e) => setFilters({...filters, minHours: +e.target.value})}
                    className="w-full border rounded px-2 py-1 text-sm"
                  />
                </div>
                <span className="mt-5">-</span>
                <div className="w-24">
                  <label className="block text-xs text-gray-500 mb-1">Max Hours</label>
                  <input
                    type="number"
                    min="0"
                    max="40"
                    value={filters.maxHours}
                    onChange={(e) => setFilters({...filters, maxHours: +e.target.value})}
                    className="w-full border rounded px-2 py-1 text-sm"
                  />
                </div>
              </div>

              {/* Qualification Filter */}
              <div className="w-36">
                <label className="block text-xs text-gray-500 mb-1">Qualification</label>
                <select
                  value={filters.qualification}
                  onChange={(e) => setFilters({...filters, qualification: e.target.value})}
                  className="w-full border rounded px-2 py-1 text-sm"
                >
                  <option value="">All Levels</option>
                  <option value="undergrad">Undergraduate</option>
                  <option value="masters">Masters</option>
                  <option value="phd">PhD</option>
                </select>
              </div>
            </div>

            {/* Search - Right-aligned with visual separation */}
            <div className="border-l pl-4 ml-4">
              <label className="block text-xs text-gray-500 mb-1">Search TAs</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Name or email..."
                  value={filters.search}
                  onChange={(e) => setFilters({...filters, search: e.target.value})}
                  className="w-full md:w-48 border rounded pl-8 pr-2 py-1 text-sm"
                />
                <svg
                  className="absolute left-2.5 top-2 h-3.5 w-3.5 text-gray-400"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* TA List */}
        <div>
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-1">
              <Users className="w-4 h-4" /> Available TAs
              {filteredTAs.length !== taList.length && (
                <span className="text-sm font-normal text-gray-500 ml-1">
                  (Showing {filteredTAs.length} of {taList.length})
                </span>
              )}
            </h3>
          </div>

          {loadingTAs ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            </div>
          ) : (
            <ul className="space-y-3 max-h-60 overflow-y-auto pr-2">
              {filteredTAs.length === 0 ? (
                <div className="text-center py-6 text-gray-500">
                  No TAs match the current filters.
                </div>
              ) : (
                filteredTAs.map(ta => (
                  <li
                    key={ta.id}
                    className={`border rounded p-3 cursor-pointer ${selectedTA === ta.id ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200 hover:bg-gray-50'}`}
                    onClick={() => setSelectedTA(ta.id)}
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="font-medium text-gray-800">{ta.name}</p>
                        <p className="text-xs text-gray-600">{ta.email}</p>
                        <p className="text-xs text-gray-600">Qualification: {ta.qualification}</p>
                      </div>
                      <div className="text-right text-xs">
                        <p className="text-gray-600">Current Load: <span className="font-medium">{ta.currentLoad}h</span></p>
                        <p className="text-gray-600">Available: <span className="font-medium">{ta.availableHours}h</span></p>
                      </div>
                    </div>
                    <div className="mt-2 flex gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onViewTADetail(ta.id);
                        }}
                        className="text-indigo-600 hover:text-indigo-800 text-xs font-medium px-2 py-1 border border-indigo-200 rounded hover:bg-indigo-50"
                      >
                        View Details
                      </button>
                    </div>
                  </li>
                ))
              )}
            </ul>
          )}
        </div>

        {/* Footer */}
        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded"
          >
            Cancel
          </button>
          <button
            disabled={!selectedTA}
            onClick={handleConfirm}
            className="px-4 py-2 text-sm font-medium text-white bg-green-600 hover:bg-green-700 rounded disabled:opacity-50"
          >
            Confirm Assignment
          </button>
        </div>
      </div>
    </div>
  );
};

export default AssignTAModal;
