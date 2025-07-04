// app/ta-application/page.tsx
"use client";

import Link from "next/link";
import AnalyticsSidebar from "@/app/components/analytics/sidebar";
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
    <div className="flex min-h-screen bg-gray-50">
      <AnalyticsSidebar />
      <ProfileButton />
      <NotificationsButton />
      <main className="flex-1 flex flex-col items-center justify-center p-10">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl font-bold mb-4 text-gray-800">TA Application</h1>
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
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
            >
              View Application
            </Link>
          ) : continueHref ? (
            <Link
              href={continueHref}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Continue Application
            </Link>
          ) : (
            <Link
              href="/ta-application/basic-info"
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Start Application
            </Link>
          )}
        </div>
      </main>
    </div>
  );
}
