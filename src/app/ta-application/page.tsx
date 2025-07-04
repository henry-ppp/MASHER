// app/ta-application/page.tsx
"use client";

import Link from "next/link";
import Sidebar from "@/components/ui/sidebar";
import ProfileButton from "@/components/ProfileButton";
import { NotificationsButton } from "@/components/NotificationsButton";
import { useEffect, useState } from "react";
import { useTAApplicationStore } from "@/lib/ta-workflow/useTAApplicationStore";

export default function TAApplicationIntroPage() {
  const [continueHref, setContinueHref] = useState<string | null>(null);
  const { formData } = useTAApplicationStore();

  useEffect(() => {
    if (typeof window !== "undefined") {
      const lastDraft = localStorage.getItem("taApplicationLastDraftPage");
      if (lastDraft) setContinueHref(lastDraft);
    }
  }, []);

  const isSubmitted = formData.status === "submitted";

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col relative">
        <header className="relative z-10 bg-white/80 backdrop-blur-sm border-b border-gray-200 p-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent">
              TA Application
            </h1>
            <p className="text-gray-600">Apply for Teaching Assistant positions</p>
          </div>
          <div className="flex items-center space-x-4">
            <NotificationsButton />
            <ProfileButton />
          </div>
        </header>
        
        <main className="flex-1 overflow-y-auto relative z-10">
          <div className="flex flex-col items-center justify-center p-10 min-h-full">
            <div className="max-w-4xl mx-auto text-center">
              <h2 className="text-4xl font-bold mb-4 text-gray-800">Welcome to TA Application</h2>
              <p className="text-lg text-gray-600 mb-8">
                {isSubmitted
                  ? "Your application has been submitted. You can view your application below."
                  : continueHref
                    ? "Continue your application down below."
                    : "Welcome! Start your TA application below."}
              </p>
              {isSubmitted ? (
                <Link
                  href="/ta-application/view-application"
                  className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white px-6 py-3 rounded-lg hover:from-cyan-600 hover:to-blue-600 transition-all duration-200 shadow-md"
                >
                  View Application
                </Link>
              ) : continueHref ? (
                <Link
                  href={continueHref}
                  className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white px-6 py-3 rounded-lg hover:from-cyan-600 hover:to-blue-600 transition-all duration-200 shadow-md"
                >
                  Continue Application
                </Link>
              ) : (
                <Link
                  href="/ta-application/basic-info"
                  className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white px-6 py-3 rounded-lg hover:from-cyan-600 hover:to-blue-600 transition-all duration-200 shadow-md"
                >
                  Start Application
                </Link>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
