'use client';

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Edit, Trash2, ChevronDown } from "lucide-react";
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import Typography from '@mui/material/Typography';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import { toast } from 'sonner';

interface Term {
  id: string;
  code: string;
  name: string;
  startDate: string;
  endDate: string;
}

interface SessionManagementProps {
  className?: string;
}

// Session template for generating sessions
interface SessionTemplate {
  code: string;
  name: string;
  startDate: string;
  endDate: string;
}

export function SessionManagement({ className }: SessionManagementProps) {
  const [sessions, setSessions] = useState<Term[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<Term | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isListExpanded, setIsListExpanded] = useState(false);
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    startDate: '',
    endDate: '',
  });
  const [bulkFormData, setBulkFormData] = useState({
    startYear: '',
    endYear: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [isBulkMode, setIsBulkMode] = useState(false);
  const [startYearSearch, setStartYearSearch] = useState('');
  const [endYearSearch, setEndYearSearch] = useState('');
  const [startYearOpen, setStartYearOpen] = useState(false);
  const [endYearOpen, setEndYearOpen] = useState(false);
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [sessionToDelete, setSessionToDelete] = useState<Term | null>(null);

  // Validation state for date ranges
  const isDateRangeValid = () => {
    if (!formData.startDate || !formData.endDate) return false;
    return new Date(formData.startDate) <= new Date(formData.endDate);
  };

  // Get current user roles
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    setUserRoles(user.roles || []);
  }, []);

  // Generate years for dropdown (2000-2099)
  const years = Array.from({ length: 100 }, (_, i) => 2000 + i);
  const filteredStartYears = years.filter(year => 
    year.toString().includes(startYearSearch) && 
    (!bulkFormData.endYear || year <= parseInt(bulkFormData.endYear))
  );
  const filteredEndYears = years.filter(year => 
    year.toString().includes(endYearSearch) && 
    (!bulkFormData.startYear || year >= parseInt(bulkFormData.startYear))
  );

  // Get role-based color classes for the preview box
  const getRoleBasedColors = () => {
    if (userRoles.includes('super_admin')) {
      return {
        bg: 'bg-purple-50',
        border: 'border-purple-200',
        title: 'text-purple-900',
        text: 'text-purple-700',
        button: 'bg-purple-600 hover:bg-purple-700 text-white',
        buttonOutline: 'border-purple-600 text-purple-600 hover:bg-purple-50',
        header: 'text-purple-900',
        tableHeader: 'bg-purple-50 text-purple-900',
        tableRow: 'hover:bg-purple-50',
        code: 'text-purple-600',
        badge: 'bg-purple-100 text-purple-800',
        gradient: 'from-purple-600 to-purple-700'
      };
    } else if (userRoles.includes('admin')) {
      return {
        bg: 'bg-pink-50',
        border: 'border-pink-200',
        title: 'text-pink-900',
        text: 'text-pink-700',
        button: 'bg-pink-600 hover:bg-pink-700 text-white',
        buttonOutline: 'border-pink-600 text-pink-600 hover:bg-pink-50',
        header: 'text-pink-900',
        tableHeader: 'bg-pink-50 text-pink-900',
        tableRow: 'hover:bg-pink-50',
        code: 'text-pink-600',
        badge: 'bg-pink-100 text-pink-800',
        gradient: 'from-pink-600 to-pink-700'
      };
    } else if (userRoles.includes('ta_scheduler')) {
      return {
        bg: 'bg-orange-50',
        border: 'border-orange-200',
        title: 'text-orange-900',
        text: 'text-orange-700',
        button: 'bg-orange-600 hover:bg-orange-700 text-white',
        buttonOutline: 'border-orange-600 text-orange-600 hover:bg-orange-50',
        header: 'text-orange-900',
        tableHeader: 'bg-orange-50 text-orange-900',
        tableRow: 'hover:bg-orange-50',
        code: 'text-orange-600',
        badge: 'bg-orange-100 text-orange-800',
        gradient: 'from-orange-600 to-orange-700'
      };
    } else {
      // Default fallback
      return {
        bg: 'bg-blue-50',
        border: 'border-blue-200',
        title: 'text-blue-900',
        text: 'text-blue-700',
        button: 'bg-blue-600 hover:bg-blue-700 text-white',
        buttonOutline: 'border-blue-600 text-blue-600 hover:bg-blue-50',
        header: 'text-blue-900',
        tableHeader: 'bg-blue-50 text-blue-900',
        tableRow: 'hover:bg-blue-50',
        code: 'text-blue-600',
        badge: 'bg-blue-100 text-blue-800',
        gradient: 'from-blue-600 to-blue-700'
      };
    }
  };

  const fetchSessions = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await fetch('/api/admin/terms', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch sessions');
      }

      const data = await response.json();
      setSessions(data);
    } catch (error) {
      console.error('Error fetching sessions:', error);
      toast.error('Failed to fetch sessions');
    }
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      
      // Check if click is outside start year dropdown
      if (!target.closest('[data-dropdown="start-year"]')) {
        setStartYearOpen(false);
      }
      
      // Check if click is outside end year dropdown
      if (!target.closest('[data-dropdown="end-year"]')) {
        setEndYearOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Generate session templates for a given year range
  const generateSessionTemplates = (startYear: number, endYear: number): SessionTemplate[] => {
    const templates: SessionTemplate[] = [];
    
    for (let year = startYear; year <= endYear; year++) {
      const sessionYear = `${year}-${(year + 1).toString().slice(-2)}`;
      
      // Winter Term 1 (Sep - Dec)
      templates.push({
        code: `${sessionYear}-W1`,
        name: `Winter Term 1, ${sessionYear} Session`,
        startDate: `${year}-09-02`,
        endDate: `${year}-12-19`
      });
      
      // Winter Term 2 (Jan - Apr)
      templates.push({
        code: `${sessionYear}-W2`,
        name: `Winter Term 2, ${sessionYear} Session`,
        startDate: `${year + 1}-01-06`,
        endDate: `${year + 1}-04-11`
      });
      
      // Summer Term 1 (May - Jun)
      templates.push({
        code: `${sessionYear}-S1`,
        name: `Summer Term 1, ${sessionYear} Session`,
        startDate: `${year + 1}-05-05`,
        endDate: `${year + 1}-06-20`
      });
      
      // Summer Term 2 (Jul - Aug)
      templates.push({
        code: `${sessionYear}-S2`,
        name: `Summer Term 2, ${sessionYear} Session`,
        startDate: `${year + 1}-07-02`,
        endDate: `${year + 1}-08-15`
      });
    }
    
    return templates;
  };

  const handleBulkCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const startYear = parseInt(bulkFormData.startYear);
    const endYear = parseInt(bulkFormData.endYear);

    if (startYear > endYear) {
      setError('Start year must be less than or equal to end year');
      return;
    }

    if (startYear < 2020 || endYear > 2030) {
      setError('Year range must be between 2020 and 2030');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const templates = generateSessionTemplates(startYear, endYear);
      
      // Create all sessions
      const promises = templates.map(template =>
        fetch('/api/admin/terms', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({
            code: template.code,
            name: template.name,
            startDate: new Date(template.startDate),
            endDate: new Date(template.endDate),
          }),
        })
      );

      const results = await Promise.all(promises);
      const failedResults = results.filter(result => !result.ok);

      if (failedResults.length > 0) {
        throw new Error(`Failed to create ${failedResults.length} sessions`);
      }

      toast.success(`Successfully created ${templates.length} sessions for ${startYear}-${endYear}`);
      setIsDialogOpen(false);
      setBulkFormData({ startYear: '', endYear: '' });
      fetchSessions();
    } catch (error) {
      console.error('Error creating sessions:', error);
      setError(error instanceof Error ? error.message : 'Failed to create sessions');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const url = editingSession
        ? `/api/admin/terms?id=${editingSession.id}`
        : '/api/admin/terms';

      const response = await fetch(url, {
        method: editingSession ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          startDate: new Date(formData.startDate),
          endDate: new Date(formData.endDate),
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to save session');
      }

      toast.success(editingSession ? 'Session updated successfully' : 'Session created successfully');
      setIsDialogOpen(false);
      fetchSessions();
    } catch (error) {
      console.error('Error saving session:', error);
      setError(error instanceof Error ? error.message : 'Failed to save session');
    }
  };

  const handleEdit = (session: Term) => {
    setEditingSession(session);
    // Extract only day and month from the dates
    const startDate = new Date(session.startDate);
    const endDate = new Date(session.endDate);
    
    setFormData({
      code: session.code,
      name: session.name,
      startDate: `${startDate.getFullYear()}-${String(startDate.getMonth() + 1).padStart(2, '0')}-${String(startDate.getDate()).padStart(2, '0')}`,
      endDate: `${endDate.getFullYear()}-${String(endDate.getMonth() + 1).padStart(2, '0')}-${String(endDate.getDate()).padStart(2, '0')}`,
    });
    setIsDialogOpen(true);
  };

  const handleDeleteClick = (session: Term) => {
    setSessionToDelete(session);
    setDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!sessionToDelete) return;

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await fetch(`/api/admin/terms?id=${sessionToDelete.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to delete session');
      }

      toast.success('Session deleted successfully');
      fetchSessions();
      setDeleteModalOpen(false);
      setSessionToDelete(null);
    } catch (error) {
      console.error('Error deleting session:', error);
      toast.error('Failed to delete session');
    }
  };

  const handleDeleteCancel = () => {
    setDeleteModalOpen(false);
    setSessionToDelete(null);
  };

  const handleCreateClick = () => {
    // Reset edit state when creating new session
    setEditingSession(null);
    setFormData({
      code: '',
      name: '',
      startDate: '',
      endDate: '',
    });
    setError(null);
  };

  const filteredSessions = sessions.filter(session => {
    const searchLower = searchQuery.toLowerCase();
    return (
      session.code.toLowerCase().includes(searchLower) ||
      session.name.toLowerCase().includes(searchLower)
    );
  });

  const roleColors = getRoleBasedColors();

  // Limit displayed sessions based on collapse state
  const displaySessions = isListExpanded ? filteredSessions : filteredSessions.slice(0, 6);
  const hasMoreSessions = filteredSessions.length > 6;

  return (
    <div className={className}>
      <Accordion 
        defaultExpanded={true} 
        expanded={isExpanded}
        onChange={(event, expanded) => setIsExpanded(expanded)}
        sx={{ 
          boxShadow: 'none', 
          border: 'none', 
          backgroundColor: isExpanded ? 'transparent' : 'rgba(0,0,0,0.02)', 
          marginLeft: '-16px',
          borderRadius: isExpanded ? '0' : '8px',
          overflow: 'hidden'
        }}
        className={!isExpanded ? roleColors.bg : ''}
      >
        <AccordionSummary
          expandIcon={<ArrowDropDownIcon sx={{ color: '#1f2937' }} />}
          aria-controls="session-content"
          id="session-header"
          sx={{
            backgroundColor: 'transparent',
            borderRadius: '0',
            padding: '8px 16px',
            '&:hover': { backgroundColor: 'transparent' },
            '& .MuiAccordionSummary-content': {
              margin: '0',
              alignItems: 'flex-start',
              gap: '12px',
              paddingLeft: '0'
            }
          }}
        >
          {isExpanded && <div className={roleColors.bg + " absolute inset-0 rounded-t-lg"}></div>}
          <div className="relative z-10 flex items-start">
            <div className="flex flex-col">
              <div className="flex items-center gap-4">
                <Typography component="div" sx={{ fontWeight: 'bold', fontSize: '1.5rem', color: '#1f2937' }}>
                  Academic Sessions
                </Typography>
                <span className="text-gray-400">|</span>
                <Typography component="div" sx={{ fontSize: '0.875rem', color: '#6b7280' }}>
                  Manage academic terms and sessions
                </Typography>
              </div>
            </div>
          </div>
        </AccordionSummary>
        
        <AccordionDetails sx={{ padding: '0', backgroundColor: 'white' }}>
          <div className="space-y-6 p-6 rounded-b-lg">
          {/* Search and Add Section */}
          <div className="flex justify-between items-center mb-6 mt-6">
            <div className="flex-1 mr-4">
              <Input
                placeholder="Search sessions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full"
              />
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button 
                  className={`${roleColors.button} flex items-center gap-2`}
                  onClick={handleCreateClick}
                >
                  <Plus className="h-4 w-4" />
                  Add Session
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                  <DialogTitle className={roleColors.title}>
                    {editingSession ? 'Edit Session' : 'Create Sessions'}
                  </DialogTitle>
                </DialogHeader>
                
                {editingSession ? (
                  /* Edit Session Form */
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="code">Session Code <span className="text-gray-500 font-normal">(Fixed)</span></Label>
                      <Input
                        id="code"
                        value={formData.code}
                        readOnly
                        className="bg-gray-50"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="name">Session Name <span className="text-gray-500 font-normal">(Fixed)</span></Label>
                      <Input
                        id="name"
                        value={formData.name}
                        readOnly
                        className="bg-gray-50"
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="startDate" className="text-sm text-gray-600">
                          Start Date <span className="text-gray-400 text-xs">(Day/Month only)</span>
                        </Label>
                        <div className="grid grid-cols-3 gap-2">
                          <select
                            value={formData.startDate ? new Date(formData.startDate).getDate() : ''}
                            onChange={(e) => {
                              const day = parseInt(e.target.value);
                              const originalDate = new Date(formData.startDate);
                              const updatedDate = new Date(originalDate.getFullYear(), originalDate.getMonth(), day);
                              const formattedDate = updatedDate.toISOString().split('T')[0];
                              setFormData(prev => ({ ...prev, startDate: formattedDate }));
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          >
                            <option value="">Day</option>
                            {Array.from({ length: 31 }, (_, i) => i + 1).map(day => (
                              <option key={day} value={day}>{day}</option>
                            ))}
                          </select>
                          <select
                            value={formData.startDate ? new Date(formData.startDate).getMonth() + 1 : ''}
                            onChange={(e) => {
                              const month = parseInt(e.target.value) - 1;
                              const originalDate = new Date(formData.startDate);
                              const updatedDate = new Date(originalDate.getFullYear(), month, originalDate.getDate());
                              const formattedDate = updatedDate.toISOString().split('T')[0];
                              setFormData(prev => ({ ...prev, startDate: formattedDate }));
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          >
                            <option value="">Month</option>
                            <option value="1">January</option>
                            <option value="2">February</option>
                            <option value="3">March</option>
                            <option value="4">April</option>
                            <option value="5">May</option>
                            <option value="6">June</option>
                            <option value="7">July</option>
                            <option value="8">August</option>
                            <option value="9">September</option>
                            <option value="10">October</option>
                            <option value="11">November</option>
                            <option value="12">December</option>
                          </select>
                          <Input
                            type="text"
                            value={formData.startDate ? new Date(formData.startDate).getFullYear() : ''}
                            readOnly
                            className="bg-gray-100 text-gray-500 cursor-not-allowed text-sm px-2 py-1"
                            placeholder="Year"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="endDate" className="text-sm text-gray-600">
                          End Date <span className="text-gray-400 text-xs">(Day/Month only)</span>
                        </Label>
                        <div className="grid grid-cols-3 gap-2">
                          <select
                            value={formData.endDate ? new Date(formData.endDate).getDate() : ''}
                            onChange={(e) => {
                              const day = parseInt(e.target.value);
                              const originalDate = new Date(formData.endDate);
                              const updatedDate = new Date(originalDate.getFullYear(), originalDate.getMonth(), day);
                              const formattedDate = updatedDate.toISOString().split('T')[0];
                              setFormData(prev => ({ ...prev, endDate: formattedDate }));
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          >
                            <option value="">Day</option>
                            {Array.from({ length: 31 }, (_, i) => i + 1).map(day => (
                              <option key={day} value={day}>{day}</option>
                            ))}
                          </select>
                          <select
                            value={formData.endDate ? new Date(formData.endDate).getMonth() + 1 : ''}
                            onChange={(e) => {
                              const month = parseInt(e.target.value) - 1;
                              const originalDate = new Date(formData.endDate);
                              const updatedDate = new Date(originalDate.getFullYear(), month, originalDate.getDate());
                              const formattedDate = updatedDate.toISOString().split('T')[0];
                              setFormData(prev => ({ ...prev, endDate: formattedDate }));
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          >
                            <option value="">Month</option>
                            <option value="1">January</option>
                            <option value="2">February</option>
                            <option value="3">March</option>
                            <option value="4">April</option>
                            <option value="5">May</option>
                            <option value="6">June</option>
                            <option value="7">July</option>
                            <option value="8">August</option>
                            <option value="9">September</option>
                            <option value="10">October</option>
                            <option value="11">November</option>
                            <option value="12">December</option>
                          </select>
                          <Input
                            type="text"
                            value={formData.endDate ? new Date(formData.endDate).getFullYear() : ''}
                            readOnly
                            className="bg-gray-100 text-gray-500 cursor-not-allowed text-sm px-2 py-1"
                            placeholder="Year"
                          />
                        </div>
                      </div>
                    </div>
                    {formData.startDate && formData.endDate && !isDateRangeValid() && (
                      <div className="text-red-500 text-sm">
                        End date cannot be before start date
                      </div>
                    )}
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        onClick={() => {
                          setIsDialogOpen(false);
                          setEditingSession(null);
                          setFormData({
                            code: '',
                            name: '',
                            startDate: '',
                            endDate: '',
                          });
                        }}
                      >
                        Cancel
                      </Button>
                      <Button
                        onClick={handleSubmit}
                        disabled={!isDateRangeValid()}
                        className={roleColors.button}
                      >
                        Update Session
                      </Button>
                    </div>
                  </div>
                ) : (
                  /* Bulk Creation Form */
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="startYear">Start Year</Label>
                      <div className="relative" data-dropdown="start-year">
                        <div className="relative">
                          <Input
                            placeholder="Search and select year..."
                            value={startYearSearch}
                            onChange={(e) => setStartYearSearch(e.target.value)}
                            onFocus={() => setStartYearOpen(true)}
                            className="w-full pr-10"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                            onClick={() => setStartYearOpen(!startYearOpen)}
                          >
                            <ChevronDown className={`h-4 w-4 transition-transform ${startYearOpen ? 'rotate-180' : ''}`} />
                          </Button>
                        </div>
                        {startYearOpen && (
                          <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-xl max-h-60 overflow-hidden">
                            <div className="max-h-60 overflow-y-auto">
                              {filteredStartYears.length > 0 ? (
                                filteredStartYears.map(year => (
                                  <div
                                    key={year}
                                    className="px-4 py-3 hover:bg-blue-50 cursor-pointer transition-colors border-b border-gray-100 last:border-b-0"
                                    onClick={() => {
                                      setBulkFormData(prev => ({ ...prev, startYear: year.toString() }));
                                      setStartYearSearch(year.toString());
                                      setStartYearOpen(false);
                                    }}
                                  >
                                    <div className="font-medium text-gray-900">{year}</div>
                                    <div className="text-sm text-gray-500">Academic Year {year}-{(year + 1).toString().slice(-2)}</div>
                                  </div>
                                ))
                              ) : (
                                <div className="px-4 py-3 text-gray-500 text-center">
                                  {bulkFormData.endYear ? `No years available before ${bulkFormData.endYear}` : 'No years found'}
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="endYear">End Year</Label>
                      <div className="relative" data-dropdown="end-year">
                        <div className="relative">
                          <Input
                            placeholder="Search and select year..."
                            value={endYearSearch}
                            onChange={(e) => setEndYearSearch(e.target.value)}
                            onFocus={() => setEndYearOpen(true)}
                            className="w-full pr-10"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                            onClick={() => setEndYearOpen(!endYearOpen)}
                          >
                            <ChevronDown className={`h-4 w-4 transition-transform ${endYearOpen ? 'rotate-180' : ''}`} />
                          </Button>
                        </div>
                        {endYearOpen && (
                          <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-xl max-h-60 overflow-hidden">
                            <div className="max-h-60 overflow-y-auto">
                              {filteredEndYears.length > 0 ? (
                                filteredEndYears.map(year => (
                                  <div
                                    key={year}
                                    className="px-4 py-3 hover:bg-blue-50 cursor-pointer transition-colors border-b border-gray-100 last:border-b-0"
                                    onClick={() => {
                                      setBulkFormData(prev => ({ ...prev, endYear: year.toString() }));
                                      setEndYearSearch(year.toString());
                                      setEndYearOpen(false);
                                    }}
                                  >
                                    <div className="font-medium text-gray-900">{year}</div>
                                    <div className="text-sm text-gray-500">Academic Year {year}-{(year + 1).toString().slice(-2)}</div>
                                  </div>
                                ))
                              ) : (
                                <div className="px-4 py-3 text-gray-500 text-center">
                                  {bulkFormData.startYear ? `No years available after ${bulkFormData.startYear}` : 'No years found'}
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Preview */}
                    {bulkFormData.startYear && bulkFormData.endYear && (
                      <div className={`border ${roleColors.border} rounded-lg p-4 ${roleColors.bg}`}>
                        <h4 className={`font-semibold mb-2 ${roleColors.title}`}>What will be created:</h4>
                        <div className="max-h-48 overflow-y-auto space-y-1">
                          {generateSessionTemplates(parseInt(bulkFormData.startYear), parseInt(bulkFormData.endYear))
                            .slice(0, 8)
                            .map((session, index) => (
                              <span key={index} className={`text-sm ${roleColors.text} block`}>
                                {session.code} - {session.name}
                              </span>
                            ))}
                          {generateSessionTemplates(parseInt(bulkFormData.startYear), parseInt(bulkFormData.endYear)).length > 8 && (
                            <span className={`text-sm ${roleColors.text} italic opacity-80 block`}>
                              ... and {generateSessionTemplates(parseInt(bulkFormData.startYear), parseInt(bulkFormData.endYear)).length - 8} more sessions
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        onClick={() => {
                          setIsDialogOpen(false);
                          setEditingSession(null);
                          setBulkFormData({ startYear: "", endYear: "" });
                          setStartYearSearch("");
                          setEndYearSearch("");
                        }}
                      >
                        Cancel
                      </Button>
                      <Button
                        onClick={handleBulkCreate}
                        disabled={!bulkFormData.startYear || !bulkFormData.endYear}
                        className={roleColors.button}
                      >
                        Create All Sessions
                      </Button>
                    </div>
                  </div>
                )}
              </DialogContent>
            </Dialog>
          </div>

          {/* Sessions Table */}
          <div className={`border ${roleColors.border} rounded-lg overflow-hidden`}>
            <Table>
              <TableHeader className={roleColors.tableHeader}>
                <TableRow>
                  <TableHead className={`font-semibold ${roleColors.header}`}>Session Code</TableHead>
                  <TableHead className={`font-semibold ${roleColors.header}`}>Term</TableHead>
                  <TableHead className={`font-semibold ${roleColors.header}`}>Session</TableHead>
                  <TableHead className={`font-semibold ${roleColors.header}`}>From</TableHead>
                  <TableHead className={`font-semibold ${roleColors.header}`}>To</TableHead>
                  <TableHead className={`font-semibold ${roleColors.header} text-right`}>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {displaySessions.map((session) => (
                  <TableRow key={session.id} className={roleColors.tableRow}>
                    <TableCell>
                      <div className={`font-semibold ${roleColors.code}`}>
                        {session.code}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">
                        {session.name.split(',')[0]}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">
                        {session.name.split(',')[1]?.trim() || ''}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm text-gray-600">
                        {new Date(session.startDate).toLocaleDateString('en-GB', { 
                          day: 'numeric', 
                          month: 'long', 
                          year: 'numeric' 
                        })}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm text-gray-600">
                        {new Date(session.endDate).toLocaleDateString('en-GB', { 
                          day: 'numeric', 
                          month: 'long', 
                          year: 'numeric' 
                        })}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(session)}
                        className="text-black hover:bg-gray-100"
                      >
                        <Edit className="h-4 w-4 mr-1" />
                        Edit
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteClick(session)}
                        className="text-red-500 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        Delete
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {hasMoreSessions && (
            <div className="flex justify-center mt-4">
              <Button
                variant="outline"
                onClick={() => setIsListExpanded(!isListExpanded)}
                className="text-gray-600 hover:bg-gray-100"
              >
                {isListExpanded ? 'Show Less' : 'Show More'}
              </Button>
            </div>
          )}
          </div>
        </AccordionDetails>
      </Accordion>

      {/* Delete Confirmation Modal */}
      <Dialog open={deleteModalOpen} onOpenChange={setDeleteModalOpen}>
        <DialogContent className="sm:max-w-md">
          <div className="flex items-center gap-3 mb-4">
            <div className={`w-12 h-12 rounded-full ${roleColors.bg} flex items-center justify-center`}>
              <Trash2 className={`w-6 h-6 ${roleColors.text.replace('text-', '').includes('purple') ? 'text-purple-600' : roleColors.text.replace('text-', '').includes('pink') ? 'text-pink-600' : roleColors.text.replace('text-', '').includes('orange') ? 'text-orange-600' : 'text-blue-600'}`} />
            </div>
            <div>
              <DialogTitle className={`text-xl font-semibold ${roleColors.title}`}>
                Delete Session
              </DialogTitle>
              <p className="text-sm text-gray-600">
                This action cannot be undone
              </p>
            </div>
          </div>

          {sessionToDelete && (
            <div className={`border ${roleColors.border} rounded-lg p-4 ${roleColors.bg} mb-6`}>
              <div className="flex items-center justify-between">
                <div>
                  <div className={`font-semibold text-lg ${roleColors.code}`}>
                    {sessionToDelete.code}
                  </div>
                  <div className="text-sm text-gray-600">
                    {sessionToDelete.name}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {new Date(sessionToDelete.startDate).toLocaleDateString()} - {new Date(sessionToDelete.endDate).toLocaleDateString()}
                  </div>
                </div>
                <div className={`px-3 py-1 rounded-full text-xs font-medium ${roleColors.badge}`}>
                  Session
                </div>
              </div>
            </div>
          )}

          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
            <div className="flex items-start gap-3">
              <div className="w-5 h-5 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-amber-600 text-xs font-bold">!</span>
              </div>
              <div>
                <h4 className="font-medium text-amber-900 mb-1">Warning</h4>
                <p className="text-sm text-amber-800">
                  Deleting this session will permanently remove it from the system. 
                  Any associated course offerings, TA applications, or allocations 
                  may be affected.
                </p>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <Button
              variant="outline"
              onClick={handleDeleteCancel}
              className="border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </Button>
            <Button
              onClick={handleDeleteConfirm}
              className="bg-red-600 hover:bg-red-700 text-white border-red-600"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete Session
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}