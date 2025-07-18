"use client";

import AnalyticsSidebar from '@/components/ui/sidebar';
import { NotificationsButton } from "@/components/NotificationsButton";
import ProfileButton from '@/components/ProfileButton';
import { CalendarWithEvents } from '@/components/calendar/CalendarWithEvents';

export default function StudentDashboardPage() {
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

                {/* Calendar Content */}
                <div className="flex-1 overflow-hidden">
                    <CalendarWithEvents />
                </div>
            </div>
        </div>
    );
} 