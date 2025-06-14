import React from 'react';
import Calendar from '@/components/Calendar';


export default function Home() {
    return (
        <main className="container mx-auto p-4">
            <h1 className="mb-4 text-2xl font-bold">TA Schedule Calendar</h1>
            <Calendar />
        </main>
    )
}