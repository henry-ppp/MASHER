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
import Sidebar from '@/components/ui/sidebar';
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
const SubtleBackground = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none">
    <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="absolute inset-0 opacity-30">
        {[...Array(15)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute h-px bg-gradient-to-r from-transparent via-blue-200 to-transparent"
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
        className="absolute w-0.5 h-0.5 bg-blue-300 rounded-full"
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
const ElegantCard = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <motion.div
    className={`relative overflow-hidden rounded-xl bg-white/80 backdrop-blur-sm border border-white/60 shadow-lg hover:shadow-xl transition-all duration-300 ${className}`}
    whileHover={{ 
      scale: 1.01,
      boxShadow: "0 20px 40px -12px rgba(59, 130, 246, 0.15)"
    }}
    transition={{ duration: 0.3 }}
  >
    <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 via-transparent to-indigo-50/50 opacity-0 hover:opacity-100 transition-opacity duration-500" />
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
  setShowPassword 
}: {
  isEditing: boolean;
  formData: any;
  handleInputChange: (field: string, value: string) => void;
  showPassword: boolean;
  setShowPassword: (show: boolean) => void;
}) => {
  if (!isEditing) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.8 }}
    >
      <ElegantCard className="p-6">
        <CardHeader>
          <CardTitle className="text-gray-800 flex items-center">
            <Settings className="w-5 h-5 mr-2 text-blue-600" />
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
                className="bg-white/50 border-gray-200 text-gray-800 placeholder:text-gray-500 pr-10 focus:border-blue-300 focus:ring-blue-200"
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
              className="bg-white/50 border-gray-200 text-gray-800 placeholder:text-gray-500 focus:border-blue-300 focus:ring-blue-200"
              placeholder="Enter new password"
            />
          </div>
          
          <div>
            <Label className="text-gray-600">Confirm New Password</Label>
            <Input
              type="password"
              value={formData.confirmPassword}
              onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
              className="bg-white/50 border-gray-200 text-gray-800 placeholder:text-gray-500 focus:border-blue-300 focus:ring-blue-200"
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
      case 'admin': return 'bg-gradient-to-r from-pink-500 to-rose-500';
      case 'instructor': return 'bg-gradient-to-r from-blue-500 to-cyan-500';
      case 'ta': return 'bg-gradient-to-r from-green-500 to-emerald-500';
      case 'student': return 'bg-gradient-to-r from-purple-500 to-indigo-500';
      default: return 'bg-gradient-to-r from-gray-500 to-slate-500';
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
          <SubtleBackground />
        </div>
        
        <header className="relative z-10 bg-white/80 backdrop-blur-sm border-b border-gray-200 p-4 flex justify-between items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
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
              <ElegantCard className="p-8">
                <div className="flex items-center space-x-8">
                  {/* Avatar Section */}
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    className="relative"
                  >
                    <div className="w-28 h-28 rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 p-1">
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
                        className="absolute -bottom-2 -right-2 w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center cursor-pointer hover:bg-blue-600 transition-colors shadow-lg"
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
                            {role.toUpperCase()}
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
                          className="bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white border-0 shadow-md"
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
                <ElegantCard className="p-6">
                  <CardHeader>
                    <CardTitle className="text-gray-800 flex items-center">
                      <User className="w-5 h-5 mr-2 text-blue-600" />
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
                          className="bg-white/50 border-gray-200 text-gray-800 placeholder:text-gray-500 focus:border-blue-300 focus:ring-blue-200"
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
                        <Mail className="w-4 h-4 mr-2 text-blue-500" />
                        {user?.ubcEmail}
                      </p>
                    </div>
                    
                    <div>
                      <Label className="text-gray-600">Phone</Label>
                      {isEditing ? (
                        <Input
                          value={formData.phone}
                          onChange={(e) => handleInputChange('phone', e.target.value)}
                          className="bg-white/50 border-gray-200 text-gray-800 placeholder:text-gray-500 focus:border-blue-300 focus:ring-blue-200"
                          placeholder="Enter phone number"
                        />
                      ) : (
                        <p className="text-gray-800 font-medium flex items-center">
                          <Phone className="w-4 h-4 mr-2 text-blue-500" />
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
                <ElegantCard className="p-6">
                  <CardHeader>
                    <CardTitle className="text-gray-800 flex items-center">
                      <Shield className="w-5 h-5 mr-2 text-blue-600" />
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
                        <Calendar className="w-4 h-4 mr-2 text-blue-500" />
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
            />

            {/* Stats Cards - Hide for admin users */}
            {!user?.roles?.includes('admin') && (
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="grid grid-cols-1 md:grid-cols-4 gap-4"
              >
                {[
                  { icon: GraduationCap, label: 'Courses Taught', value: '12', color: 'from-blue-500 to-cyan-500' },
                  { icon: Award, label: 'Awards', value: '5', color: 'from-yellow-500 to-orange-500' },
                  { icon: Star, label: 'Rating', value: '4.8', color: 'from-purple-500 to-pink-500' },
                  { icon: Zap, label: 'Experience', value: '3y', color: 'from-green-500 to-emerald-500' },
                ].map((stat, index) => (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.5 + index * 0.1 }}
                    whileHover={{ scale: 1.02 }}
                  >
                    <ElegantCard className="p-4 text-center">
                      <div className={`w-10 h-10 rounded-full bg-gradient-to-r ${stat.color} mx-auto mb-3 flex items-center justify-center`}>
                        <stat.icon className="w-5 h-5 text-white" />
                      </div>
                      <h3 className="text-xl font-bold text-gray-800 mb-1">{stat.value}</h3>
                      <p className="text-gray-600 text-sm">{stat.label}</p>
                    </ElegantCard>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
} 