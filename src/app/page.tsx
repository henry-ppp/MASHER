import React from 'react';
import CalendarWithEvents from '@/components/CalendarWithEvents';

export default function Home() {
  return (
    <main className="container mx-auto p-4">
      <h2 className="mb-4 text-2xl font-bold">TA Schedule Calendar</h2>
      <CalendarWithEvents />
    </main>
  );
}
