'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Sidebar from '@/components/ui/sidebar';
import ProfileIcon from '@/components/ProfileButton';
import { 
  Atom, 
  Zap, 
  Target, 
  TrendingUp, 
  Users, 
  Clock,
  BookOpen,
  Star,
  Play,
  Brain,
  Loader2,
  Rocket,
  Globe
} from 'lucide-react';

interface Course {
  id: string;
  subject: string;
  number: string;
  title: string;
  description: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  credits: number;
  prerequisites: string[];
  skills: string[];
  offerings: CourseOffering[];
  category: 'Mechanics' | 'Electromagnetism' | 'Thermodynamics' | 'Quantum' | 'Optics';
}

interface CourseOffering {
  id: string;
  section: string;
  seats: number;
  status: 'draft' | 'open' | 'closed' | 'archived';
  startDate: string | null;
  endDate: string | null;
  term: {
    id: string;
    code: string;
    name: string;
    startDate: string;
    endDate: string;
  } | null;
  instructors: {
    id: string;
    name: string;
    user: {
      id: string;
      email: string;
      firstName: string;
      lastName: string;
    } | null;
  }[];
}



const difficultyColors = {
  Beginner: 'bg-green-100 text-green-800 border-green-200',
  Intermediate: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  Advanced: 'bg-red-100 text-red-800 border-red-200'
};

const categoryColors = {
  Mechanics: 'bg-blue-100 text-blue-800',
  Electromagnetism: 'bg-purple-100 text-purple-800',
  Thermodynamics: 'bg-red-100 text-red-800',
  Quantum: 'bg-indigo-100 text-indigo-800',
  Optics: 'bg-cyan-100 text-cyan-800'
};

const statusColors = {
  open: 'bg-green-100 text-green-800',
  closed: 'bg-red-100 text-red-800',
  waitlist: 'bg-yellow-100 text-yellow-800',
  draft: 'bg-gray-100 text-gray-800',
  archived: 'bg-gray-100 text-gray-800'
};

// Particle Animation Component
const ParticleAnimation = () => (
  <div className="absolute inset-0 overflow-hidden opacity-20">
    <div className="relative w-full h-full">
      {[...Array(20)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-2 h-2 bg-yellow-400 rounded-full"
          animate={{
            x: [0, 100, 0],
            y: [0, -50, 0],
            opacity: [0, 1, 0],
          }}
          transition={{
            duration: 3 + Math.random() * 2,
            repeat: Infinity,
            delay: Math.random() * 2,
          }}
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
        />
      ))}
    </div>
  </div>
);

export default function PhysicsPage() {
  const [physicsCourses, setPhysicsCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  // Fetch courses from API
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setIsLoading(true);
        const response = await fetch('/api/courses?subject=PHYS');
        if (!response.ok) {
          throw new Error('Failed to fetch courses');
        }
        const data = await response.json();
        setPhysicsCourses(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setIsLoading(false);
      }
    };

    fetchCourses();
  }, []);

  const filteredCourses = physicsCourses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         course.number.includes(searchTerm) ||
                         course.skills.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesDifficulty = difficultyFilter === 'all' || course.difficulty === difficultyFilter;
    const matchesCategory = categoryFilter === 'all' || course.category === categoryFilter;
    return matchesSearch && matchesDifficulty && matchesCategory;
  });

  if (isLoading) {
    return (
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center bg-gray-50 overflow-auto">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-yellow-600" />
            <p className="text-gray-600">Loading Physics courses...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <div className="flex-1 flex flex-col overflow-auto">
          <header className="bg-white border-b border-[#dfdfdf] p-4 flex justify-between items-center">
            <h1 className="text-2xl font-bold">Physics Courses</h1>
            <ProfileIcon />
          </header>
          <main className="flex-1 p-6 flex items-center justify-center">
            <Card className="max-w-md">
              <CardHeader>
                <CardTitle className="flex items-center text-red-600">
                  <Atom className="w-5 h-5 mr-2" />
                  Error Loading Courses
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">{error}</p>
                <button 
                  onClick={() => window.location.reload()} 
                  className="w-full bg-yellow-600 text-white px-4 py-2 rounded-lg hover:bg-yellow-700"
                >
                  Retry
                </button>
              </CardContent>
            </Card>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-auto">
        <header className="bg-white border-b border-[#dfdfdf] p-4 flex justify-between items-center flex-shrink-0">
          <div>
            <h1 className="text-2xl font-bold">Physics Courses</h1>
            <p className="text-gray-600">Explore the fundamental laws of nature</p>
          </div>
          <ProfileIcon />
        </header>
        
        <main className="flex-1 overflow-y-auto relative">
          <ParticleAnimation />
          <div className="p-6 relative z-10">
            {/* Hero Section */}
            <motion.div
              initial={{ opacity: 0, y: -50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="text-center mb-12"
            >
              <div className="relative inline-block">
                <motion.div
                  animate={{ 
                    rotate: 360,
                    scale: [1, 1.1, 1]
                  }}
                  transition={{ 
                    rotate: { duration: 25, repeat: Infinity, ease: "linear" },
                    scale: { duration: 3, repeat: Infinity, ease: "easeInOut" }
                  }}
                  className="absolute inset-0 bg-gradient-to-r from-yellow-500 to-orange-600 rounded-full blur-xl opacity-20"
                />
                <div className="relative bg-gradient-to-r from-yellow-600 to-orange-700 text-white px-8 py-6 rounded-2xl shadow-2xl">
                  <div className="flex items-center justify-center gap-4 mb-4">
                    <Atom className="w-12 h-12" />
                    <div>
                      <h2 className="text-3xl font-bold">Physics</h2>
                      <p className="text-yellow-100 text-lg">Explore the fundamental laws of nature</p>
                    </div>
                  </div>
                  <div className="flex justify-center gap-6 text-sm">
                    <div className="flex items-center gap-2">
                      <Target className="w-4 h-4" />
                      <span>Mechanics</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Zap className="w-4 h-4" />
                      <span>Electromagnetism</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Rocket className="w-4 h-4" />
                      <span>Quantum</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Stats Cards */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8"
            >
              <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-yellow-600 font-medium">Total Courses</p>
                      <p className="text-3xl font-bold text-yellow-900">{physicsCourses.length}</p>
                    </div>
                    <BookOpen className="w-8 h-8 text-yellow-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-orange-600 font-medium">Available Seats</p>
                      <p className="text-3xl font-bold text-orange-900">
                        {physicsCourses.reduce((total, course) => 
                          total + course.offerings.reduce((sum, offering) => 
                            sum + (offering.seats || 0), 0), 0
                        )}
                      </p>
                    </div>
                    <Users className="w-8 h-8 text-orange-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-red-600 font-medium">Categories</p>
                      <p className="text-3xl font-bold text-red-900">
                        {new Set(physicsCourses.map(c => c.category)).size}
                      </p>
                    </div>
                    <Globe className="w-8 h-8 text-red-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-amber-600 font-medium">Enrollment Rate</p>
                      <p className="text-3xl font-bold text-amber-900">
                        {physicsCourses.length > 0 
                          ? Math.round((physicsCourses.reduce((total, course) => 
                              total + course.offerings.reduce((sum, offering) => 
                                sum + Math.floor((offering.seats || 0) * 0.8), 0), 0) / 
                            physicsCourses.reduce((total, course) => 
                              total + course.offerings.reduce((sum, offering) => 
                                sum + (offering.seats || 0), 0), 0)) * 100)
                          : 0}%
                      </p>
                    </div>
                    <TrendingUp className="w-8 h-8 text-amber-600" />
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Filters */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="flex flex-col md:flex-row gap-4 mb-8"
            >
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="Search courses, skills, or course numbers..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                />
              </div>
              <select
                value={difficultyFilter}
                onChange={(e) => setDifficultyFilter(e.target.value)}
                className="px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
              >
                <option value="all">All Difficulties</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
              >
                <option value="all">All Categories</option>
                <option value="Mechanics">Mechanics</option>
                <option value="Electromagnetism">Electromagnetism</option>
                <option value="Thermodynamics">Thermodynamics</option>
                <option value="Quantum">Quantum</option>
                <option value="Optics">Optics</option>
              </select>
            </motion.div>

            {/* Course Grid */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.6 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-6"
            >
              <AnimatePresence>
                {filteredCourses.map((course, index) => (
                  <motion.div
                    key={course.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    exit={{ opacity: 0, y: -20 }}
                  >
                    <Card 
                      className={`cursor-pointer transition-all duration-300 hover:shadow-xl hover:scale-105 border-2 ${
                        selectedCourse?.id === course.id 
                          ? 'border-yellow-500 shadow-xl' 
                          : 'border-gray-200 hover:border-yellow-300'
                      }`}
                      onClick={() => setSelectedCourse(selectedCourse?.id === course.id ? null : course)}
                    >
                      <CardHeader className="pb-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <div className="bg-gradient-to-r from-yellow-500 to-orange-600 text-white px-3 py-1 rounded-lg font-mono text-sm">
                                {course.subject} {course.number}
                              </div>
                              <Badge className={difficultyColors[course.difficulty]}>
                                {course.difficulty}
                              </Badge>
                              <Badge className={categoryColors[course.category]}>
                                {course.category}
                              </Badge>
                            </div>
                            <CardTitle className="text-xl mb-2">{course.title}</CardTitle>
                            <p className="text-gray-600 text-sm">{course.description}</p>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-gray-500">
                            <Zap className="w-4 h-4" />
                            <span>{course.credits} credits</span>
                          </div>
                        </div>
                      </CardHeader>

                      <CardContent>
                        {/* Skills */}
                        <div className="mb-4">
                          <p className="text-sm font-medium text-gray-700 mb-2">Skills Covered:</p>
                          <div className="flex flex-wrap gap-2">
                            {course.skills.map((skill, skillIndex) => (
                              <motion.span
                                key={skill}
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: skillIndex * 0.1 }}
                                className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded-md text-xs font-medium"
                              >
                                {skill}
                              </motion.span>
                            ))}
                          </div>
                        </div>

                        {/* Prerequisites */}
                        {course.prerequisites && course.prerequisites.length > 0 && (
                          <div className="mb-4">
                            <p className="text-sm font-medium text-gray-700 mb-2">Prerequisites:</p>
                            <div className="flex flex-wrap gap-2">
                              {course.prerequisites.map((prereq) => (
                                <span key={prereq} className="bg-gray-100 text-gray-700 px-2 py-1 rounded-md text-xs">
                                  {prereq}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Offerings */}
                        <div>
                          <p className="text-sm font-medium text-gray-700 mb-2">Available Sections:</p>
                          <div className="space-y-2">
                            {course.offerings.map((offering) => (
                              <div key={offering.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                <div className="flex items-center gap-3">
                                  <div className="text-sm">
                                    <span className="font-medium">Section {offering.section}</span>
                                    <div className="text-gray-500">
                                      {offering.term?.code || 'TBD'} • {offering.instructors.map(i => i.name).join(', ') || 'TBD'}
                                    </div>
                                  </div>
                                </div>
                                <div className="flex items-center gap-3">
                                  <div className="text-right text-sm">
                                    <div className="text-gray-600">{offering.seats || 0} seats</div>
                                    <div className="text-xs text-gray-500">available</div>
                                  </div>
                                  <Badge className={statusColors[offering.status]}>
                                    {offering.status.toUpperCase()}
                                  </Badge>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>

            {/* No Results */}
            {filteredCourses.length === 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-12"
              >
                <Atom className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-medium text-gray-600 mb-2">No courses found</h3>
                <p className="text-gray-500">Try adjusting your search or filter criteria</p>
              </motion.div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
} 