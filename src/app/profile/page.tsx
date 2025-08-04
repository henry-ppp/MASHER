'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';
import Sidebar from '@/components/ui/updateSidebar';
import ProfileButton from '@/components/ProfileButton';
import { 
  User, 
  Mail, 
  Phone, 
  Camera, 
  Save, 
  Edit3, 
  Shield, 
  Calendar,
  Settings,
  Eye,
  EyeOff,
  CheckCircle,
  AlertCircle,
  Loader2,
  GraduationCap,
  Award,
  Star,
  Zap
} from 'lucide-react';

interface UserProfile {
  id: string;
  ubcEmail: string;
  username: string;
  legalFirst: string;
  legalLast: string;
  preferredName?: string;
  phone?: string;
  avatarUrl?: string;
  isVerified: boolean;
  roles: string[];
  createdAt: string;
}

// Subtle Background Animation Component
const SubtleBackground = ({ roleColors }: { roleColors: any }) => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none">
    <div className={`absolute inset-0 bg-gradient-to-br ${roleColors.bg}`}>
      <div className="absolute inset-0 opacity-30">
        {[...Array(15)].map((_, i) => (
          <motion.div
            key={i}
            className={`absolute h-px bg-gradient-to-r from-transparent via-${roleColors.accent}-200 to-transparent`}
            style={{
              top: `${i * 7}%`,
              left: '0',
              right: '0',
            }}
            animate={{
              opacity: [0.2, 0.5, 0.2],
              scaleX: [0.9, 1, 0.9],
            }}
            transition={{
              duration: 4 + i * 0.3,
              repeat: Infinity,
              delay: i * 0.2,
            }}
          />
        ))}
      </div>
    </div>
    
    {[...Array(30)].map((_, i) => (
      <motion.div
        key={i}
        className={`absolute w-0.5 h-0.5 bg-${roleColors.accent}-300 rounded-full`}
        style={{
          left: `${Math.random() * 100}%`,
          top: `${Math.random() * 100}%`,
        }}
        animate={{
          y: [0, -15, 0],
          opacity: [0, 0.6, 0],
          scale: [0, 1, 0],
        }}
        transition={{
          duration: 6 + Math.random() * 3,
          repeat: Infinity,
          delay: Math.random() * 3,
        }}
      />
    ))}
  </div>
);

// Elegant Card Component
const ElegantCard = ({ children, className = "", roleColors }: { children: React.ReactNode; className?: string; roleColors: any }) => (
  <motion.div
    className={`relative overflow-hidden rounded-xl bg-white/80 backdrop-blur-sm border border-white/60 shadow-lg hover:shadow-xl transition-all duration-300 ${className}`}
    whileHover={{ 
      scale: 1.01,
      boxShadow: `0 20px 40px -12px rgba(59, 130, 246, 0.15)`
    }}
    transition={{ duration: 0.3 }}
  >
    <div className={`absolute inset-0 bg-gradient-to-br ${roleColors.card} opacity-0 hover:opacity-100 transition-opacity duration-500`} />
    <div className="relative z-10">
      {children}
    </div>
  </motion.div>
);

// Password Change Component
const PasswordChangeSection = ({ 
  isEditing, 
  formData, 
  handleInputChange, 
  showPassword, 
  setShowPassword,
  roleColors
}: {
  isEditing: boolean;
  formData: any;
  handleInputChange: (field: string, value: string) => void;
  showPassword: boolean;
  setShowPassword: (show: boolean) => void;
  roleColors: any;
}) => {
  if (!isEditing) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.8 }}
    >
      <ElegantCard className="p-6" roleColors={roleColors}>
        <CardHeader>
          <CardTitle className="text-gray-800 flex items-center">
            <Settings className={`w-5 h-5 mr-2 ${roleColors.icon}`} />
            Change Password
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label className="text-gray-600">Current Password</Label>
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                value={formData.currentPassword}
                onChange={(e) => handleInputChange('currentPassword', e.target.value)}
                className={`bg-white/50 border-gray-200 text-gray-800 placeholder:text-gray-500 pr-10 focus:border-${roleColors.accent}-300 focus:ring-${roleColors.accent}-200`}
                placeholder="Enter current password"
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-0 top-0 h-full px-3 text-gray-500 hover:text-gray-700"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </Button>
            </div>
          </div>
          
          <div>
            <Label className="text-gray-600">New Password</Label>
            <Input
              type="password"
              value={formData.newPassword}
              onChange={(e) => handleInputChange('newPassword', e.target.value)}
              className={`bg-white/50 border-gray-200 text-gray-800 placeholder:text-gray-500 focus:border-${roleColors.accent}-300 focus:ring-${roleColors.accent}-200`}
              placeholder="Enter new password"
            />
          </div>
          
          <div>
            <Label className="text-gray-600">Confirm New Password</Label>
            <Input
              type="password"
              value={formData.confirmPassword}
              onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
              className={`bg-white/50 border-gray-200 text-gray-800 placeholder:text-gray-500 focus:border-${roleColors.accent}-300 focus:ring-${roleColors.accent}-200`}
              placeholder="Confirm new password"
            />
          </div>
        </CardContent>
      </ElegantCard>
    </motion.div>
  );
};

export default function ProfilePage() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string>('');
  const router = useRouter();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    preferredName: '',
    phone: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  // Role-based
  const getRoleColors = (roles: string[]) => {
    if (roles.includes('super_admin')) {
      return {
        primary: 'from-purple-500 to-violet-600',
        secondary: 'from-purple-400 to-violet-500',
        accent: 'purple',
        hover: 'hover:from-purple-600 hover:to-violet-700',
        bg: 'from-purple-50 via-violet-50 to-purple-50',
        card: 'from-purple-500/10 to-violet-500/10',
        border: 'border-purple-200',
        text: 'text-purple-600',
        icon: 'text-purple-600'
      };
    } else if (roles.includes('admin')) {
      return {
        primary: 'from-pink-500 to-rose-600',
        secondary: 'from-pink-400 to-rose-500',
        accent: 'pink',
        hover: 'hover:from-pink-600 hover:to-rose-700',
        bg: 'from-pink-50 via-rose-50 to-pink-50',
        card: 'from-pink-500/10 to-rose-500/10',
        border: 'border-pink-200',
        text: 'text-pink-600',
        icon: 'text-pink-600'
      };
    } else if (roles.includes('instructor')) {
      return {
        primary: 'from-blue-500 to-cyan-600',
        secondary: 'from-blue-400 to-cyan-500',
        accent: 'blue',
        hover: 'hover:from-blue-600 hover:to-cyan-700',
        bg: 'from-blue-50 via-cyan-50 to-blue-50',
        card: 'from-blue-500/10 to-cyan-500/10',
        border: 'border-blue-200',
        text: 'text-blue-600',
        icon: 'text-blue-600'
      };
    } else if (roles.includes('ta_scheduler')) {
      return {
        primary: 'from-orange-500 to-amber-600',
        secondary: 'from-orange-400 to-amber-500',
        accent: 'orange',
        hover: 'hover:from-orange-600 hover:to-amber-700',
        bg: 'from-orange-50 via-amber-50 to-orange-50',
        card: 'from-orange-500/10 to-amber-500/10',
        border: 'border-orange-200',
        text: 'text-orange-600',
        icon: 'text-orange-600'
      };
    } else if (roles.includes('grad_student')) {
      return {
        primary: 'from-emerald-500 to-teal-600',
        secondary: 'from-emerald-400 to-teal-500',
        accent: 'emerald',
        hover: 'hover:from-emerald-600 hover:to-teal-700',
        bg: 'from-emerald-50 via-teal-50 to-emerald-50',
        card: 'from-emerald-500/10 to-teal-500/10',
        border: 'border-emerald-200',
        text: 'text-emerald-600',
        icon: 'text-emerald-600'
      };
    } else {
      return {
        primary: 'from-cyan-500 to-blue-600',
        secondary: 'from-cyan-400 to-blue-500',
        accent: 'cyan',
        hover: 'hover:from-cyan-600 hover:to-blue-700',
        bg: 'from-cyan-50 via-blue-50 to-cyan-50',
        card: 'from-cyan-500/10 to-blue-500/10',
        border: 'border-cyan-200',
        text: 'text-cyan-600',
        icon: 'text-cyan-600'
      };
    }
  };

  const roleColors = user ? getRoleColors(user.roles) : getRoleColors([]);

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          router.push('/login');
          return;
        }

        const response = await fetch('/api/profile', {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          if (response.status === 401) {
            router.push('/login');
            return;
          }
          throw new Error('Failed to fetch profile');
        }

        const userData = await response.json();
        setUser(userData);
        setFormData({
          preferredName: userData.preferredName || '',
          phone: userData.phone || '',
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        });
      } catch (error) {
        console.error('Error fetching profile:', error);
        toast({
          title: "Error",
          description: "Failed to load profile data",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, [router, toast]);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setAvatarPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    
    try {
      const token = localStorage.getItem('token');
      const updateData: any = {
        preferredName: formData.preferredName,
        phone: formData.phone,
      };

      if (formData.newPassword) {
        if (formData.newPassword !== formData.confirmPassword) {
          toast({
            title: "Error",
            description: "New passwords don't match",
            variant: "destructive",
          });
          return;
        }
        updateData.newPassword = formData.newPassword;
      }

      const response = await fetch('/api/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(updateData),
      });

      if (!response.ok) {
        throw new Error('Failed to update profile');
      }

      // Update local state
      setUser(prev => prev ? { ...prev, ...updateData } : null);
      setIsEditing(false);
      
      toast({
        title: "Success",
        description: "Profile updated successfully!",
      });
    } catch (error) {
      console.error('Error updating profile:', error);
      toast({
        title: "Error",
        description: "Failed to update profile. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'super_admin': return 'bg-gradient-to-r from-purple-500 to-violet-500';
      case 'admin': return 'bg-gradient-to-r from-pink-500 to-rose-500';
      case 'instructor': return 'bg-gradient-to-r from-blue-500 to-cyan-500';
      case 'ta_scheduler': return 'bg-gradient-to-r from-orange-500 to-amber-500';
      case 'grad_student': return 'bg-gradient-to-r from-emerald-500 to-teal-500';
      case 'ta': return 'bg-gradient-to-r from-green-500 to-emerald-500';
      case 'student': return 'bg-gradient-to-r from-cyan-500 to-blue-500';
      default: return 'bg-gradient-to-r from-gray-500 to-slate-500';
    }
  };

  const getRoleDisplayName = (role: string) => {
    switch (role) {
      case 'super_admin': return 'Head Admin';
      case 'admin': return 'Admin';
      case 'instructor': return 'Instructor';
      case 'ta_scheduler': return 'Scheduler';
      case 'grad_student': return 'Graduate Student';
      case 'ta': return 'TA';
      case 'student': return 'Student';
      default: return role.charAt(0).toUpperCase() + role.slice(1).replace('_', ' ');
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col relative">
        <div className="absolute inset-0">
          <SubtleBackground roleColors={roleColors} />
        </div>
        
        <header className="relative z-10 bg-white/80 backdrop-blur-sm border-b border-gray-200 p-4 flex justify-between items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className={`text-2xl font-bold bg-gradient-to-r ${roleColors.primary} bg-clip-text text-transparent`}>
              Profile Settings
            </h1>
            <p className="text-gray-600">Manage your account information</p>
          </motion.div>
          <ProfileButton />
        </header>
        
        <main className="flex-1 overflow-y-auto relative z-10">
          <div className="p-6 space-y-6">
            {/* Profile Header */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              <ElegantCard className="p-8" roleColors={roleColors}>
                <div className="flex items-center space-x-8">
                  {/* Avatar Section */}
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    className="relative"
                  >
                    <div className={`w-28 h-28 rounded-full bg-gradient-to-br ${roleColors.primary} p-1`}>
                      <div className="w-full h-full rounded-full bg-white flex items-center justify-center overflow-hidden">
                        {avatarPreview ? (
                          <img 
                            src={avatarPreview} 
                            alt="Avatar" 
                            className="w-full h-full object-cover"
                          />
                        ) : user?.avatarUrl ? (
                          <img 
                            src={user.avatarUrl} 
                            alt="Avatar" 
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <User className="w-12 h-12 text-gray-400" />
                        )}
                      </div>
                    </div>
                    
                    {isEditing && (
                      <motion.label
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className={`absolute -bottom-2 -right-2 w-8 h-8 bg-gradient-to-r ${roleColors.primary} rounded-full flex items-center justify-center cursor-pointer ${roleColors.hover} transition-colors shadow-lg`}
                      >
                        <Camera className="w-4 h-4 text-white" />
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleAvatarChange}
                          className="hidden"
                        />
                      </motion.label>
                    )}
                  </motion.div>

                  {/* User Info */}
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-3">
                      <h2 className="text-2xl font-bold text-gray-800">
                        {user?.preferredName || `${user?.legalFirst} ${user?.legalLast}`}
                      </h2>
                      {user?.isVerified && (
                        <motion.div
                          animate={{ scale: [1, 1.1, 1] }}
                          transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 3 }}
                        >
                          <CheckCircle className="w-5 h-5 text-green-500" />
                        </motion.div>
                      )}
                    </div>
                    
                    <p className="text-gray-600 text-lg mb-3">@{user?.username}</p>
                    
                    <div className="flex flex-wrap gap-2">
                      {user?.roles?.map((role, index) => (
                        <motion.div
                          key={role}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: index * 0.1 }}
                        >
                          <Badge className={`${getRoleBadgeColor(role)} text-white border-0 text-xs`}>
                            {getRoleDisplayName(role)}
                          </Badge>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex space-x-3">
                    {!isEditing ? (
                      <motion.div
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <Button
                          onClick={() => setIsEditing(true)}
                          className={`bg-gradient-to-r ${roleColors.primary} ${roleColors.hover} text-white border-0 shadow-md`}
                        >
                          <Edit3 className="w-4 h-4 mr-2" />
                          Edit Profile
                        </Button>
                      </motion.div>
                    ) : (
                      <div className="flex space-x-3">
                        <Button
                          onClick={() => setIsEditing(false)}
                          variant="outline"
                          className="border-gray-300 text-gray-700 hover:bg-gray-50"
                        >
                          Cancel
                        </Button>
                        <Button
                          onClick={handleSave}
                          disabled={saving}
                          className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white border-0 shadow-md"
                        >
                          {saving ? (
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          ) : (
                            <Save className="w-4 h-4 mr-2" />
                          )}
                          {saving ? 'Saving...' : 'Save Changes'}
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </ElegantCard>
            </motion.div>

            {/* Profile Details */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Personal Information */}
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
              >
                <ElegantCard className="p-6" roleColors={roleColors}>
                  <CardHeader>
                    <CardTitle className="text-gray-800 flex items-center">
                      <User className={`w-5 h-5 mr-2 ${roleColors.icon}`} />
                      Personal Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label className="text-gray-600">Legal Name</Label>
                      <p className="text-gray-800 font-medium">
                        {user?.legalFirst} {user?.legalLast}
                      </p>
                    </div>
                    
                    <div>
                      <Label className="text-gray-600">Preferred Name</Label>
                      {isEditing ? (
                        <Input
                          value={formData.preferredName}
                          onChange={(e) => handleInputChange('preferredName', e.target.value)}
                          className={`bg-white/50 border-gray-200 text-gray-800 placeholder:text-gray-500 focus:border-${roleColors.accent}-300 focus:ring-${roleColors.accent}-200`}
                          placeholder="Enter preferred name"
                        />
                      ) : (
                        <p className="text-gray-800 font-medium">
                          {user?.preferredName || 'Not set'}
                        </p>
                      )}
                    </div>
                    
                    <div>
                      <Label className="text-gray-600">Email</Label>
                      <p className="text-gray-800 font-medium flex items-center">
                        <Mail className={`w-4 h-4 mr-2 ${roleColors.icon}`} />
                        {user?.ubcEmail}
                      </p>
                    </div>
                    
                    <div>
                      <Label className="text-gray-600">Phone</Label>
                      {isEditing ? (
                        <Input
                          value={formData.phone}
                          onChange={(e) => handleInputChange('phone', e.target.value)}
                          className={`bg-white/50 border-gray-200 text-gray-800 placeholder:text-gray-500 focus:border-${roleColors.accent}-300 focus:ring-${roleColors.accent}-200`}
                          placeholder="Enter phone number"
                        />
                      ) : (
                        <p className="text-gray-800 font-medium flex items-center">
                          <Phone className={`w-4 h-4 mr-2 ${roleColors.icon}`} />
                          {user?.phone || 'Not provided'}
                        </p>
                      )}
                    </div>
                  </CardContent>
                </ElegantCard>
              </motion.div>

              {/* Account Information */}
              <motion.div
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
              >
                <ElegantCard className="p-6" roleColors={roleColors}>
                  <CardHeader>
                    <CardTitle className="text-gray-800 flex items-center">
                      <Shield className={`w-5 h-5 mr-2 ${roleColors.icon}`} />
                      Account Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label className="text-gray-600">Username</Label>
                      <p className="text-gray-800 font-medium">@{user?.username}</p>
                    </div>
                    
                    <div>
                      <Label className="text-gray-600">Verification Status</Label>
                      <div className="flex items-center">
                        {user?.isVerified ? (
                          <Badge className="bg-green-500 text-white border-0">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Verified
                          </Badge>
                        ) : (
                          <Badge className="bg-yellow-500 text-white border-0">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            Pending
                          </Badge>
                        )}
                      </div>
                    </div>
                    
                    <div>
                      <Label className="text-gray-600">Member Since</Label>
                      <p className="text-gray-800 font-medium flex items-center">
                        <Calendar className={`w-4 h-4 mr-2 ${roleColors.icon}`} />
                        {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Unknown'}
                      </p>
                    </div>
                    
                    <div>
                      <Label className="text-gray-600">User ID</Label>
                      <p className="text-gray-500 font-mono text-sm">{user?.id}</p>
                    </div>
                  </CardContent>
                </ElegantCard>
              </motion.div>
            </div>

            {/* Password Change Section */}
            <PasswordChangeSection
              isEditing={isEditing}
              formData={formData}
              handleInputChange={handleInputChange}
              showPassword={showPassword}
              setShowPassword={setShowPassword}
              roleColors={roleColors}
            />
          </div>
        </main>
      </div>
    </div>
  );
} 