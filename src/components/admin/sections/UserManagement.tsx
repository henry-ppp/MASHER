import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { ChevronDown, ChevronUp } from 'lucide-react';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import Typography from '@mui/material/Typography';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { ConfirmationDialog } from '@/components/ui/confirmation-dialog';
import { toast } from 'sonner';
import { roleEnum } from '@/db/schema/enums';
import { UserCSVImport } from './../UserCSVImport';

interface User {
  id: string;
  ubcEmail: string;
  username: string;
  legalFirst: string;
  legalLast: string;
  preferredName?: string;
  phone?: string;
  isVerified: boolean;
  isDeleted: boolean;
  roles: string[];
}

interface UserManagementProps {
  className?: string;
}

export function UserManagement({ className }: UserManagementProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [showImport, setShowImport] = useState(false);
  const [showDeactivated, setShowDeactivated] = useState(false);
  const [isExpanded, setIsExpanded] = useState(true);
  const [isListExpanded, setIsListExpanded] = useState(false);
  const [formData, setFormData] = useState({
    ubcEmail: '',
    username: '',
    legalFirst: '',
    legalLast: '',
    preferredName: '',
    phone: '',
    roles: [] as string[],
  });
  const [error, setError] = useState<string | null>(null);
  const [currentUserRoles, setCurrentUserRoles] = useState<string[]>([]);
  const [confirmationDialog, setConfirmationDialog] = useState<{
    open: boolean;
    title: string;
    description: string;
    onConfirm: () => void;
  }>({
    open: false,
    title: '',
    description: '',
    onConfirm: () => {},
  });

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await fetch('/api/admin/users', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch users');
      }

      const data = await response.json();
      setUsers(data);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Failed to fetch users');
    }
  };

  useEffect(() => {
    fetchUsers();
    // Get current user's roles from localStorage
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    setCurrentUserRoles(user.roles || []);
  }, []);

  // Get role-based color classes
  const getRoleBasedColors = () => {
    if (currentUserRoles.includes('super_admin')) {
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
    } else if (currentUserRoles.includes('admin')) {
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
    } else if (currentUserRoles.includes('ta_scheduler')) {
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const url = editingUser
        ? `/api/admin/users?id=${editingUser.id}`
        : '/api/admin/users';

      const response = await fetch(url, {
        method: editingUser ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to save user');
      }

      toast.success(editingUser ? 'User updated successfully' : 'User created successfully');
      setIsDialogOpen(false);
      fetchUsers();
    } catch (error) {
      console.error('Error saving user:', error);
      setError(error instanceof Error ? error.message : 'Failed to save user');
    }
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setFormData({
      ubcEmail: user.ubcEmail,
      username: user.username,
      legalFirst: user.legalFirst,
      legalLast: user.legalLast,
      preferredName: user.preferredName || '',
      phone: user.phone || '',
      roles: user.roles,
    });
    setIsDialogOpen(true);
  };

  const handleDeactivate = async (userId: string) => {
    setConfirmationDialog({
      open: true,
      title: 'Deactivate User',
      description: 'Are you sure you want to deactivate this user? They will no longer be able to access the system.',
      onConfirm: async () => {
        try {
          const token = localStorage.getItem('token');
          if (!token) {
            throw new Error('No authentication token found');
          }

          const response = await fetch(`/api/admin/users?id=${userId}`, {
            method: 'DELETE',
            headers: {
              'Authorization': `Bearer ${token}`,
            },
          });

          if (!response.ok) {
            throw new Error('Failed to deactivate user');
          }

          toast.success('User deactivated successfully');
          fetchUsers();
        } catch (error) {
          console.error('Error deactivating user:', error);
          toast.error('Failed to deactivate user');
        }
      },
    });
  };

  const handleReactivate = async (userId: string) => {
    setConfirmationDialog({
      open: true,
      title: 'Reactivate User',
      description: 'Are you sure you want to reactivate this user? They will be able to access the system again.',
      onConfirm: async () => {
        try {
          const token = localStorage.getItem('token');
          if (!token) {
            throw new Error('No authentication token found');
          }

          const response = await fetch(`/api/admin/users?id=${userId}`, {
            method: 'PATCH',
            headers: {
              'Authorization': `Bearer ${token}`,
            },
          });

          if (!response.ok) {
            throw new Error('Failed to reactivate user');
          }

          toast.success('User reactivated successfully');
          fetchUsers();
        } catch (error) {
          console.error('Error reactivating user:', error);
          toast.error('Failed to reactivate user');
        }
      },
    });
  };

  const handleRoleChange = (role: string) => {
    setFormData(prev => ({
      ...prev,
      roles: [role],
    }));
  };

  const getRoleDisplayName = (role: string) => {
    switch (role) {
      case 'super_admin':
        return 'Head Admin';
      case 'admin':
        return 'Admin';
      case 'ta_scheduler':
        return 'Scheduler';
      case 'instructor':
        return 'Instructor';
      case 'student':
        return 'Student';
      case 'grad_student':
        return 'Graduate Student';
      default:
        return role;
    }
  };

  const filteredUsers = users.filter(user => {
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch = (
      user.ubcEmail.toLowerCase().includes(searchLower) ||
      user.username.toLowerCase().includes(searchLower) ||
      user.legalFirst.toLowerCase().includes(searchLower) ||
      user.legalLast.toLowerCase().includes(searchLower) ||
      (user.preferredName?.toLowerCase().includes(searchLower) ?? false)
    );
    
    // Filter by deactivation status
    const matchesDeactivationFilter = showDeactivated ? user.isDeleted : !user.isDeleted;
    
    return matchesSearch && matchesDeactivationFilter;
  });

  const roleColors = getRoleBasedColors();

  // Limit displayed users based on collapse state
  const displayUsers = isListExpanded ? filteredUsers : filteredUsers.slice(0, 6);
  const hasMoreUsers = filteredUsers.length > 6;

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
          aria-controls="user-content"
          id="user-header"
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
                  User Management
                </Typography>
                <span className="text-gray-400">|</span>
                <Typography component="div" sx={{ fontSize: '0.875rem', color: '#6b7280' }}>
                  Manage user accounts and permissions
                </Typography>
              </div>
            </div>
          </div>
        </AccordionSummary>
        
        <AccordionDetails sx={{ padding: '0', backgroundColor: 'white' }}>
          <div className="space-y-6 p-6 rounded-b-lg">
            <div className="flex justify-between items-center mb-4">
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
            <Button 
              onClick={() => {
                setEditingUser(null);
                setFormData({
                  ubcEmail: '',
                  username: '',
                  legalFirst: '',
                  legalLast: '',
                  preferredName: '',
                  phone: '',
                  roles: [],
                });
              }}
              className="px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 focus:ring-2 focus:ring-indigo-500/20 transition-all duration-300 rounded-lg shadow-md hover:shadow-lg font-medium text-white transform hover:scale-[1.02]"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
                Add User
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-lg font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                  {editingUser ? 'Edit User' : 'Add User'}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-8 pt-4">
                {/* Only block if editing super_admin and current user is NOT super_admin */}
                {editingUser && editingUser.roles.includes('super_admin') && !currentUserRoles.includes('super_admin') && (
                  <div className="relative group">
                    <div className="absolute inset-0 bg-gradient-to-r from-red-500/10 to-pink-500/10 rounded-xl blur-xl"></div>
                    <div className="relative p-4 bg-white/80 backdrop-blur-sm border-2 border-red-200 rounded-xl shadow-sm">
                      <div className="flex items-center space-x-2">
                        <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                        </svg>
                        <p className="text-red-600 text-sm font-semibold">Access Denied: Admin users cannot modify Head Admin profiles</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Enhanced Form Fields - Dynamic Colors Based on Selected Role */}
                <div className="grid grid-cols-2 gap-6">
                  {/* Get the selected role configuration */}
                  {(() => {
                    const selectedRole = formData.roles[0];
                    const isEditingProtected = editingUser && editingUser.roles.includes('super_admin') && !currentUserRoles.includes('super_admin');
                    const roleConfig = {
                      super_admin: {
                        gradient: 'from-purple-500 to-violet-600',
                        bgGradient: 'from-purple-500/10 to-violet-600/10',
                        border: 'border-purple-300',
                        focusBorder: 'focus:border-purple-500',
                        focusRing: 'focus:ring-purple-500/20',
                        hoverBorder: 'group-hover:border-purple-300',
                        labelGradient: 'from-purple-600 to-violet-600'
                      },
                      admin: {
                        gradient: 'from-pink-500 to-rose-600',
                        bgGradient: 'from-pink-500/10 to-rose-600/10',
                        border: 'border-pink-300',
                        focusBorder: 'focus:border-pink-500',
                        focusRing: 'focus:ring-pink-500/20',
                        hoverBorder: 'group-hover:border-pink-300',
                        labelGradient: 'from-pink-600 to-rose-600'
                      },
                      instructor: {
                        gradient: 'from-blue-500 to-cyan-600',
                        bgGradient: 'from-blue-500/10 to-cyan-600/10',
                        border: 'border-blue-300',
                        focusBorder: 'focus:border-blue-500',
                        focusRing: 'focus:ring-blue-500/20',
                        hoverBorder: 'group-hover:border-blue-300',
                        labelGradient: 'from-blue-600 to-cyan-600'
                      },
                      ta_scheduler: {
                        gradient: 'from-orange-500 to-amber-600',
                        bgGradient: 'from-orange-500/10 to-amber-600/10',
                        border: 'border-orange-300',
                        focusBorder: 'focus:border-orange-500',
                        focusRing: 'focus:ring-orange-500/20',
                        hoverBorder: 'group-hover:border-orange-300',
                        labelGradient: 'from-orange-600 to-amber-600'
                      },
                      student: {
                        gradient: 'from-cyan-500 to-blue-600',
                        bgGradient: 'from-cyan-500/10 to-blue-600/10',
                        border: 'border-cyan-300',
                        focusBorder: 'focus:border-cyan-500',
                        focusRing: 'focus:ring-cyan-500/20',
                        hoverBorder: 'group-hover:border-cyan-300',
                        labelGradient: 'from-cyan-600 to-blue-600'
                      },
                      grad_student: {
                        gradient: 'from-emerald-500 to-teal-600',
                        bgGradient: 'from-emerald-500/10 to-teal-600/10',
                        border: 'border-emerald-300',
                        focusBorder: 'focus:border-emerald-500',
                        focusRing: 'focus:ring-emerald-500/20',
                        hoverBorder: 'group-hover:border-emerald-300',
                        labelGradient: 'from-emerald-600 to-teal-600'
                      }
                    }[selectedRole] || {
                      gradient: 'from-gray-500 to-gray-600',
                      bgGradient: 'from-gray-500/10 to-gray-600/10',
                      border: 'border-gray-300',
                      focusBorder: 'focus:border-gray-500',
                      focusRing: 'focus:ring-gray-500/20',
                      hoverBorder: 'group-hover:border-gray-300',
                      labelGradient: 'from-gray-600 to-gray-700'
                    };

                    return (
                      <>
                        {/* UBC Email Field */}
                        <div className="group relative">
                          <div className="relative space-y-2">
                            <Label htmlFor="ubcEmail" className="text-sm font-semibold text-gray-900 flex items-center space-x-1.5 transition-all duration-300 -ml-1">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                              </svg>
                              <span>UBC Email</span>
                              <span className="text-red-500">*</span>
                            </Label>
                    <Input
                      id="ubcEmail"
                      type="email"
                      value={formData.ubcEmail}
                      onChange={(e) => setFormData(prev => ({ ...prev, ubcEmail: e.target.value }))}
                      required
                              disabled={isEditingProtected}
                              className={`h-12 bg-white/80 backdrop-blur-sm border-2 border-gray-200 ${roleConfig.focusBorder} ${roleConfig.focusRing} transition-all duration-300 rounded-xl shadow-sm hover:shadow-md focus:shadow-lg ${roleConfig.hoverBorder} ${isEditingProtected ? 'opacity-50 cursor-not-allowed' : ''}`}
                              placeholder="user@ubc.ca"
                    />
                  </div>
                        </div>

                        {/* Username Field */}
                        <div className="group relative">
                          <div className="relative space-y-2">
                            <Label htmlFor="username" className="text-sm font-semibold text-gray-900 flex items-center space-x-1.5 transition-all duration-300 -ml-1">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                              </svg>
                              <span>Username</span>
                              <span className="text-red-500">*</span>
                            </Label>
                    <Input
                      id="username"
                      value={formData.username}
                      onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value }))}
                      required
                              disabled={isEditingProtected}
                              className={`h-12 bg-white/80 backdrop-blur-sm border-2 border-gray-200 ${roleConfig.focusBorder} ${roleConfig.focusRing} transition-all duration-300 rounded-xl shadow-sm hover:shadow-md focus:shadow-lg ${roleConfig.hoverBorder} ${isEditingProtected ? 'opacity-50 cursor-not-allowed' : ''}`}
                              placeholder="username"
                    />
                  </div>
                        </div>

                        {/* Legal First Name Field */}
                        <div className="group relative">
                          <div className="relative space-y-2">
                            <Label htmlFor="legalFirst" className="text-sm font-semibold text-gray-900 flex items-center space-x-1.5 transition-all duration-300 -ml-1">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                              </svg>
                              <span>Legal First Name</span>
                              <span className="text-red-500">*</span>
                            </Label>
                    <Input
                      id="legalFirst"
                      value={formData.legalFirst}
                      onChange={(e) => setFormData(prev => ({ ...prev, legalFirst: e.target.value }))}
                      required
                              disabled={isEditingProtected}
                              className={`h-12 bg-white/80 backdrop-blur-sm border-2 border-gray-200 ${roleConfig.focusBorder} ${roleConfig.focusRing} transition-all duration-300 rounded-xl shadow-sm hover:shadow-md focus:shadow-lg ${roleConfig.hoverBorder} ${isEditingProtected ? 'opacity-50 cursor-not-allowed' : ''}`}
                              placeholder="John"
                    />
                  </div>
                        </div>

                        {/* Legal Last Name Field */}
                        <div className="group relative">
                          <div className="relative space-y-2">
                            <Label htmlFor="legalLast" className="text-sm font-semibold text-gray-900 flex items-center space-x-1.5 transition-all duration-300 -ml-1">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                              </svg>
                              <span>Legal Last Name</span>
                              <span className="text-red-500">*</span>
                            </Label>
                    <Input
                      id="legalLast"
                      value={formData.legalLast}
                      onChange={(e) => setFormData(prev => ({ ...prev, legalLast: e.target.value }))}
                      required
                              disabled={isEditingProtected}
                              className={`h-12 bg-white/80 backdrop-blur-sm border-2 border-gray-200 ${roleConfig.focusBorder} ${roleConfig.focusRing} transition-all duration-300 rounded-xl shadow-sm hover:shadow-md focus:shadow-lg ${roleConfig.hoverBorder} ${isEditingProtected ? 'opacity-50 cursor-not-allowed' : ''}`}
                              placeholder="Doe"
                    />
                  </div>
                        </div>

                        {/* Preferred Name Field */}
                        <div className="group relative">
                          <div className="relative space-y-2">
                            <Label htmlFor="preferredName" className="text-sm font-semibold text-gray-900 flex items-center space-x-1.5 transition-all duration-300 -ml-1">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
                              </svg>
                              <span>Preferred Name</span>
                              <span className="text-xs text-gray-400">(Optional)</span>
                            </Label>
                    <Input
                      id="preferredName"
                      value={formData.preferredName}
                      onChange={(e) => setFormData(prev => ({ ...prev, preferredName: e.target.value }))}
                              disabled={isEditingProtected}
                              className={`h-12 bg-white/80 backdrop-blur-sm border-2 border-gray-200 ${roleConfig.focusBorder} ${roleConfig.focusRing} transition-all duration-300 rounded-xl shadow-sm hover:shadow-md focus:shadow-lg ${roleConfig.hoverBorder} ${isEditingProtected ? 'opacity-50 cursor-not-allowed' : ''}`}
                              placeholder="Johnny"
                    />
                  </div>
                        </div>

                        {/* Phone Field */}
                        <div className="group relative">
                          <div className="relative space-y-2">
                            <Label htmlFor="phone" className="text-sm font-semibold text-gray-900 flex items-center space-x-1.5 transition-all duration-300 -ml-1">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                              </svg>
                              <span>Phone Number</span>
                              <span className="text-xs text-gray-400">(Optional)</span>
                            </Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                              disabled={isEditingProtected}
                              className={`h-12 bg-white/80 backdrop-blur-sm border-2 border-gray-200 ${roleConfig.focusBorder} ${roleConfig.focusRing} transition-all duration-300 rounded-xl shadow-sm hover:shadow-md focus:shadow-lg ${roleConfig.hoverBorder} ${isEditingProtected ? 'opacity-50 cursor-not-allowed' : ''}`}
                              placeholder="+1 (604) 555-0123"
                    />
                  </div>
                        </div>
                      </>
                    );
                  })()}
                </div>
                {/* Enhanced Role Selection Section */}
                <div className="space-y-6">
                  <div className="text-center space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                        Select User Role
                      </h3>
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                        <span className="text-xs text-gray-500 font-medium">LIVE SELECTION</span>
                      </div>
                    </div>
                  </div>
                  
                  {editingUser && editingUser.roles.includes('super_admin') ? (
                    <div className="relative group">
                      <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-violet-500/20 rounded-2xl blur-xl group-hover:blur-2xl transition-all duration-500"></div>
                      <div className="relative flex items-center space-x-4 p-6 bg-white/80 backdrop-blur-sm border border-purple-200 rounded-2xl shadow-lg">
                        <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-br from-purple-500 to-violet-500 rounded-xl shadow-lg">
                          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                          </svg>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <span className="text-lg font-bold text-gray-800">Super Admin</span>
                            <span className="px-2 py-1 text-xs font-bold bg-gradient-to-r from-purple-500 to-violet-500 text-white rounded-full">
                              PROTECTED
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 mt-1">This user's role cannot be modified by admin users</p>
                        </div>
                        <div className="w-6 h-6 bg-gradient-to-r from-purple-500 to-violet-500 rounded-full flex items-center justify-center">
                          <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        </div>
                      </div>
                    </div>
                  ) : editingUser && editingUser.roles.includes('admin') ? (
                    <div className="relative group">
                      <div className="absolute inset-0 bg-gradient-to-r from-pink-500/20 to-rose-500/20 rounded-2xl blur-xl group-hover:blur-2xl transition-all duration-500"></div>
                      <div className="relative flex items-center space-x-4 p-6 bg-white/80 backdrop-blur-sm border border-pink-200 rounded-2xl shadow-lg">
                        <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-br from-pink-500 to-rose-500 rounded-xl shadow-lg">
                          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                          </svg>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <span className="text-lg font-bold text-gray-800">Admin</span>
                            <span className="px-2 py-1 text-xs font-bold bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-full">
                              PROTECTED
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 mt-1">This user's role cannot be modified</p>
                        </div>
                        <div className="w-6 h-6 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full flex items-center justify-center">
                          <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-4">
                      {(roleEnum.enumValues || ["super_admin", "admin", "ta_scheduler", "instructor", "student", "ta", "grad_student"])
                        .filter(role => role !== 'ta')
                        .filter(role => {
                          // When editing, don't allow creating new admins (even for super admins)
                          if (editingUser) {
                            return ['instructor', 'ta_scheduler', 'student', 'grad_student'].includes(role);
                          }
                          // When creating new user, only super admins can create admin or super_admin
                          if (currentUserRoles.includes('super_admin')) return true;
                          // Regular admins can only create instructor, scheduler, student
                          return ['instructor', 'ta_scheduler', 'student', 'grad_student'].includes(role);
                        })
                        .map((role) => {
                          const isSelected = formData.roles[0] === role;
                          const roleConfig = {
                                                         super_admin: {
                               gradient: 'from-purple-500 to-violet-600',
                               bgGradient: 'from-purple-500/20 to-violet-600/20',
                               border: 'border-purple-300',
                               icon: (
                                 <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                 </svg>
                               )
                             },
                                                         admin: {
                               gradient: 'from-pink-500 to-rose-600',
                               bgGradient: 'from-pink-500/20 to-rose-600/20',
                               border: 'border-pink-300',
                               icon: (
                                 <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                 </svg>
                               )
                             },
                                                         instructor: {
                               gradient: 'from-blue-500 to-cyan-600',
                               bgGradient: 'from-blue-500/20 to-cyan-600/20',
                               border: 'border-blue-300',
                               icon: (
                                 <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                                 </svg>
                               )
                             },
                                                         ta_scheduler: {
                               gradient: 'from-orange-500 to-amber-600',
                               bgGradient: 'from-orange-500/20 to-amber-600/20',
                               border: 'border-orange-300',
                               icon: (
                                 <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                 </svg>
                               )
                             },
                                                         student: {
                               gradient: 'from-cyan-500 to-blue-600',
                               bgGradient: 'from-cyan-500/20 to-blue-600/20',
                               border: 'border-cyan-300',
                               icon: (
                                 <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
                                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                                 </svg>
                               )
                             },
                                                         grad_student: {
                               gradient: 'from-emerald-500 to-teal-600',
                               bgGradient: 'from-emerald-500/20 to-teal-600/20',
                               border: 'border-emerald-300',
                               icon: (
                                 <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0V6a2 2 0 012 2v6a2 2 0 01-2 2H8a2 2 0 01-2-2V8a2 2 0 012-2V6" />
                                 </svg>
                               )
                             }
                                                     }[role] || {
                             gradient: 'from-gray-500 to-gray-600',
                             bgGradient: 'from-gray-500/20 to-gray-600/20',
                             border: 'border-gray-300',
                             icon: (
                               <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                               </svg>
                             )
                           };

                          return (
                            <div key={role} className="relative group">
                              <input
                                type="radio"
                                id={role}
                                name="role"
                                value={role}
                                checked={isSelected}
                                onChange={() => setFormData(prev => ({ ...prev, roles: [role] }))}
                                className="sr-only"
                              />
                              <label
                                htmlFor={role}
                                className={`relative block cursor-pointer transition-all duration-500 ${
                                  isSelected 
                                    ? 'scale-105 shadow-2xl' 
                                    : 'hover:scale-102 hover:shadow-lg'
                                }`}
                              >
                                {/* Animated Background Glow */}
                                <div className={`absolute inset-0 bg-gradient-to-r ${roleConfig.bgGradient} rounded-2xl blur-xl transition-all duration-500 ${
                                  isSelected ? 'opacity-100 scale-110' : 'opacity-0 scale-100 group-hover:opacity-50'
                                }`}></div>
                                
                                                                 {/* Main Card */}
                                 <div className={`relative p-3 bg-white/90 backdrop-blur-sm border-2 rounded-xl transition-all duration-500 ${
                                   isSelected 
                                     ? `border-${roleConfig.gradient.split('-')[1]}-400 shadow-xl` 
                                     : `${roleConfig.border} hover:border-${roleConfig.gradient.split('-')[1]}-400`
                                 }`}>
                                   
                                   {/* Horizontal Layout: Icon + Text + Selection Indicator */}
                                   <div className="flex items-center justify-between">
                                     {/* Icon */}
                                     <div className={`flex items-center justify-center w-10 h-10 bg-gradient-to-br ${roleConfig.gradient} rounded-lg shadow-lg transform transition-all duration-300 ${
                                       isSelected ? 'scale-110 rotate-3' : 'group-hover:scale-105'
                                     }`}>
                                       {roleConfig.icon}
                                     </div>
                                     
                                     {/* Role Title - Centered */}
                                     <div className="flex-1 px-3">
                                       <h3 className={`text-base font-bold bg-gradient-to-r ${roleConfig.gradient} bg-clip-text text-transparent transition-all duration-300 ${
                                         isSelected ? 'scale-105' : ''
                                       }`}>
                                         {getRoleDisplayName(role)}
                                       </h3>
                                       <div className={`w-8 h-0.5 bg-gradient-to-r ${roleConfig.gradient} rounded-full mt-1 transition-all duration-300 ${
                                         isSelected ? 'w-12' : 'group-hover:w-10'
                                       }`}></div>
                                     </div>
                                     
                                     {/* Selection Indicator */}
                                     <div className={`w-5 h-5 rounded-full border-2 transition-all duration-300 flex items-center justify-center ${
                                       isSelected 
                                         ? `bg-gradient-to-r ${roleConfig.gradient} border-transparent` 
                                         : 'bg-white border-gray-300 group-hover:border-gray-400'
                                     }`}>
                                       {isSelected && (
                                         <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                           <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                         </svg>
                                       )}
                                     </div>
                                   </div>
                                   

                                  

                                </div>
                              </label>
                            </div>
                          );
                        })}
                    </div>
                  )}
                </div>
                {error && (
                  <div className="relative group">
                    <div className="absolute inset-0 bg-gradient-to-r from-red-500/10 to-pink-500/10 rounded-xl blur-xl"></div>
                    <div className="relative p-4 bg-white/80 backdrop-blur-sm border-2 border-red-200 rounded-xl shadow-sm">
                      <div className="flex items-center space-x-2">
                        <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <p className="text-red-600 text-sm font-semibold">{error}</p>
                      </div>
                    </div>
                  </div>
                )}
                
                {/* Enhanced Form Actions */}
                <div className="relative group">
                  <div className="absolute inset-0 bg-gradient-to-r from-gray-500/5 to-gray-600/5 rounded-xl blur-xl"></div>
                  <div className="relative flex justify-end gap-4 pt-6 border-t border-gray-200">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setIsDialogOpen(false)} 
                      className="px-8 py-3 bg-white/80 backdrop-blur-sm border-2 border-gray-200 hover:border-gray-300 focus:border-gray-400 focus:ring-2 focus:ring-gray-500/20 transition-all duration-300 rounded-xl shadow-sm hover:shadow-md focus:shadow-lg font-semibold text-gray-700 hover:text-gray-800"
                    >
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    Cancel
                  </Button>
                    <Button 
                      type="submit" 
                      className="px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 focus:ring-2 focus:ring-indigo-500/20 transition-all duration-300 rounded-xl shadow-lg hover:shadow-xl font-semibold text-white transform hover:scale-105"
                    >
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={editingUser ? "M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" : "M12 6v6m0 0v6m0-6h6m-6 0H6"} />
                      </svg>
                      {editingUser ? 'Update User' : 'Create User'}
                  </Button>
                  </div>
                </div>
              </form>
            </DialogContent>
          </Dialog>

          {/* Enhanced Search Bar */}
          <div className="relative group flex-1 mx-4">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <svg 
                className="h-5 w-5 text-gray-400 group-focus-within:text-indigo-500 transition-colors duration-200" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <Input
              type="search"
              placeholder="Search users by name, email, or username..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white/80 backdrop-blur-sm border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all duration-300 rounded-xl shadow-sm hover:shadow-md focus:shadow-lg text-left"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600 transition-colors duration-200"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>

          {/* Enhanced Filter Toggle */}
          <div className="flex items-center gap-3">
            <div className="relative">
              <input
                type="checkbox"
                id="showDeactivated"
                checked={showDeactivated}
                onChange={(e) => setShowDeactivated(e.target.checked)}
                className="sr-only"
              />
              <label
                htmlFor="showDeactivated"
                className={`relative inline-flex items-center justify-center w-14 h-7 rounded-full cursor-pointer transition-all duration-300 ease-in-out ${
                  showDeactivated 
                    ? 'bg-gradient-to-r from-red-500 to-pink-500 shadow-lg shadow-red-500/25' 
                    : 'bg-gray-200 hover:bg-gray-300'
                }`}
              >
                <span
                  className={`absolute left-1 w-5 h-5 bg-white rounded-full shadow-md transition-all duration-300 ease-in-out transform ${
                    showDeactivated ? 'translate-x-7' : 'translate-x-0'
                  }`}
                />
                {/* Icons */}
                <svg 
                  className={`absolute left-1.5 w-3 h-3 transition-all duration-300 ${
                    showDeactivated ? 'text-red-500 opacity-0 scale-0' : 'text-gray-400 opacity-100 scale-100'
                  }`}
                  fill="currentColor" 
                  viewBox="0 0 20 20"
                >
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                </svg>
                <svg 
                  className={`absolute right-1.5 w-3 h-3 transition-all duration-300 ${
                    showDeactivated ? 'text-red-500 opacity-100 scale-100' : 'text-gray-400 opacity-0 scale-0'
                  }`}
                  fill="currentColor" 
                  viewBox="0 0 20 20"
                >
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </label>
            </div>
            <span className="text-sm font-medium text-gray-700 transition-colors duration-200">
              {showDeactivated ? 'Deactivated users' : 'Active users'}
            </span>
          </div>
      </div>


      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>UBC Email</TableHead>
              <TableHead>Username</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Roles</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {displayUsers.map((user) => (
              <TableRow key={user.id}>
                <TableCell>{user.ubcEmail}</TableCell>
                <TableCell>{user.username}</TableCell>
                <TableCell>
                  {user.preferredName
                    ? `${user.preferredName} (${user.legalFirst} ${user.legalLast})`
                    : `${user.legalFirst} ${user.legalLast}`}
                </TableCell>
                <TableCell>
                  {user.roles.map(role => (
                    <span
                      key={role}
                      className={`inline-block px-2 py-1 text-xs font-medium rounded-full mr-1 ${
                        role === 'super_admin' ? 'bg-purple-200 text-purple-700' :
                        role === 'admin' ? 'bg-pink-100 text-pink-800' :
                        role === 'instructor' ? 'bg-blue-100 text-blue-800' :
                        role === 'ta_scheduler' ? 'bg-orange-100 text-orange-800' :
                        role === 'student' ? 'bg-cyan-100 text-cyan-800' :
                        role === 'grad_student' ? 'bg-emerald-100 text-emerald-800' :
                        'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {getRoleDisplayName(role)}
                    </span>
                  ))}
                </TableCell>
                <TableCell>
                  {user.isDeleted ? (
                    <span className="text-red-500">Deactivated</span>
                  ) : user.isVerified ? (
                    <span className="text-green-500">Verified</span>
                  ) : (
                    <span className="text-yellow-500">Unverified</span>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleEdit(user)}
                  >
                    Edit
                  </Button>
                  {/* Super Admins cannot be deactivated by anyone */}
                  {user.roles.includes('super_admin') && (
                    <span className="text-gray-400 text-sm">Protected</span>
                  )}
                  {/* Only super admins can deactivate admins */}
                  {!user.isDeleted && user.roles.includes('admin') && !user.roles.includes('super_admin') && currentUserRoles.includes('super_admin') && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-500 hover:text-red-700"
                      onClick={() => handleDeactivate(user.id)}
                    >
                      Deactivate
                    </Button>
                  )}
                  {/* Admins cannot be deactivated by non-super-admins */}
                  {!user.isDeleted && user.roles.includes('admin') && !user.roles.includes('super_admin') && !currentUserRoles.includes('super_admin') && (
                    <span className="text-gray-400 text-sm">Protected</span>
                  )}
                  {/* All other users can be deactivated by anyone */}
                  {!user.isDeleted && !user.roles.includes('admin') && !user.roles.includes('super_admin') && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-500 hover:text-red-700"
                      onClick={() => handleDeactivate(user.id)}
                    >
                      Deactivate
                    </Button>
                  )}
                  {user.isDeleted && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-green-500 hover:text-green-700"
                      onClick={() => handleReactivate(user.id)}
                    >
                      Reactivate
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {hasMoreUsers && (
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


      <div className="flex justify-between items-center">
        <br />
      </div>

      {/* Bulk Import */}
      <div className="flex justify-between items-center">
        <Button
          variant="outline"
          onClick={() => setShowImport(!showImport)}
          className="flex items-center gap-2"
        >
          {showImport ? (
            <>
              <ChevronUp className="h-4 w-4" />
              Hide Bulk Import
            </>
          ) : (
            <>
              <ChevronDown className="h-4 w-4" />
              Show Bulk Import
            </>
          )}
        </Button>
      </div>

      {showImport && (
        <div className="mb-6 p-4 border rounded-lg bg-gray-50">
          <UserCSVImport onUsersImported={fetchUsers} />
        </div>
      )}

      {/* Confirmation Dialog */}
      <ConfirmationDialog
        open={confirmationDialog.open}
        onOpenChange={(open) => setConfirmationDialog(prev => ({ ...prev, open }))}
        title={confirmationDialog.title}
        description={confirmationDialog.description}
        onConfirm={confirmationDialog.onConfirm}
        confirmText="Confirm"
        cancelText="Cancel"
        variant="destructive"
      />
            </div>
          </AccordionDetails>
        </Accordion>
      </div>
    );
} 