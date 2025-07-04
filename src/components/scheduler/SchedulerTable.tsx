import React from "react";
import { ArrowDown, Check } from "lucide-react";

const tableData = [
    {
        course: "COSC101",
        instructor: "Dr. Smith",
        tas: "7",
        heavyLoad: "Yes",
        weeklyHours: 8,
        assignmentsPerTA: 6.5,
        courseStatus: "Assigned",
    },
    {
        course: "COSC221",
        instructor: "Dr. Zhou",
        tas: "5",
        heavyLoad: "No",
        weeklyHours: 6,
        assignmentsPerTA: 5.0,
        courseStatus: "Conflicts",
    },
    {
        course: "COSC304",
        instructor: "Dr. Brown",
        tas: "4",
        heavyLoad: "No",
        weeklyHours: 7,
        assignmentsPerTA: 4.5,
        courseStatus: "Pending",
    },
    {
        course: "COSC102",
        instructor: "Dr. Stonz",
        tas: "6",
        heavyLoad: "Yes",
        weeklyHours: 9,
        assignmentsPerTA: 7.2,
        courseStatus: "Assigned",
    },
    {
        course: "COSC303",
        instructor: "Dr. Schmitt",
        tas: "3",
        heavyLoad: "No",
        weeklyHours: 5,
        assignmentsPerTA: 3.8,
        courseStatus: "Conflicts",
    },
    {
        course: "COSC449",
        instructor: "Dr. Gray",
        tas: "2",
        heavyLoad: "Yes",
        weeklyHours: 10,
        assignmentsPerTA: 8.0,
        courseStatus: "Pending",
    },
];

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
            return <span className="text-green-600 font-medium">Assigned ✅</span>;
        case "Conflicts":
            return <span className="text-red-600 font-medium">Conflicts ❌</span>;
        case "Pending":
            return <span className="text-yellow-600 font-medium">Pending 🟡</span>;
        default:
            return status;
    }
}

export default function SchedulerTable() {
    return (
        <section className="bg-white rounded-lg border border-gray-200">
            <div className="p-6 flex justify-between items-center">
                <h2 className="text-xl font-semibold">Found: 6</h2>
                <div className="flex gap-4">
                    <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-700 hover:bg-gray-50">
                        <ArrowDown className="w-4 h-4" />
                        Export CSV
                    </button>
                    <button className="px-4 py-2 border border-blue-600 rounded-lg bg-blue-600 text-white hover:bg-blue-700">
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
                    {tableData.map((row, index) => (
                        <tr key={index} className="text-sm text-gray-800">
                            <td className="p-4 font-medium">{row.course}</td>
                            <td className="p-4">{row.instructor}</td>
                            <td className="p-4">{row.tas}</td>
                            <td className="p-4">{row.heavyLoad}</td>
                            <td className="p-4">{row.weeklyHours}</td>
                            <td className="p-4">{row.assignmentsPerTA}</td>
                            <td className="p-4">{getStatusBadge(row.courseStatus)}</td>
                            <td className="p-4 text-right flex gap-2">
                                <button className="px-4 py-2 bg-white text-gray-800 border border-gray-300 rounded-lg hover:bg-gray-100 transition">
                                    Export CSV
                                </button>
                                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
                                    View
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </section>
    );
} 