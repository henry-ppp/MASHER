"use client";

import { useState } from 'react';
import AnalyticsSidebar from '@/components/ui/sidebar';
import { NotificationsButton } from "@/components/NotificationsButton";
import ProfileButton from '@/components/ProfileButton';
import ApplicationStatusTable from '@/components/student/ApplicationStatusTable';
import TAApplicationSidebar from '@/components/scheduler/TAApplicationSidebar';

export default function ApplicationsPage() {
    const [selectedTA, setSelectedTA] = useState<any>({
        name: "John Doe",
        // Add other required properties for the sidebar
    });

    const handleTASelect = (ta: any) => {
        setSelectedTA(ta);
    };

    const handleCloseSidebar = () => {
        setSelectedTA(null);
    };

    return (
        <div className="flex h-screen bg-gray-50">
            {/* Analytics Sidebar */}
            <AnalyticsSidebar />

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col min-w-0">
                {/* Custom Header */}
                <header className="bg-white border-b border-[#dfdfdf] p-4 flex justify-between items-center flex-shrink-0">
                    <h1 className="text-2xl font-bold">TA Dashboard</h1>
                    <div className="flex items-center space-x-4">
                        <NotificationsButton />
                        <ProfileButton />
                    </div>
                </header>

                {/* Dashboard Body */}
                <div className="flex-1 flex overflow-hidden">
                    {/* ApplicationStatusTable in the middle */}
                    <div className="flex-1 p-6 overflow-y-auto min-w-0">
                        <div className="max-w-4xl mx-auto">
                            <ApplicationStatusTable previewCount={10} />
                        </div>
                    </div>

                    {/* TAApplicationSidebar on the right */}
                    <div className="w-80 flex-shrink-0">
                        <TAApplicationSidebar
                            ta={selectedTA}
                            onClose={handleCloseSidebar}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}