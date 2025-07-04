'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Sidebar from '@/components/ui/sidebar';
import ProfileIcon from '@/components/ProfileButton';
import { 
  Code2, 
  Cpu, 
  Database, 
  Network, 
  Shield, 
  Zap, 
  Users, 
  Clock,
  BookOpen,
  TrendingUp,
  Star,
  Play,
  Loader2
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

const statusColors = {
  open: 'bg-green-100 text-green-800',
  closed: 'bg-red-100 text-red-800',
  waitlist: 'bg-yellow-100 text-yellow-800',
  draft: 'bg-gray-100 text-gray-800',
  archived: 'bg-gray-100 text-gray-800'
};

export default function ComputerSciencePage() {
  const [computerScienceCourses, setComputerScienceCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('all');

  // Fetch courses from API
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setIsLoading(true);
        const response = await fetch('/api/courses?subject=COSC');
        if (!response.ok) {
          throw new Error('Failed to fetch courses');
        }
        const data = await response.json();
        setComputerScienceCourses(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setIsLoading(false);
      }
    };

    fetchCourses();
  }, []);

  const filteredCourses = computerScienceCourses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         course.number.includes(searchTerm) ||
                         course.skills.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesDifficulty = difficultyFilter === 'all' || course.difficulty === difficultyFilter;
    return matchesSearch && matchesDifficulty;
  });

  if (isLoading) {
    return (
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center bg-gray-50 overflow-auto">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
            <p className="text-gray-600">Loading Computer Science courses...</p>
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
            <h1 className="text-2xl font-bold">Computer Science Courses</h1>
            <ProfileIcon />
          </header>
          <main className="flex-1 p-6 flex items-center justify-center">
            <Card className="max-w-md">
              <CardHeader>
                <CardTitle className="flex items-center text-red-600">
                  <Code2 className="w-5 h-5 mr-2" />
                  Error Loading Courses
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">{error}</p>
                <button 
                  onClick={() => window.location.reload()} 
                  className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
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
            <h1 className="text-2xl font-bold">Computer Science Courses</h1>
            <p className="text-gray-600">Explore the world of computing</p>
          </div>
          <ProfileIcon />
        </header>
        
        <main className="flex-1 overflow-y-auto">
          <div className="p-6">
            {/* Hero Section */}
            <motion.div
              initial={{ opacity: 0, y: -50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="text-center mb-12"
            >
              <div className="relative inline-block">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full blur-xl opacity-20"
                />
                <div className="relative bg-gradient-to-r from-blue-600 to-purple-700 text-white px-8 py-6 rounded-2xl shadow-2xl">
                  <div className="flex items-center justify-center gap-4 mb-4">
                    <Code2 className="w-12 h-12" />
                    <div>
                      <h2 className="text-3xl font-bold">Computer Science</h2>
                      <p className="text-blue-100 text-lg">Explore the world of computing</p>
                    </div>
                  </div>
                  <div className="flex justify-center gap-6 text-sm">
                    <div className="flex items-center gap-2">
                      <Cpu className="w-4 h-4" />
                      <span>Programming</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Database className="w-4 h-4" />
                      <span>Data Science</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Network className="w-4 h-4" />
                      <span>Networks</span>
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
              <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-blue-600 font-medium">Total Courses</p>
                      <p className="text-3xl font-bold text-blue-900">{computerScienceCourses.length}</p>
                    </div>
                    <BookOpen className="w-8 h-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-green-600 font-medium">Available Seats</p>
                      <p className="text-3xl font-bold text-green-900">
                        {computerScienceCourses.reduce((total, course) => 
                          total + course.offerings.reduce((sum, offering) => 
                            sum + (offering.seats || 0), 0), 0
                        )}
                      </p>
                    </div>
                    <Users className="w-8 h-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-purple-600 font-medium">Active Terms</p>
                      <p className="text-3xl font-bold text-purple-900">
                        {new Set(computerScienceCourses.flatMap(c => c.offerings.map(o => o.term?.code)).filter(Boolean)).size}
                      </p>
                    </div>
                    <Clock className="w-8 h-8 text-purple-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-orange-600 font-medium">Enrollment Rate</p>
                      <p className="text-3xl font-bold text-orange-900">
                        {computerScienceCourses.length > 0 
                          ? Math.round((computerScienceCourses.reduce((total, course) => 
                              total + course.offerings.reduce((sum, offering) => 
                                sum + Math.floor((offering.seats || 0) * 0.8), 0), 0) / 
                            computerScienceCourses.reduce((total, course) => 
                              total + course.offerings.reduce((sum, offering) => 
                                sum + (offering.seats || 0), 0), 0)) * 100)
                          : 0}%
                      </p>
                    </div>
                    <TrendingUp className="w-8 h-8 text-orange-600" />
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
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <select
                value={difficultyFilter}
                onChange={(e) => setDifficultyFilter(e.target.value)}
                className="px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Difficulties</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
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
                          ? 'border-blue-500 shadow-xl' 
                          : 'border-gray-200 hover:border-blue-300'
                      }`}
                      onClick={() => setSelectedCourse(selectedCourse?.id === course.id ? null : course)}
                    >
                      <CardHeader className="pb-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-3 py-1 rounded-lg font-mono text-sm">
                                {course.subject} {course.number}
                              </div>
                              <Badge className={difficultyColors[course.difficulty]}>
                                {course.difficulty}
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
                                className="bg-blue-100 text-blue-800 px-2 py-1 rounded-md text-xs font-medium"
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
                <Code2 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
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