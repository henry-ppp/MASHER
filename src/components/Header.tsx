'use client';

import { NotificationsButton } from "./NotificationsButton";
import ProfileButton from "./ProfileButton";

export default function Header() {
  return (
    <header className="sticky top-0 z-10 px-8 py-4 flex justify-between items-center">
      <div className="bg-white/95 backdrop-blur-xl border border-slate-200/50 rounded-3xl px-6 py-4 flex justify-between items-center w-full shadow-2xl"
           style={{
             boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(255, 255, 255, 0.1)'
           }}>
        <h1 className="text-2xl font-bold text-slate-800">TA Scheduler Dashboard</h1>
        <div className="flex items-center gap-4">
          <ProfileButton />
        </div>
      </div>
    </header>
  );
} 