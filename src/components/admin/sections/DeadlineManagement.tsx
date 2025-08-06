'use client';

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Edit, Trash2, Clock, AlertTriangle } from "lucide-react";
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
  applicationDeadline?: string;
}

interface DeadlineManagementProps {
  className?: string;
}

export function DeadlineManagement({ className }: DeadlineManagementProps) {
  const [terms, setTerms] = useState<Term[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTerm, setEditingTerm] = useState<Term | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isListExpanded, setIsListExpanded] = useState(false);
  const [formData, setFormData] = useState({
    deadline: '',
    month: '',
    day: '',
    year: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [termToDelete, setTermToDelete] = useState<Term | null>(null);

  // Get current user roles
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    setUserRoles(user.roles || []);
  }, []);

  // Get role-based color classes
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
        gradient: 'from-purple-600 to-purple-700',
        warning: 'text-purple-600',
        danger: 'text-red-600'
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
        gradient: 'from-pink-600 to-pink-700',
        warning: 'text-pink-600',
        danger: 'text-red-600'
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
        gradient: 'from-orange-600 to-orange-700',
        warning: 'text-orange-600',
        danger: 'text-red-600'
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
        gradient: 'from-blue-600 to-blue-700',
        warning: 'text-blue-600',
        danger: 'text-red-600'
      };
    }
  };

  const fetchTerms = async () => {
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
        throw new Error('Failed to fetch terms');
      }

      const data = await response.json();
      setTerms(data);
    } catch (error) {
      console.error('Error fetching terms:', error);
      toast.error('Failed to fetch terms');
    }
  };

  useEffect(() => {
    fetchTerms();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!formData.deadline) {
      setError('Please select a deadline');
      return;
    }

    if (!formData.month || !formData.day) {
      setError('Please select both month and day');
      return;
    }

    // Validate deadline
    const deadlineDate = new Date(formData.deadline);
    const now = new Date();
    const termEndDate = editingTerm ? new Date(editingTerm.endDate) : null;

    // Validation checks
    if (deadlineDate <= now) {
      setError('Deadline must be in the future');
      return;
    }

    if (termEndDate && deadlineDate >= termEndDate) {
      setError('Deadline cannot be on or after the term end date');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await fetch(`/api/admin/terms/${editingTerm?.id}/deadline`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          applicationDeadline: deadlineDate.toISOString(),
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to update deadline');
      }

      toast.success('Deadline updated successfully');
      setIsDialogOpen(false);
      setEditingTerm(null);
      setFormData({ deadline: '', month: '', day: '', year: '' });
      fetchTerms();
    } catch (error) {
      console.error('Error updating deadline:', error);
      setError(error instanceof Error ? error.message : 'Failed to update deadline');
    }
  };

  const handleEdit = (term: Term) => {
    setEditingTerm(term);
    let deadlineValue = '';
    let monthValue = '';
    let dayValue = '';
    
    if (term.applicationDeadline) {
      // Extract just the date part (YYYY-MM-DD) for the date input
      const deadlineDate = new Date(term.applicationDeadline);
      deadlineValue = deadlineDate.toISOString().split('T')[0];
      const month = deadlineDate.getMonth() + 1; // getMonth() returns 0-11, so add 1
      const day = deadlineDate.getDate();
      monthValue = month.toString().padStart(2, '0');
      dayValue = day.toString().padStart(2, '0');
    }
    
    setFormData({
      deadline: deadlineValue,
      month: monthValue,
      day: dayValue,
      year: new Date(term.startDate).getFullYear().toString(),
    });
    setIsDialogOpen(true);
  };

  const handleDeleteClick = (term: Term) => {
    setTermToDelete(term);
    setDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!termToDelete) return;

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await fetch(`/api/admin/terms/${termToDelete.id}/deadline`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to remove deadline');
      }

      toast.success('Deadline removed successfully');
      fetchTerms();
      setDeleteModalOpen(false);
      setTermToDelete(null);
    } catch (error) {
      console.error('Error removing deadline:', error);
      toast.error('Failed to remove deadline');
    }
  };

  const handleDeleteCancel = () => {
    setDeleteModalOpen(false);
    setTermToDelete(null);
  };

  const getDeadlineStatus = (deadline: string | undefined) => {
    if (!deadline) return { status: 'none', text: 'No deadline set', color: 'text-gray-500' };
    
    const now = new Date();
    const deadlineDate = new Date(deadline);
    const diffTime = deadlineDate.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return { status: 'passed', text: 'Deadline passed', color: 'text-red-600' };
    } else if (diffDays <= 7) {
      return { status: 'urgent', text: `${diffDays} days left`, color: 'text-orange-600' };
    } else if (diffDays <= 30) {
      return { status: 'approaching', text: `${diffDays} days left`, color: 'text-yellow-600' };
    } else {
      return { status: 'active', text: `${diffDays} days left`, color: 'text-green-600' };
    }
  };

  const isTermStarted = (startDate: string) => {
    const now = new Date();
    const termStart = new Date(startDate);
    return now >= termStart;
  };

  const filteredTerms = terms.filter(term => {
    const searchLower = searchQuery.toLowerCase();
    return (
      term.code.toLowerCase().includes(searchLower) ||
      term.name.toLowerCase().includes(searchLower)
    );
  }).sort((a, b) => {
    // First, sort by status: completed terms go to the bottom
    const aStarted = isTermStarted(a.startDate);
    const bStarted = isTermStarted(b.startDate);
    
    if (aStarted !== bStarted) {
      return aStarted ? 1 : -1; 
    }
    
    const yearA = new Date(a.startDate).getFullYear();
    const yearB = new Date(b.startDate).getFullYear();
    
    if (yearA !== yearB) {
      return yearA - yearB; 
    }
    return new Date(a.startDate).getTime() - new Date(b.startDate).getTime();
  });

  const roleColors = getRoleBasedColors();

  // Limit displayed terms based on collapse state
  const displayTerms = isListExpanded ? filteredTerms : filteredTerms.slice(0, 6);
  const hasMoreTerms = filteredTerms.length > 6;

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
          aria-controls="deadline-content"
          id="deadline-header"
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
                  Application Deadlines
                </Typography>
                <span className="text-gray-400">|</span>
                <Typography component="div" sx={{ fontSize: '0.875rem', color: '#6b7280' }}>
                  Manage TA application deadlines for academic terms
                </Typography>
              </div>
            </div>
          </div>
        </AccordionSummary>
        
        <AccordionDetails sx={{ padding: '0', backgroundColor: 'white' }}>
          <div className="space-y-6 p-6 rounded-b-lg">
          {/* Search Section */}
          <div className="flex justify-between items-center mb-6 mt-6">
            <div className="flex-1 mr-4">
              <Input
                placeholder="Search terms..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full"
              />
            </div>
          </div>

          {/* Terms Table */}
          <div className={`border ${roleColors.border} rounded-lg overflow-hidden`}>
            <Table>
              <TableHeader className={roleColors.tableHeader}>
                <TableRow>
                  <TableHead className={`font-semibold ${roleColors.header}`}>Term Code</TableHead>
                  <TableHead className={`font-semibold ${roleColors.header}`}>Term</TableHead>
                  <TableHead className={`font-semibold ${roleColors.header}`}>Session</TableHead>
                  <TableHead className={`font-semibold ${roleColors.header}`}>From</TableHead>
                  <TableHead className={`font-semibold ${roleColors.header}`}>To</TableHead>
                  <TableHead className={`font-semibold ${roleColors.header}`}>Application Deadline</TableHead>
                  <TableHead className={`font-semibold ${roleColors.header}`}>Status</TableHead>
                  <TableHead className={`font-semibold ${roleColors.header} text-right`}>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {displayTerms.map((term) => {
                  const deadlineStatus = getDeadlineStatus(term.applicationDeadline);
                  return (
                    <TableRow key={term.id} className={roleColors.tableRow}>
                      <TableCell>
                        <div className={`font-semibold ${roleColors.code}`}>
                          {term.code}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">
                          {term.name.split(',')[0]}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">
                          {term.name.split(',')[1]?.trim() || ''}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm text-gray-600">
                          {new Date(term.startDate).toLocaleDateString('en-GB', { 
                            day: 'numeric', 
                            month: 'long', 
                            year: 'numeric' 
                          })}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm text-gray-600">
                          {new Date(term.endDate).toLocaleDateString('en-GB', { 
                            day: 'numeric', 
                            month: 'long', 
                            year: 'numeric' 
                          })}
                        </div>
                      </TableCell>
                      <TableCell>
                        {term.applicationDeadline ? (
                          <div className="text-sm">
                            <div className="font-medium">
                              {new Date(term.applicationDeadline).toLocaleDateString()}
                            </div>
                            <div className="text-xs text-gray-500">
                              {new Date(term.applicationDeadline).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </div>
                          </div>
                        ) : (
                          <div className="text-sm text-gray-400 italic">No deadline set</div>
                        )}
                      </TableCell>
                      <TableCell>
                        {isTermStarted(term.startDate) ? (
                          <div className="flex items-center gap-2 text-sm text-green-600">
                            <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                            <span className="font-medium">Completed</span>
                          </div>
                        ) : (
                          <div className={`flex items-center gap-2 text-sm ${deadlineStatus.color}`}>
                            {deadlineStatus.status === 'passed' && <AlertTriangle className="w-4 h-4" />}
                            {deadlineStatus.status === 'urgent' && <Clock className="w-4 h-4" />}
                            {deadlineStatus.status === 'approaching' && <Clock className="w-4 h-4" />}
                            {deadlineStatus.status === 'active' && <Clock className="w-4 h-4" />}
                            <span className="font-medium">{deadlineStatus.text}</span>
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {!isTermStarted(term.startDate) && (
                          <div className="flex items-center gap-2 justify-end">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEdit(term)}
                              className="text-black hover:bg-gray-100"
                            >
                              <Edit className="h-4 w-4 mr-1" />
                              {term.applicationDeadline ? 'Edit' : 'Set'} Deadline
                            </Button>
                            {term.applicationDeadline && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeleteClick(term)}
                                className="text-red-500 hover:text-red-700 hover:bg-red-50"
                              >
                                <Trash2 className="h-4 w-4 mr-1" />
                                Remove
                              </Button>
                            )}
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          {hasMoreTerms && (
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

      {/* Edit Deadline Modal */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className={roleColors.title}>
              {editingTerm?.applicationDeadline ? 'Edit Application Deadline' : 'Set Application Deadline'}
            </DialogTitle>
          </DialogHeader>
          
          {editingTerm && (
            <div className="space-y-4">
              <div className={`border ${roleColors.border} rounded-lg p-4 ${roleColors.bg}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <div className={`font-semibold text-lg ${roleColors.code}`}>
                      {editingTerm.code}
                    </div>
                    <div className="text-sm text-gray-600">
                      {editingTerm.name}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {new Date(editingTerm.startDate).toLocaleDateString()} - {new Date(editingTerm.endDate).toLocaleDateString()}
                    </div>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-xs font-medium ${roleColors.badge}`}>
                    Term
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="deadline">Application Deadline *</Label>
                <div className="flex items-center gap-2">
                  <div className="flex-1">
                    <select
                      value={formData.day || ''}
                      onChange={(e) => {
                        const day = e.target.value;
                        setFormData(prev => ({ ...prev, day }));
                        // Update the full deadline when day changes
                        if (formData.month && day && formData.year) {
                          const deadlineDateTime = `${formData.year}-${formData.month.padStart(2, '0')}-${day.padStart(2, '0')}T23:59`;
                          setFormData(prev => ({ ...prev, deadline: deadlineDateTime }));
                        }
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Select Day</option>
                      {Array.from({ length: 31 }, (_, i) => i + 1).map(day => (
                        <option key={day} value={day.toString().padStart(2, '0')}>
                          {day}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex-1">
                    <select
                      value={formData.month || ''}
                      onChange={(e) => {
                        const month = e.target.value;
                        setFormData(prev => ({ ...prev, month }));
                        // Update the full deadline when month changes
                        if (month && formData.day && formData.year) {
                          const deadlineDateTime = `${formData.year}-${month.padStart(2, '0')}-${formData.day.padStart(2, '0')}T23:59`;
                          setFormData(prev => ({ ...prev, deadline: deadlineDateTime }));
                        }
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Select Month</option>
                      <option value="01">January</option>
                      <option value="02">February</option>
                      <option value="03">March</option>
                      <option value="04">April</option>
                      <option value="05">May</option>
                      <option value="06">June</option>
                      <option value="07">July</option>
                      <option value="08">August</option>
                      <option value="09">September</option>
                      <option value="10">October</option>
                      <option value="11">November</option>
                      <option value="12">December</option>
                    </select>
                  </div>
                  <div className="flex-1">
                    <select
                      value={formData.year || ''}
                      onChange={(e) => {
                        const year = e.target.value;
                        setFormData(prev => ({ ...prev, year }));
                        // Update the full deadline when year changes
                        if (formData.month && formData.day && year) {
                          const deadlineDateTime = `${year}-${formData.month.padStart(2, '0')}-${formData.day.padStart(2, '0')}T23:59`;
                          setFormData(prev => ({ ...prev, deadline: deadlineDateTime }));
                        }
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Select Year</option>
                      {(() => {
                        const currentYear = new Date().getFullYear();
                        const termEndYear = editingTerm ? new Date(editingTerm.endDate).getFullYear() : currentYear + 10;
                        const maxYear = Math.min(termEndYear, currentYear + 10);
                        return Array.from({ length: maxYear - currentYear + 1 }, (_, i) => currentYear + i).map(year => (
                          <option key={year} value={year.toString()}>
                            {year}
                          </option>
                        ));
                      })()}
                    </select>
                  </div>
                  <div className="text-sm text-gray-500 whitespace-nowrap">
                    at 11:59 PM
                  </div>
                </div>
                <p className="text-xs text-gray-500">
                  Students will not be able to submit TA applications after this deadline
                </p>
              </div>

              {error && (
                <div className="text-red-500 text-sm">
                  {error}
                </div>
              )}

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-blue-600 text-xs font-bold">i</span>
                  </div>
                  <div>
                    <h4 className="font-medium text-blue-900 mb-1">Deadline Information</h4>
                    <p className="text-sm text-blue-800">
                      Setting a deadline will prevent students from submitting new TA applications 
                      for this term after the specified date and time. Existing draft applications 
                      will also be blocked from submission.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsDialogOpen(false);
                    setEditingTerm(null);
                    setFormData({ deadline: '', month: '', day: '', year: '' });
                    setError(null);
                  }}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSubmit}
                  disabled={!formData.month || !formData.day || !formData.year}
                  className={roleColors.button}
                >
                  {editingTerm?.applicationDeadline ? 'Update' : 'Set'} Deadline
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog open={deleteModalOpen} onOpenChange={setDeleteModalOpen}>
        <DialogContent className="sm:max-w-md">
          <div className="flex items-center gap-3 mb-4">
            <div className={`w-12 h-12 rounded-full ${roleColors.bg} flex items-center justify-center`}>
              <Trash2 className={`w-6 h-6 ${roleColors.text.replace('text-', '').includes('purple') ? 'text-purple-600' : roleColors.text.replace('text-', '').includes('pink') ? 'text-pink-600' : roleColors.text.replace('text-', '').includes('orange') ? 'text-orange-600' : 'text-blue-600'}`} />
            </div>
            <div>
              <DialogTitle className={`text-xl font-semibold ${roleColors.title}`}>
                Remove Deadline
              </DialogTitle>
              <p className="text-sm text-gray-600">
                This will allow applications to be submitted again
              </p>
            </div>
          </div>

          {termToDelete && (
            <div className={`border ${roleColors.border} rounded-lg p-4 ${roleColors.bg} mb-6`}>
              <div className="flex items-center justify-between">
                <div>
                  <div className={`font-semibold text-lg ${roleColors.code}`}>
                    {termToDelete.code}
                  </div>
                  <div className="text-sm text-gray-600">
                    {termToDelete.name}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    Current deadline: {termToDelete.applicationDeadline ? new Date(termToDelete.applicationDeadline).toLocaleString() : 'None'}
                  </div>
                </div>
                <div className={`px-3 py-1 rounded-full text-xs font-medium ${roleColors.badge}`}>
                  Term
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
                  Removing this deadline will allow students to submit TA applications 
                  for this term again. This may affect your application review timeline.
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
              Remove Deadline
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
} 