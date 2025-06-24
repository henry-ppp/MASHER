// app/ta-application/confirmation/page.tsx
"use client";

import React from "react";
import { useRouter } from "next/navigation";
import ConfirmationForm from "@/components/ta-application-workflow/ConfirmationForm";

export default function ConfirmationPage() {
  const router = useRouter();

  const handleSubmit = () => {
    // Handle form submission - could save to database, show success message, etc.
    console.log("Application submitted successfully!");
    
    // Navigate to success page or dashboard
    router.push("/ta-application/success");
  };

  return (
    <main className="min-h-screen bg-white px-6 py-10 md:px-20">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Confirm Your Application</h1>
      <ConfirmationForm onSubmit={handleSubmit} />
    </main>
  );
}
