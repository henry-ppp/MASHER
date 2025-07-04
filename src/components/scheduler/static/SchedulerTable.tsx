import React from "react";
import { ArrowDown, Check } from "lucide-react";
import Link from "next/link";

interface CourseData {
  course: string;
  instructor: string;
  tas: string;
  heavyLoad: string;
  weeklyHours: number;
  assignmentsPerTA: number;
  courseStatus: string;
  offeringId: string;
  term: string;
  conflict: string;
}

interface SchedulerTableProps {
  data: CourseData[];
}

const ConflictIcon = ({ type }: { type: string }) => {
    switch (type) {
        case 'CHECK': return <Check className="text-green-500 w-5 h-5" />;
        case 'V-CHECK': return <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
        case 'V-CHECK-FILLED': return <svg className="w-5 h-5 text-green-500 fill-current" viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/></svg>
        default: return <span className="text-gray-500">NO</span>;
    }
};

function getStatusBadge(status: string) {
    switch (status) {
        case "Assigned":
            return <span className="text-black-600 font-medium">Assigned ✅</span>;
        case "Partially Assigned":
            return <span className="text-black-600 font-medium">Partially Assigned 🔄</span>;
        case "Conflicts":
            return <span className="text-black-600 font-medium">Conflicts ❌</span>;
        case "Unassigned":
            return <span className="text-black-600 font-medium">Unassigned ⏳</span>;
        default:
            return <span className="text-black-600 font-medium">{status}</span>;
    }
}

export default function SchedulerTable({ data }: SchedulerTableProps) {
    return (
        <section className="bg-white rounded-lg border border-gray-200">
            <div className="p-6 flex justify-between items-center">
                <h2 className="text-xl font-semibold">Found: {data.length}</h2>
                <div className="flex gap-4">
                    <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-700 hover:bg-gray-50">
                        <ArrowDown className="w-4 h-4" />
                        Export CSV
                    </button>
                    <button className="px-4 py-2 border border-orange-500 rounded-lg bg-orange-500 text-white hover:bg-orange-600">
                        Send Reminders
                    </button>
                </div>
            </div>
            <table className="w-full">
                <thead className="bg-gray-50">
                    <tr className="text-left text-xs text-gray-500 uppercase tracking-wider">
                        <th className="p-4">Course</th>
                        <th className="p-4">Instructor</th>
                        <th className="p-4">#TAs</th>
                        <th className="p-4">Heavy Load</th>
                        <th className="p-4">Weekly Hours Assigned</th>
                        <th className="p-4">Assignments per TA</th>
                        <th className="p-4">Course Status</th>
                        <th className="p-4"></th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                    {data.map((row, index) => (
                        <tr key={index} className="text-sm text-gray-800">
                            <td className="p-4 font-medium">
                                <Link href={`/ta-assigning/${encodeURIComponent(row.course)}`} passHref legacyBehavior>
                                  <a className="text-orange-600 hover:underline">{row.course}</a>
                                </Link>
                            </td>
                            <td className="p-4">{row.instructor}</td>
                            <td className="p-4">{row.tas}</td>
                            <td className="p-4">{row.heavyLoad}</td>
                            <td className="p-4">{row.weeklyHours}</td>
                            <td className="p-4">{row.assignmentsPerTA.toFixed(1)}</td>
                            <td className="p-4">{getStatusBadge(row.courseStatus)}</td>
                            <td className="p-4 text-right flex gap-2">
                                <button className="px-4 py-2 bg-white text-gray-800 border border-gray-300 rounded-lg hover:bg-gray-100 transition">
                                    Export CSV
                                </button>
                                <Link href={`/ta-assigning/${encodeURIComponent(row.course)}`} passHref legacyBehavior>
                                  <a className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition">
                                    View
                                  </a>
                                </Link>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </section>
    );
}