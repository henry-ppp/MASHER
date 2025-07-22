'use client';

import { NotificationsButton } from "./NotificationsButton";
import { Menu } from 'lucide-react';
import ProfileButton from "./ProfileButton";

interface HeaderProps { title?: string; subtitle?: React.ReactNode }

export default function Header({ title = 'Dashboard', subtitle }: HeaderProps) {
  const handleToggleSidebar = () => window.dispatchEvent(new Event('toggle-sidebar'));
  return (
    <header className="sticky top-0 z-10 bg-white border-b border-gray-200 px-8 py-4 flex justify-between items-center">
      <div className="flex items-center gap-4">
        <button
          onClick={handleToggleSidebar}
          className="p-2 rounded-md border bg-white shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 xl:hidden"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5 text-gray-700" />
        </button>
        <div>
          <h1 className="text-2xl font-bold">{title}</h1>
          {subtitle && <p className="text-gray-600">{subtitle}</p>}
        </div>
      </div>
      <div className="flex items-center gap-4">
        <NotificationsButton data-testid="notifications-button" />
        <ProfileButton />
      </div>
    </header>
  );
} 