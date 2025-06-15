import Logo from '../components/logo';

export default function HomePage() {
    return (
        <main className="min-h-screen bg-gray-100 p-6">
            <div className="absolute top-6 left-6">
                <Logo />
            </div>
            <div className="flex flex-col items-center justify-center h-full">
                <p className="text-lg text-gray-700">Welcome to the Home Page!</p>
            </div>
        </main>

    );
}
