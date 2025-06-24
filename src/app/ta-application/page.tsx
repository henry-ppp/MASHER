// app/ta-application/page.tsx
"use client";

import Link from "next/link";
import AnalyticsSidebar from "@/app/components/analytics/sidebar";
import ProfileButton from "@/components/ProfileButton";
import { NotificationsButton } from "@/components/NotificationsButton";

export default function TAApplicationIntroPage() {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <AnalyticsSidebar />
      <ProfileButton />
      <NotificationsButton />
      <main className="flex-1 flex flex-col items-center justify-center p-10">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl font-bold mb-4 text-gray-800">TA Application</h1>
          <p className="text-lg text-gray-600 mb-8">
            Welcome! Start your TA application below.
          </p>
          <Link
            href="/ta-application/basic-info"
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Start Application
          </Link>
        </div>
      </main>
    </div>
  );
}
