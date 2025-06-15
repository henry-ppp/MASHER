'use client';

import { useState } from 'react';
import CourseFilter from './course-filter';
import DownloadUploadButtons from './download-upload';

interface Course {
  name: string;
  instructor: string;
  last_updated: Date;
}

const initialCourses: Course[] = [
  { name: "COSC101", instructor: "Dr. Smith", last_updated: new Date("2023-09-01") },
  { name: "COSC121", instructor: "Dr. Jones", last_updated: new Date("2023-09-05") },
  { name: "COSC222", instructor: "Dr. Williams", last_updated: new Date("2023-09-10") },
  { name: "COSC211", instructor: "Dr. Brown", last_updated: new Date("2023-09-15") },
  { name: "COSC221", instructor: "Dr. Davis", last_updated: new Date("2023-09-20") },
];

export default function CourseTable() {
  const [courses, setCourses] = useState<Course[]>(initialCourses);
  const [selectedCourses, setSelectedCourses] = useState<string[]>([]);

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="flex gap-6">
      <CourseFilter />
      
      <div className="flex-1 bg-white rounded-[20px] border border-[#dfdfdf] overflow-hidden">
        <table className="w-full">
          <thead className="bg-[#f8fafc]">
            <tr className="border-b border-[#dfdfdf]">
              <th className="px-6 py-4 text-left text-sm font-medium text-[#71717a]">Course</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-[#71717a]">Instructor</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-[#71717a]">Last Updated</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-[#71717a]">Actions</th>
            </tr>
          </thead>
          <tbody>
            {courses.map((course, index) => (
              <tr 
                key={course.name} 
                className={`border-b border-[#dfdfdf] last:border-b-0 hover:bg-[#f8fafc] transition-colors`}
              >
                <td className="px-6 py-4 text-sm text-[#333333]">{course.name}</td>
                <td className="px-6 py-4 text-sm text-[#333333]">{course.instructor}</td>
                <td className="px-6 py-4 text-sm text-[#333333]">{formatDate(course.last_updated)}</td>
                <td className="px-6 py-4">
                  <DownloadUploadButtons courseId={course.name} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}