import React from 'react';
import ExportCSVButton from '../ExportCSVButton';

export default function CourseInfo({ courseInfo }: { courseInfo: any }) {
  return (
    <>
      <div className="flex justify-between items-start mb-2">
        <h2 className="text-3xl font-bold">{courseInfo.title}</h2>
        <div className="flex gap-2 items-center">
          <span className="px-3 py-1 rounded-full bg-yellow-100 text-yellow-800 text-xs font-semibold">Partially Assigned</span>
          <ExportCSVButton 
            offeringId={courseInfo.id}
          >
            Export to CSV
          </ExportCSVButton>
        </div>
      </div>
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