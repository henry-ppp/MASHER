"use client";
import { useParams } from 'next/navigation';

export default function TAAssigningPage() {
  const params = useParams();
  const { courseId } = params;

  // You can fetch course-specific data here using courseId

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">TA Assigning for Course: {courseId}</h1>
      {/* Add course-specific TA assigning UI here */}
      <p>Course-specific TA assigning page coming soon.</p>
    </div>
  );
}
