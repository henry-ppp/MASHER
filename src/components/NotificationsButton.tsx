"use client";
import React from "react";
import { useRouter } from "next/navigation";

export function NotificationsButton() {
  const router = useRouter();

  const goToNotifications = () => {
    router.push("/notifications");
  };

  return (
    <div className="fixed top-6 right-24 z-50">
      <button
        onClick={goToNotifications}
        aria-label="Go to notifications"
        className="relative w-12 h-12 flex items-center justify-center rounded-full bg-white shadow-md hover:bg-rose-50 transition-all"
      >
        {/* Bell Icon */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="w-6 h-6 text-[#555]"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6 6 0 10-12 0v3.159c0 .538-.214 1.055-.595 1.437L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
          />
        </svg>

        {/* Notification Dot */}
        <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-pink-500 border border-white" />
      </button>
    </div>
  );
}
