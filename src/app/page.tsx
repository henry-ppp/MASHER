import React from "react";
import "./globals.css";
import SeedNavigation from "@/components/SeedNavigation";

export default function Home() {
  // 🟣 TypeScript Test – Uncomment to test type error
  // const number: number = "oops"; // ❌ Type error should be caught

  // 🟡 ESLint Test – Uncomment to test ESLint unused var
  const unused = 42;

  return (
    <>
      <main className="flex min-h-screen flex-col items-center justify-center p-24">
        <h1 className="text-4xl font-bold">Hello from dockerized Next.js!</h1>

        {/* 🟢 Tailwind CSS Test */}
        <div className="bg-purple-600 text-white text-center p-4 rounded-lg shadow-lg mt-6">
          Tailwind is working!
        </div>

        {/* 🟤 PostCSS / Autoprefixer Test (inspect in browser) */}
        <div className="button mt-4">
          Flex test (inspect CSS and edit width)
        </div>
      </main>
      <button className="px-4 py-2 bg-blue-600 hover:bg-blue-800 text-white rounded-xl">
        Hover Me, i Should turn blue
      </button>

      {/* 🔵 Visual Hot Reload Test */}
      <div className="text-4xl text-red-500 font-bold mt-10">
        🚀 Live Reload Check! Edit me and enter "docker-compose restart web" in
        the terminal. See if i change
      </div>

      {/* Seed Navigation for Development */}
      <SeedNavigation />
    </>
  );
}
