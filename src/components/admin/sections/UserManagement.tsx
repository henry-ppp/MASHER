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

  const handleDelete = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user?')) {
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
        throw new Error('Failed to delete user');
      }

      toast.success('User deleted successfully');
      fetchUsers();
    } catch (error) {
      console.error('Error deleting user:', error);
      toast.error('Failed to delete user');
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
      default:
        return role;
    }
  };

  const filteredUsers = users.filter(user => {
    const searchLower = searchQuery.toLowerCase();
    return (
      user.ubcEmail.toLowerCase().includes(searchLower) ||
      user.username.toLowerCase().includes(searchLower) ||
      user.legalFirst.toLowerCase().includes(searchLower) ||
      user.legalLast.toLowerCase().includes(searchLower) ||
      (user.preferredName?.toLowerCase().includes(searchLower) ?? false)
    );
  });

  return (
    <div className={className}>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">List of Users</h2>
        <div className="flex gap-4">
          <Input
            type="search"
            placeholder="Search users..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-64"
          />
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
                      {roleEnum.enumValues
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
                        'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {getRoleDisplayName(role)}
                    </span>
                  ))}
                </TableCell>
                <TableCell>
                  {user.isDeleted ? (
                    <span className="text-red-500">Deleted</span>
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
                  {/* Super Admins cannot be deleted by anyone */}
                  {user.roles.includes('super_admin') && (
                    <span className="text-gray-400 text-sm">Protected</span>
                  )}
                  {/* Only super admins can delete admins */}
                  {!user.isDeleted && user.roles.includes('admin') && !user.roles.includes('super_admin') && currentUserRoles.includes('super_admin') && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-500 hover:text-red-700"
                      onClick={() => handleDelete(user.id)}
                    >
                      Delete
                    </Button>
                  )}
                  {/* Admins cannot be deleted by non-super-admins */}
                  {!user.isDeleted && user.roles.includes('admin') && !user.roles.includes('super_admin') && !currentUserRoles.includes('super_admin') && (
                    <span className="text-gray-400 text-sm">Protected</span>
                  )}
                  {/* All other users can be deleted by anyone */}
                  {!user.isDeleted && !user.roles.includes('admin') && !user.roles.includes('super_admin') && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-500 hover:text-red-700"
                      onClick={() => handleDelete(user.id)}
                    >
                      Delete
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