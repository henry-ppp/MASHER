import React from 'react';

export default function CourseInfo({ courseInfo }: { courseInfo: any }) {
  return (
    <>
      <h2 className="text-3xl font-bold mb-2">{courseInfo.title}</h2>
      <div className="mb-4 text-gray-700 space-y-1">
        <div>Instructor: {courseInfo.instructor}</div>
        <div>Lecture: {courseInfo.lectures}</div>
        <div>Lab: {courseInfo.lab}</div>
        <div>Term: {courseInfo.term}</div>
      </div>
      <div className="flex flex-wrap gap-6 mb-6 text-gray-700">
        <div>TAs requested: <b>{courseInfo.taRequested}</b></div>
        <div>TAs Assigned: <b>{courseInfo.taAssigned}</b></div>
        <div>Weekly hours requested: <b>{courseInfo.hoursRequested}</b></div>
        <div>Weekly hours assigned: <b>{courseInfo.hoursAssigned}</b></div>
        <div>Assignments Per TA: <b>{courseInfo.assignmentsPerTA}</b></div>
      </div>
    </>
  );
} 