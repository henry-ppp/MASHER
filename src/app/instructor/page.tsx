'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/ui/updateSidebar';
import UpdateHeader from '@/components/ui/updateHeader';
import TARequestForm from '@/components/instructor/TARequestForm';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function InstructorDashboard() {
  const [user, setUser] = useState<any>(null);
  const router = useRouter();

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem("user") || "{}");
    if (!userData?.roles?.includes("instructor") && !userData?.roles?.includes("admin") && !userData?.roles?.includes("super_admin")) {
      router.push("/login");
      return;
    }
    setUser(userData);
  }, [router]);

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <UpdateHeader 
          heading="TA Request Management"
          subheading="Manage Teaching Assistant requests for your courses"
        />
        
                <main className="flex-1 overflow-y-auto">
          <div className="p-6">
            {/* Navigation to History */}
            <div className="mb-6">
              <Card>
                <CardContent className="p-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="text-lg font-semibold">View Your TA Request History</h3>
                      <p className="text-gray-600">Check your overview and existing requests</p>
                    </div>
                    <Button 
                      onClick={() => router.push('/instructor/history')}
                      variant="outline"
                    >
                      View History
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* TA Request Form */}
            <TARequestForm onRequestsChange={() => {}} />
          </div>
        </main>
      </div>
    </div>
  );
}
