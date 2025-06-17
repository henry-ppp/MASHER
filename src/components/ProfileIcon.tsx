'use client';

import Link from 'next/link';
import { User } from 'lucide-react';

export default function ProfileIcon() {
  return (
    <Link 
      href="/profile" 
      className="flex items-center justify-center w-12 h-12 rounded-full bg-white/20 hover:bg-white/30 transition-colors shadow-lg"
    >
      <User className="w-7 h-7 text-white" />
    </Link>
  );
} 