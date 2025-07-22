import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { ChevronDown, ChevronUp } from 'lucide-react';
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
    if (!confirm('Are you sure you want to deactivate this user? They will no longer be able to access the system.')) {
      return;
    }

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
  };

  const handleReactivate = async (userId: string) => {
    if (!confirm('Are you sure you want to reactivate this user? They will be able to access the system again.')) {
      return;
    }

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

  return (
    <div className={className}>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">List of Users</h2>
        <div className="flex gap-4">
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => {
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
              }}>
                Add User
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingUser ? 'Edit User' : 'Add User'}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="ubcEmail">UBC Email</Label>
                    <Input
                      id="ubcEmail"
                      type="email"
                      value={formData.ubcEmail}
                      onChange={(e) => setFormData(prev => ({ ...prev, ubcEmail: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="username">Username</Label>
                    <Input
                      id="username"
                      value={formData.username}
                      onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="legalFirst">Legal First Name</Label>
                    <Input
                      id="legalFirst"
                      value={formData.legalFirst}
                      onChange={(e) => setFormData(prev => ({ ...prev, legalFirst: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="legalLast">Legal Last Name</Label>
                    <Input
                      id="legalLast"
                      value={formData.legalLast}
                      onChange={(e) => setFormData(prev => ({ ...prev, legalLast: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="preferredName">Preferred Name</Label>
                    <Input
                      id="preferredName"
                      value={formData.preferredName}
                      onChange={(e) => setFormData(prev => ({ ...prev, preferredName: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Roles</Label>
                  {editingUser && editingUser.roles.includes('admin') && !editingUser.roles.includes('super_admin') ? (
                    <div className="flex items-center space-x-2">
                      <input
                        type="radio"
                        id="admin"
                        name="role"
                        value="admin"
                        checked={true}
                        disabled
                      />
                      <Label htmlFor="admin" className="text-gray-500">
                        <span className="inline-block px-2 py-1 text-xs font-medium rounded-full bg-pink-100 text-pink-800">
                          Admin (Protected)
                        </span>
                      </Label>
                    </div>
                  ) : (
                    <div className="flex gap-4">
                      {(roleEnum.enumValues || ["super_admin", "admin", "ta_scheduler", "instructor", "student", "ta", "grad_student"])
                        .filter(role => role !== 'ta')
                        .filter(role => {
                          // Only super admins can create admin or super_admin
                          if (currentUserRoles.includes('super_admin')) return true;
                          // Regular admins can only create instructor, scheduler, student
                          return ['instructor', 'ta_scheduler', 'student'].includes(role);
                        })
                        .map((role) => (
                          <div key={role} className="flex items-center space-x-2">
                            <input
                              type="radio"
                              id={role}
                              name="role"
                              value={role}
                              checked={formData.roles[0] === role}
                              onChange={() => setFormData(prev => ({ ...prev, roles: [role] }))}
                            />
                            <Label htmlFor={role}>
                              <span className={`inline-block px-2 py-1 text-xs font-medium rounded-full ${
                                role === 'super_admin' ? 'bg-purple-200 text-purple-700' :
                                role === 'admin' ? 'bg-pink-100 text-pink-800' :
                                role === 'instructor' ? 'bg-blue-100 text-blue-800' :
                                role === 'ta_scheduler' ? 'bg-orange-100 text-orange-800' :
                                role === 'student' ? 'bg-cyan-100 text-cyan-800' :
                                'bg-gray-100 text-gray-800'
                              }`}>
                                {getRoleDisplayName(role)}
                              </span>
                            </Label>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
                {error && <p className="text-red-500 text-sm">{error}</p>}
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">
                    {editingUser ? 'Update' : 'Create'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="mb-6">     
        <div className="flex items-center justify-between gap-4">
          {/* Enhanced Search Bar */}
          <div className="relative group flex-1">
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
            {filteredUsers.map((user) => (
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
    </div>
  );
} 