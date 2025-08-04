"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AnalyticsSidebar from '@/components/ui/updateSidebar';
import { NotificationsButton } from "@/components/NotificationsButton";
import ProfileButton from '@/components/ProfileButton';
import ApplicationStatusTable from '@/components/student/ApplicationStatusTable';
import StudentApplicationSidebar from '@/components/student/StudentApplicationSidebar';
import Link from 'next/link';

export default function ApplicationsPage() {
    const router = useRouter();
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    
    // Placeholder for selected application/term
    const [selectedTerm, setSelectedTerm] = useState<string | null>(null);
    // Placeholder for applications data (to be refactored in next steps)
    // const [applications, setApplications] = useState<ApplicationByTerm[]>([]);

    // Handler for selecting a term/application
    const handleTermSelect = (term: string) => {
        setSelectedTerm(term);
    };

    // Handler for closing the sidebar
    const handleCloseSidebar = () => {
        setSelectedTerm(null);
    };

    // Placeholder for checking if user can apply for a new term (to be implemented)
    const canApplyForNewTerm = true;

    // Check authentication on component mount
    useEffect(() => {
        const checkAuth = () => {
            const token = localStorage.getItem('token');
            const user = localStorage.getItem('user');
            
            if (!token || !user) {
                router.push('/login');
                return;
            }
            
            try {
                const userData = JSON.parse(user);
                if (!userData.id) {
                    router.push('/login');
                    return;
                }
                
                // Check if user has appropriate role for TA applications
                // This page should only be accessible to students/TAs
                const userRoles = userData.roles || [];
                const isStudent = userRoles.includes('student') || userRoles.includes('ta');
                
                if (!isStudent) {
                    // Redirect to appropriate page based on role
                    if (userRoles.includes('admin')) {
                        router.push('/admin');
                    } else if (userRoles.includes('instructor')) {
                        router.push('/instructor');
                    } else if (userRoles.includes('ta_scheduler')) {
                        router.push('/ta-scheduler');
                    } else {
                        router.push('/dashboard');
                    }
                    return;
                }
                
                setIsAuthenticated(true);
            } catch (error) {
                router.push('/login');
                return;
            }
        };
        
        checkAuth();
        setIsLoading(false);
    }, [router]);

    // Show loading state while checking authentication
    if (isLoading) {
        return (
            <div className="flex h-screen items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500"></div>
                <span className="ml-3 text-gray-600">Loading...</span>
            </div>
        );
    }

    // Don't render the page if not authenticated
    if (!isAuthenticated) {
        return null;
    }

    return (
        <div className="flex h-screen bg-gray-50">
            {/* Analytics Sidebar */}
            <AnalyticsSidebar />

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col min-w-0">
                {/* Header */}
                <header className="bg-white border-b border-[#dfdfdf] p-4 flex justify-between items-center flex-shrink-0">
                    <h1 className="text-2xl font-bold">Applications</h1>
                    <div className="flex items-center gap-4">
                        <ProfileButton />
                    </div>
                </header>

                {/* Dashboard Body */}
                <div className="flex-1 flex overflow-hidden">
                    {/* Applications List (to be refactored) */}
                    <div className="flex-1 p-6 overflow-y-auto min-w-0">
                        <div className="max-w-4xl mx-auto">
                            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-lg font-bold text-cyan-800">Recent Applications</h3>
                                    <Link href="/student-dashboard/ta-application" passHref legacyBehavior>
                                        <button
                                            className="bg-cyan-600 hover:bg-cyan-700 text-white font-semibold px-4 py-2 rounded shadow disabled:bg-gray-300"
                                            disabled={!canApplyForNewTerm}
                                        >
                                            + New Application
                                        </button>
                                    </Link>
                                </div>
                                <ApplicationStatusTable onSelectTerm={setSelectedTerm} />
                            </div>
                        </div>
                    </div>

                    {/* Application Details Sidebar */}
                    <div className="w-96 flex-shrink-0 border-l border-gray-200 bg-white">
                        {selectedTerm ? (
                            <StudentApplicationSidebar term={selectedTerm} onClose={handleCloseSidebar} />
                        ) : (
                            <div className="h-full flex items-center justify-center text-gray-400">
                                <div className="text-center">
                                    <div className="text-lg font-medium mb-2">Select a term to view details</div>
                                    <div className="text-sm text-gray-500">Click on any application card to see more information</div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}