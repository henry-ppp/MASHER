import React from "react";
import { ArrowDown, AlertTriangle } from "lucide-react";
import Link from "next/link";
import { CourseData } from "@/types/ta-scheduler";
import { useCallback } from "react";

interface SchedulerTableProps {
  data: CourseData[];
  isLoading?: boolean;
  error?: string | null;
  onCourseClick?: (course: CourseData) => void;
}

function getStatusBadge(status: string) {
    switch (status) {
        case "Assigned":
            return <span>Assigned ✅</span>;
        case "Partially Assigned":
            return <span>Partially Assigned 🟡</span>;
        case "Unassigned":
            return <span>Unassigned ⏳</span>;
        case "Conflicts":
            return <span>Conflicts ❌</span>;
        default:
            return <span>{status}</span>;
    }
}

const Tooltip = ({ children, content }: { children: React.ReactNode; content: string }) => {
  return (
    <div className="group relative inline-block">
      {children}
      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 text-sm text-white bg-gray-900 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
        {content}
        <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
      </div>
    </div>
  );
};

export default function SchedulerTable({ data, isLoading = false, error = null, onCourseClick }: SchedulerTableProps) {
    if (isLoading) {
        return (
            <section className="bg-white rounded-lg border border-gray-200">
                <div className="p-6 flex justify-between items-center">
                    <h2 className="text-xl font-semibold">Loading...</h2>
                </div>
                <div className="p-8 text-center text-gray-500">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    Loading course data...
                </div>
            </section>
        );
    }

    if (error) {
        return (
            <section className="bg-white rounded-lg border border-gray-200">
                <div className="p-6 flex justify-between items-center">
                    <h2 className="text-xl font-semibold">Error</h2>
                </div>
                <div className="p-8 text-center text-red-500">
                    <AlertTriangle className="w-12 h-12 mx-auto mb-4" />
                    <p className="text-lg font-medium mb-2">Failed to load data</p>
                    <p className="text-sm text-gray-600">{error}</p>
                </div>
            </section>
        );
    }

    if (!data || data.length === 0) {
        return (
            <section className="bg-white rounded-lg border border-gray-200">
                <div className="p-6 flex justify-between items-center">
                    <h2 className="text-xl font-semibold">Found: 0</h2>
                </div>
                <div className="p-8 text-center text-gray-500">
                    <p className="text-lg font-medium mb-2">No courses found</p>
                    <p className="text-sm">There are no courses available for the current term.</p>
                </div>
            </section>
        );
    }

    // CSV export handler for a single course
    const handleExportCSV = useCallback(async (offeringId: string) => {
        try {
            const res = await fetch(`/api/export-csv?offeringId=${offeringId}`);
            if (!res.ok) throw new Error("Failed to export CSV");
            const blob = await res.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `course_${offeringId}.csv`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.URL.revokeObjectURL(url);
        } catch (err) {
            alert("Failed to export CSV");
        }
    }, []);

    // CSV export handler for all courses
    const handleExportAllCSV = useCallback(async () => {
        try {
            const res = await fetch(`/api/export-csv/all`);
            if (!res.ok) throw new Error("Failed to export all courses CSV");
            const blob = await res.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `all_courses.csv`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.URL.revokeObjectURL(url);
        } catch (err) {
            alert("Failed to export all courses CSV");
        }
    }, []);

    return (
        <section className="bg-white rounded-lg border border-gray-200">
            <div className="p-6 flex justify-between items-center">
                <h2 className="text-xl font-semibold">Found: {data.length}</h2>
                <div className="flex gap-4">
                    <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-700 hover:bg-gray-50"
                        onClick={handleExportAllCSV}
                    >
                        <ArrowDown className="w-4 h-4" />
                        Export CSV
                    </button>
                    <button className="px-4 py-2 border border-blue-600 rounded-lg bg-blue-600 text-white hover:bg-blue-700">
                        Send Reminders
                    </button>
                </div>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead className="bg-gray-50">
                        <tr className="text-left text-xs text-gray-500 uppercase tracking-wider">
                            <th className="p-4">Course</th>
                            <th className="p-4">Term</th>
                            <th className="p-4">Section</th>
                            <th className="p-4">TAs requested / assigned</th>
                            <th className="p-4">TAs with heavy load</th>
                            <th className="p-4">Avg. sections per TA</th>
                            <th className="p-4">Course status</th>
                            <th className="p-4"></th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {data.map((row, index) => (
                            <tr key={index} className="text-sm text-gray-800 hover:bg-gray-50">
                                <td className="p-4 font-medium">
                                    {onCourseClick ? (
                                        <button
                                            className="text-blue-600 hover:underline bg-transparent border-none p-0 m-0 cursor-pointer"
                                            onClick={() => onCourseClick(row)}
                                            type="button"
                                        >
                                            {row.course}
                                        </button>
                                    ) : (
                                        <Link href={`/ta-assigning/${encodeURIComponent(row.id)}`} passHref legacyBehavior>
                                            <a className="text-blue-600 hover:underline">{row.course}</a>
                                        </Link>
                                    )}
                                </td>
                                <td className="p-4">{row.term}</td>
                                <td className="p-4">{row.section}</td>
                                <td className="p-4">
                                    <Tooltip content={`${row.totalHoursRequested || 0} hours requested, ${row.totalHoursAssigned || 0} hours assigned`}>
                                        <span className="font-medium">
                                            {row.tasRequested} / {row.tasAssigned}
                                        </span>
                                    </Tooltip>
                                </td>
                                <td className="p-4">
                                    {row.tasWithHeavyLoad > 0 ? (
                                        <Tooltip content={`${row.tasWithHeavyLoad} out of ${row.tasAssigned} assigned TAs have heavy workloads`}>
                                            <span>
                                                {row.tasWithHeavyLoad}
                                            </span>
                                        </Tooltip>
                                    ) : (
                                        <span>{row.tasWithHeavyLoad}</span>
                                    )}
                                </td>
                                <td className="p-4">
                                    <span className="font-medium">
                                        {row.avgSectionsPerTA.toFixed(1)}
                                    </span>
                                </td>
                                <td className="p-4">
                                    {getStatusBadge(row.courseStatus)}
                                </td>
                                <td className="p-4 text-right flex gap-2">
                                    <button className="px-4 py-2 bg-white text-gray-800 border border-gray-300 rounded-lg hover:bg-gray-100 transition"
                                        onClick={() => handleExportCSV(row.offeringId)}
                                    >
                                        Export CSV
                                    </button>
                                    {onCourseClick ? (
                                        <button
                                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                                            onClick={() => onCourseClick(row)}
                                            type="button"
                                        >
                                            View
                                        </button>
                                    ) : (
                                        <Link href={`/ta-assigning/${encodeURIComponent(row.id)}`} passHref legacyBehavior>
                                            <a className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
                                                View
                                            </a>
                                        </Link>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}