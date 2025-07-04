"use client";
import { useRouter } from "next/navigation";
import React from "react";

export default function ProfileButton() {
  const router = useRouter();

  const goToProfile = () => {
    router.push("/profile");
  };

  return (
    <div className="fixed top-6 right-6 z-50">
      <button
        onClick={goToProfile}
        aria-label="Go to profile"
        className="relative w-12 h-12 flex items-center justify-center rounded-full bg-purple-100 hover:bg-purple-200 transition-all"
      >
        {/* User icon */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="w-6 h-6 text-purple-800"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M5.121 17.804A8.966 8.966 0 0112 15c2.21 0 4.21.806 5.879 2.134M15 11a3 3 0 11-6 0 3 3 0 016 0zm6 1a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      </button>
    </div>
  );
}
