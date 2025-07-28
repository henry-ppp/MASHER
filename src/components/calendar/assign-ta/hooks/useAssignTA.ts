'use client';

import { useState, useEffect, useCallback } from 'react';
import { Duty, TAData, Filters, CourseMeeting, Assignment } from '../types';

export const useAssignTA = (
  sectionMeetings: CourseMeeting[],
  isOpen: boolean
) => {
  // Calculate total section meeting time in hours
  const totalSectionHours = sectionMeetings.reduce((sum, m) => {
    let start, end;
    if (typeof m.startTime === 'string' && typeof m.endTime === 'string') {
      if (m.startTime.includes(':') && m.endTime.includes(':')) {
        const today = new Date();
        const [startHours, startMinutes] = m.startTime.split(':').map(Number);
        const [endHours, endMinutes] = m.endTime.split(':').map(Number);
        start = new Date(today);
        start.setHours(startHours, startMinutes, 0, 0);
        end = new Date(today);
        end.setHours(endHours, endMinutes, 0, 0);
        if (end <= start) {
          end.setDate(end.getDate() + 1);
        }
      } else {
        start = new Date(m.startTime);
        end = new Date(m.endTime);
      }
    } else {
      start = new Date(m.startTime);
      end = new Date(m.endTime);
    }
    if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
      const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
      return sum + hours;
    }
    return sum;
  }, 0);

  const [duties, setDuties] = useState<Duty[]>([
    {
      id: Date.now().toString(),
      name: 'Type duty name here (e.g. Lab)',
      hoursPerWeek: totalSectionHours,
      useSectionTime: true,
      meetingStart: sectionMeetings[0]?.startTime || new Date(),
      meetingEnd: sectionMeetings[0]?.endTime || new Date()
    }
  ]);
  
  const [filters, setFilters] = useState<Filters>({
    minHours: 0,
    maxHours: 12,
    qualification: '',
    search: ''
  });
  
  const [taList, setTaList] = useState<TAData[]>([]);
  const [selectedTA, setSelectedTA] = useState<string | null>(null);
  const [loadingTAs, setLoadingTAs] = useState(false);
  
  const [sectionData, setSectionData] = useState<CourseMeeting[]>([]);
  const [loadingSectionData, setLoadingSectionData] = useState(false);

  // Use sectionMeetings directly instead of fetching
  useEffect(() => {
    setSectionData(sectionMeetings);
  }, [sectionMeetings]);

  // Fetch available TAs
  const fetchAvailableTAs = useCallback(async () => {
    try {
      setLoadingTAs(true);
      const query = new URLSearchParams();
      
      // Extract term information from section meetings
      const termCode = sectionMeetings[0]?.termCode;
      const termName = sectionMeetings[0]?.termName;
      
      console.log('🔍 [DEBUG] Term information from section meetings:', {
        termCode,
        termName,
        sectionMeetings: sectionMeetings.map(m => ({ termCode: m.termCode, termName: m.termName }))
      });
      
      // Add term filter if available
      if (termCode) {
        query.append('termCode', termCode);
        console.log('🔍 [DEBUG] Added termCode filter:', termCode);
      }
      
      // Use the first duty's meeting time if it has flexible time
      const flexibleDuty = duties.find(d => !d.useSectionTime);
      const currentSection = sectionMeetings[0]?.offeringSection || sectionMeetings[0]?.section;
      const sectionMeetingsWithTime = sectionData.filter(m => 
        m.startTime && 
        m.endTime && 
        (m.offeringSection === currentSection || m.section === currentSection)
      );
      const firstMeetingWithTime = sectionMeetingsWithTime[0];
      const startTime = flexibleDuty?.meetingStart || firstMeetingWithTime?.startTime;
      const endTime = flexibleDuty?.meetingEnd || firstMeetingWithTime?.endTime;
      
      console.log('🔍 [DEBUG] Time requirements for availability check:', {
        duties,
        flexibleDuty,
        currentSection,
        sectionMeetingsWithTime,
        firstMeetingWithTime,
        startTime,
        endTime
      });
      
      // Only add meeting time parameters if they are valid dates
      if (startTime) {
        const startDate = new Date(startTime);
        if (!isNaN(startDate.getTime())) {
          query.append('meetingStart', startDate.toISOString());
        }
      }
      if (endTime) {
        const endDate = new Date(endTime);
        if (!isNaN(endDate.getTime())) {
          query.append('meetingEnd', endDate.toISOString());
        }
      }
      
      // Add filter parameters
      if (filters.minHours > 0) query.append('minHours', filters.minHours.toString());
      if (filters.maxHours < 40) query.append('maxHours', filters.maxHours.toString());
      if (filters.qualification) query.append('qualification', filters.qualification);
      if (filters.search) query.append('search', filters.search);
      
      const token = localStorage.getItem('token');
      console.log('🔍 [DEBUG] Fetching available TAs with query:', query.toString());
      
      const res = await fetch(`/api/ta-assigning/available?${query.toString()}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      const data = await res.json();
      
      console.log('🔍 [DEBUG] Available TAs API response:', {
        status: res.status,
        dataLength: Array.isArray(data) ? data.length : 'not array',
        data: data
      });
      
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
  }, [duties, sectionData, filters, sectionMeetings]);

  // Initialize with section meeting times
  useEffect(() => {
    if (isOpen && sectionMeetings[0]?.offeringId) {
      // fetchSectionData(); // Removed as per edit hint
    }
  }, [isOpen, sectionMeetings]); // Removed fetchSectionData from dependencies

  // Fetch TAs when component mounts, duties change, or filters change
  useEffect(() => {
    fetchAvailableTAs();
  }, [fetchAvailableTAs]);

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

  // Update a specific duty
  const updateDuty = useCallback((id: string, updates: Partial<Duty>) => {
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
  }, []);

  const handleTimeOptionChange = useCallback((dutyId: string, useSectionTime: boolean) => {
    setDuties(duties.map(duty => {
      if (duty.id === dutyId) {
        const currentSection = sectionMeetings[0]?.offeringSection || sectionMeetings[0]?.section;
        const sectionMeetingsWithTime = sectionData.filter(m => 
          m.startTime && 
          m.endTime && 
          (m.offeringSection === currentSection || m.section === currentSection)
        );
        const firstMeetingWithTime = sectionMeetingsWithTime[0];
        
        // Calculate total hours from section meetings if using section time
        let calculatedHours = duty.hoursPerWeek;
        
        if (useSectionTime && sectionMeetingsWithTime.length > 0) {
          calculatedHours = sectionMeetingsWithTime.reduce((total, meeting) => {
            let start, end;
            
            if (typeof meeting.startTime === 'string' && typeof meeting.endTime === 'string') {
              if (meeting.startTime.includes(':') && meeting.endTime.includes(':')) {
                const today = new Date();
                const [startHours, startMinutes] = meeting.startTime.split(':').map(Number);
                const [endHours, endMinutes] = meeting.endTime.split(':').map(Number);
                
                start = new Date(today);
                start.setHours(startHours, startMinutes, 0, 0);
                
                end = new Date(today);
                end.setHours(endHours, endMinutes, 0, 0);
                
                if (end <= start) {
                  end.setDate(end.getDate() + 1);
                }
              } else {
                start = new Date(meeting.startTime);
                end = new Date(meeting.endTime);
              }
            } else {
              start = new Date(meeting.startTime);
              end = new Date(meeting.endTime);
            }
            
            if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
              const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
              return total + hours;
            }
            return total;
          }, 0);
          
          if (isNaN(calculatedHours) || calculatedHours <= 0) {
            calculatedHours = 0;
          }
        } else if (useSectionTime) {
          calculatedHours = 0;
        }
        
        return {
          ...duty,
          useSectionTime,
          hoursPerWeek: calculatedHours,
          meetingStart: useSectionTime ? firstMeetingWithTime?.startTime : duty.meetingStart,
          meetingEnd: useSectionTime ? firstMeetingWithTime?.endTime : duty.meetingEnd
        };
      }
      return duty;
    }));
  }, [duties, sectionData, sectionMeetings]);
  
  // Add a new duty
  const addDuty = useCallback(() => {
    const currentSection = sectionMeetings[0]?.offeringSection || sectionMeetings[0]?.section;
    const sectionMeetingsWithTime = sectionData.filter(m => 
      m.startTime && 
      m.endTime && 
      (m.offeringSection === currentSection || m.section === currentSection)
    );
    const firstMeetingWithTime = sectionMeetingsWithTime[0];
    
    // Calculate total hours from section meetings
    const calculatedHours = sectionMeetingsWithTime.reduce((total, meeting) => {
      let start, end;
      
      if (typeof meeting.startTime === 'string' && typeof meeting.endTime === 'string') {
        if (meeting.startTime.includes(':') && meeting.endTime.includes(':')) {
          const today = new Date();
          const [startHours, startMinutes] = meeting.startTime.split(':').map(Number);
          const [endHours, endMinutes] = meeting.endTime.split(':').map(Number);
          
          start = new Date(today);
          start.setHours(startHours, startMinutes, 0, 0);
          
          end = new Date(today);
          end.setHours(endHours, endMinutes, 0, 0);
          
          if (end <= start) {
            end.setDate(end.getDate() + 1);
          }
        } else {
          start = new Date(meeting.startTime);
          end = new Date(meeting.endTime);
        }
      } else {
        start = new Date(meeting.startTime);
        end = new Date(meeting.endTime);
      }
      
      if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
        const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
        return total + hours;
      }
      return total;
    }, 0);
    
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
  }, [duties, sectionData, sectionMeetings]);
  
  // Remove a duty
  const removeDuty = useCallback((id: string) => {
    setDuties(duties.filter(duty => duty.id !== id));
  }, [duties]);

  // Handle filters change
  const handleFiltersChange = useCallback((updates: Partial<Filters>) => {
    setFilters(prev => ({ ...prev, ...updates }));
  }, []);

  // Handle TA selection
  const handleSelectTA = useCallback((taId: string) => {
    setSelectedTA(taId);
  }, []);

  // Create assignments for confirmation
  const createAssignments = useCallback((): Assignment[] => {
    if (!selectedTA) return [];
    
    return duties.map(duty => {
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
  }, [selectedTA, duties]);

  const totalHours = duties.reduce((sum, duty) => sum + duty.hoursPerWeek, 0);

  // Reset selectedTA if taList changes (e.g., after refiltering)
  useEffect(() => {
    setSelectedTA(null);
  }, [taList]);

  return {
    // State
    duties,
    filters,
    taList,
    selectedTA,
    loadingTAs,
    sectionData,
    loadingSectionData,
    totalHours,
    
    // Actions
    updateDuty,
    addDuty,
    removeDuty,
    handleTimeOptionChange,
    handleFiltersChange,
    handleSelectTA,
    createAssignments,
  };
}; 