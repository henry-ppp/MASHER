'use client';

import Logo from '../../components/logo';

export default function RandomPage() {
    return (
        <main className="flex flex-col items-center justify-center min-h-screen bg-gray-100 gap-8">
            <Logo />
            <p className="text-lg text-gray-700">This is the Random Page.</p>
        </main>
    );
}
