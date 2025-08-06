import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster"
import { GlobalLogoutModalProvider } from "@/components/ui/GlobalLogoutModal";

const inter = Inter({ 
  subsets: ['latin'],
  display: 'swap',
  preload: true,
  fallback: ['system-ui', 'arial']
});

export const metadata: Metadata = {
  title: 'TA Allocation System',
  description: 'A system for managing TA allocations',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <GlobalLogoutModalProvider>
          {children}
          <Toaster />
        </GlobalLogoutModalProvider>
      </body>
    </html>
  );
}
