'use client';

import { NotificationsButton } from "./NotificationsButton";
import ProfileButton from "./ProfileButton";

interface HeaderProps {
  title?: string;
}

export default function Header({ title = "Analytics" }: HeaderProps) {
  return (
    <header className="sticky top-0 z-10 bg-white border-b border-gray-200 px-8 py-4 flex justify-between items-center">
      <h1 className="text-2xl font-bold">{title}</h1>
      <div className="flex items-center gap-4">
        <NotificationsButton data-testid="notifications-button" />
        <ProfileButton />
      </div>
    </header>
  );
} 