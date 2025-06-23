// app/ta-application/page.tsx
"use client";

import Link from "next/link";

export default function TAApplicationIntroPage() {
  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-10">
      <h1 className="text-4xl font-bold mb-4">TA Application</h1>
      <p className="text-lg text-gray-600 mb-8">
        Welcome! Start your TA application below.
      </p>
      <Link
        href="/ta-application/basic-info"
        className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
      >
        Start Application
      </Link>
    </div>
  );
}
