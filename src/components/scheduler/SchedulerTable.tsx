import React from "react";
import { ArrowDown, AlertTriangle, User, Bell, Eye } from "lucide-react";
import Link from "next/link";
import { CourseData } from "@/types/ta-scheduler";
import { useCallback, useState } from "react";
import Docs from '../csv/docs';
import { useBulkUploadNotification } from '@/components/csv/BulkUploadNotification';
import { useToast } from '@/components/ui/use-toast';
import InstructorAssignment from '@/components/admin/sections/InstructorAssignment';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface SchedulerTableProps {
  data: CourseData[];
  isLoading?: boolean;
  error?: string | null;
  onCourseClick?: (course: CourseData) => void;
  onRefresh?: () => void;
}

function getStatusBadge(status: string) {
    switch (status) {
        case "Assigned":
            return (
                <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium bg-green-100 text-green-800 border border-green-200">
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                    Assigned
                </span>
            );
        case "Partially Assigned":
            return (
                <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800 border border-orange-200">
                    <div className="w-2 h-2 bg-orange-500 rounded-full mr-2"></div>
                    Partially Assigned
                </span>
            );
        case "Over Assigned":
            return (
                <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800 border border-purple-200">
                    <div className="w-2 h-2 bg-purple-500 rounded-full mr-2"></div>
                    Over Assigned
                </span>
            );
        case "Unassigned":
            return (
                <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 border border-gray-200">
                    <div className="w-2 h-2 bg-gray-500 rounded-full mr-2"></div>
                    Unassigned
                </span>
            );
        case "Instructor not assigned":
            return (
                <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 border border-blue-200">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                    Instructor not assigned
                </span>
            );
        case "Pending TA request":
            return (
                <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 border border-yellow-200">
                    <div className="w-2 h-2 bg-yellow-500 rounded-full mr-2"></div>
                    Pending TA request
                </span>
            );
        case "Conflicts":
            return (
                <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium bg-red-100 text-red-800 border border-red-200">
                    <div className="w-2 h-2 bg-red-500 rounded-full mr-2"></div>
                    Conflicts
                </span>
            );
        default:
            return (
                <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 border border-blue-200">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                    {status}
                </span>
            );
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

export default function SchedulerTable({ data, isLoading = false, error = null, onCourseClick, onRefresh }: SchedulerTableProps) {
    const { showNotification } = useBulkUploadNotification();
    const { toast } = useToast();
    const [showInstructorDialog, setShowInstructorDialog] = useState(false);
    const [selectedCourseForInstructor, setSelectedCourseForInstructor] = useState<CourseData | null>(null);

    // Handle instructor assignment button click
    const handleAssignInstructor = (course: CourseData) => {
        setSelectedCourseForInstructor(course);
        setShowInstructorDialog(true);
    };

    // Handle notify button click
    const handleNotifyInstructor = () => {
        toast({
            title: "Feature Coming Soon",
            description: "Instructor notification functionality will be implemented in a future update.",
        });
    };

    // Handle instructor assignment completion
    const handleInstructorAssigned = () => {
        setShowInstructorDialog(false);
        setSelectedCourseForInstructor(null);
        if (onRefresh) {
            onRefresh();
        }
    };

    // CSV export handler for a single course
    const handleExportCSV = useCallback(async (courseId: string) => {
        try {
            const res = await fetch(`/api/csv/export?courseId=${courseId}`);
            if (!res.ok) throw new Error("Failed to export CSV");
            const blob = await res.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `course_${courseId}.csv`;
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
            const res = await fetch(`/api/csv/export/all`);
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

    // Bulk import handler
    const handleBulkImport = useCallback(async () => {
        try {
            // Create a file input element
            const fileInput = document.createElement('input');
            fileInput.type = 'file';
            fileInput.accept = '.csv';
            fileInput.multiple = true;
            
            fileInput.onchange = async (event) => {
                const files = (event.target as HTMLInputElement).files;
                if (!files || files.length === 0) return;

                try {
                    // Validate that all files are CSV
                    const csvFiles = Array.from(files).filter(file => file.name.toLowerCase().endsWith('.csv'));
                    if (csvFiles.length !== files.length) {
                        alert('Please select only CSV files for bulk import');
                        return;
                    }

                    if (csvFiles.length === 0) {
                        alert('Please select at least one CSV file');
                        return;
                    }

                    // Process each CSV file
                    const results = {
                        processed: 0,
                        coursesCreated: 0,
                        termsCreated: 0,
                        offeringsCreated: 0,
                        errors: [] as string[]
                    };

                    for (const file of csvFiles) {
                        try {
                            // Parse CSV content
                            const text = await file.text();
                            const lines = text.split('\n').filter(line => line.trim());
                            
                            if (lines.length < 2) {
                                results.errors.push(`Invalid CSV format in ${file.name}: must have at least a header and one data row`);
                                continue;
                            }

                            // Parse CSV header
                            const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
                            
                            // Expected headers based on the actual CSV format (separate description and code columns)
                            const expectedHeaders = [
                                'type', 'subject', 'number', 'title', 'description', 'code', 'name',
                                'start_date', 'end_date', 'section', 'seats', 'status',
                                'syllabus_url', 'day_of_week', 'start_time', 'end_time'
                            ];

                            // Validate headers
                            const missingHeaders = expectedHeaders.filter(h => !headers.includes(h));
                            if (missingHeaders.length > 0) {
                                results.errors.push(`CSV ${file.name} is missing required headers: ${missingHeaders.join(', ')}`);
                                continue;
                            }

                            // Parse data rows and convert to bulk import format
                            const bulkData = [];
                            
                            for (let i = 1; i < lines.length; i++) {
                                const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
                                if (values.length !== headers.length) continue;

                                const row = {};
                                headers.forEach((header, index) => {
                                    row[header] = values[index];
                                });

                                // Skip if not a course type
                                if (row['type'] !== 'course') continue;

                                // Create course record (only once per unique course)
                                const courseExists = bulkData.some(item => 
                                    item.type === 'course' && 
                                    item.subject === row['subject'] && 
                                    item.number === row['number']
                                );

                                if (!courseExists) {
                                    bulkData.push({
                                        type: 'course',
                                        subject: row['subject'],
                                        number: row['number'],
                                        title: row['title'],
                                        description: `${row['subject']} ${row['number']} - ${row['title']}`
                                    });
                                }

                                // Create term record (only once per unique term)
                                const termExists = bulkData.some(item => 
                                    item.type === 'term' && 
                                    item.code === row['code']
                                );

                                if (!termExists) {
                                    bulkData.push({
                                        type: 'term',
                                        code: row['code'],
                                        name: row['name'],
                                        start_date: row['start_date'],
                                        end_date: row['end_date']
                                    });
                                }

                                // Create offering record
                                bulkData.push({
                                    type: 'offering',
                                    course_id: `${row['subject']}-${row['number']}`,
                                    term_id: row['code'],
                                    section: row['section'],
                                    seats: parseInt(row['seats']) || 0,
                                    status: row['status'] || 'draft',
                                    start_date: row['start_date'],
                                    end_date: row['end_date'],
                                    syllabus_url: row['syllabus_url'] || null
                                });
                            }

                            if (bulkData.length === 0) {
                                results.errors.push(`No valid data found in ${file.name}`);
                                continue;
                            }

                            // Get authentication token
                            const token = localStorage.getItem('token');
                            if (!token) {
                                throw new Error('Authentication required. Please log in again.');
                            }

                            // Send to existing bulk import API
                            const res = await fetch('/api/admin/academic/bulk', {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/json',
                                    'Authorization': `Bearer ${token}`,
                                },
                                body: JSON.stringify(bulkData)
                            });

                            if (!res.ok) {
                                const errorData = await res.json();
                                throw new Error(errorData.message || 'Failed to import data');
                            }

                            const result = await res.json();
                            const totalCreated = (result.imported?.courses || 0) + (result.imported?.terms || 0) + (result.imported?.offerings || 0);
                            
                            if (totalCreated > 0) {
                                results.processed++;
                                results.coursesCreated += result.imported?.courses || 0;
                                results.termsCreated += result.imported?.terms || 0;
                                results.offeringsCreated += result.imported?.offerings || 0;
                            } else {
                                // Nothing was created (existing course/term combination)
                                results.errors.push(`No new data created for ${file.name} - course and term combination already exists`);
                            }
                            
                        } catch (err) {
                            results.errors.push(`Error processing ${file.name}: ${err instanceof Error ? err.message : 'Unknown error'}`);
                        }
                    }

                    // Show toast notifications
                    showNotification({
                        processed: results.processed,
                        coursesCreated: results.coursesCreated,
                        termsCreated: results.termsCreated,
                        offeringsCreated: results.offeringsCreated,
                        errors: results.errors
                    });

                    // Refresh component to show updated data
                    setTimeout(() => {
                        if (onRefresh) {
                            onRefresh();
                        }
                    }, 3000); // 3 second delay to allow users to see the toast
                    
                } catch (err) {
                    console.error('Import failed:', err);
                    showNotification({
                        processed: 0,
                        coursesCreated: 0,
                        termsCreated: 0,
                        offeringsCreated: 0,
                        errors: [`Failed to import: ${err instanceof Error ? err.message : 'Unknown error'}`]
                    });
                }
            };

            fileInput.click();
        } catch (err) {
            console.error('Bulk import failed:', err);
            showNotification({
                processed: 0,
                coursesCreated: 0,
                termsCreated: 0,
                offeringsCreated: 0,
                errors: [`Failed to start bulk import: ${err instanceof Error ? err.message : 'Unknown error'}`]
            });
        }
    }, []);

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

    return (
        <section className="bg-white rounded-lg border border-gray-200">
            <div className="p-6 flex justify-between items-center">
                <h2 className="text-xl font-semibold">Found: {data.length}</h2>
                <div className="flex gap-4">
                    <button className="flex items-center justify-center gap-2 px-4 py-2 border border-orange-600 rounded-lg bg-orange-600 text-white hover:bg-orange-700 min-w-[120px]"
                        onClick={handleExportAllCSV}
                    >
                        <ArrowDown className="w-4 h-4" />
                        Export CSV
                    </button>
                    <button 
                        className="flex items-center justify-center px-4 py-2 border border-orange-600 rounded-lg bg-orange-600 text-white hover:bg-orange-700 min-w-[120px]"
                        onClick={handleBulkImport}
                    >
                        Bulk Import
                    </button>
                </div>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead className="bg-gray-50">
                        <tr className="text-left text-xs text-gray-500 uppercase tracking-wider">
                            <th className="p-4">Course</th>
                            <th className="p-4">Term</th>
                            <th className="p-4">TAs requested / assigned</th>
                            <th className="p-4">TAs with heavy load</th>
                            <th className="p-4">Avg. sections per TA</th>
                            <th className="p-4">Course status</th>
                            <th className="p-4">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {data.map((row, index) => (
                            <tr key={index} className="text-sm text-gray-800 hover:bg-gray-50">
                                <td className="p-4 font-medium">
                                    {onCourseClick ? (
                                        <button
                                            className="text-orange-600 hover:underline bg-transparent border-none p-0 m-0 cursor-pointer"
                                            onClick={() => onCourseClick(row)}
                                            type="button"
                                        >
                                            {row.course}
                                        </button>
                                    ) : (
                                        <Link href={`/ta-assigning?courseId=${encodeURIComponent(row.id)}&termCode=${encodeURIComponent(row.term)}`} passHref legacyBehavior>
                                            <a className="text-orange-600 hover:underline">{row.course}</a>
                                        </Link>
                                    )}
                                </td>
                                <td className="p-4">{row.term}</td>
                                <td className="p-4">
                                    {!row.instructorAssigned ? (
                                        <Tooltip content="Instructor not yet assigned to course">
                                            <span className="font-medium cursor-help text-gray-500">
                                                N/A
                                            </span>
                                        </Tooltip>
                                    ) : !row.hasTARequest ? (
                                        <Tooltip content="Instructor hasn't made TA request yet">
                                            <span className="font-medium cursor-help text-gray-500">
                                                N/A
                                            </span>
                                        </Tooltip>
                                    ) : (
                                        <Tooltip content={`${row.totalHoursRequested || 0} hours requested, ${row.totalHoursAssigned || 0} hours assigned`}>
                                            <span className="font-medium cursor-help">
                                                {row.tasRequested} / {row.tasAssigned}
                                            </span>
                                        </Tooltip>
                                    )}
                                </td>
                                <td className="p-4">
                                    {!row.instructorAssigned ? (
                                        <Tooltip content="Instructor not yet assigned to course">
                                            <span className="cursor-help text-gray-500">
                                                N/A
                                            </span>
                                        </Tooltip>
                                    ) : !row.hasTARequest ? (
                                        <Tooltip content="Instructor hasn't made TA request yet">
                                            <span className="cursor-help text-gray-500">
                                                N/A
                                            </span>
                                        </Tooltip>
                                    ) : row.tasWithHeavyLoad > 0 ? (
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
                                    {!row.instructorAssigned ? (
                                        <Tooltip content="Instructor not yet assigned to course">
                                            <span className="font-medium cursor-help text-gray-500">
                                                N/A
                                            </span>
                                        </Tooltip>
                                    ) : !row.hasTARequest ? (
                                        <Tooltip content="Instructor hasn't made TA request yet">
                                            <span className="font-medium cursor-help text-gray-500">
                                                N/A
                                            </span>
                                        </Tooltip>
                                    ) : (
                                        <span className="font-medium">
                                            {row.avgSectionsPerTA.toFixed(1)}
                                        </span>
                                    )}
                                </td>
                                <td className="p-4">
                                    {getStatusBadge(row.courseStatus)}
                                </td>
                                <td className="p-4 text-right flex gap-2">
                                    {/* Action buttons based on course status */}
                                    {row.courseStatus === 'Instructor not assigned' ? (
                                        <Tooltip content="Assign an instructor to this course">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => handleAssignInstructor(row)}
                                                className="bg-blue-100 text-blue-800 border-blue-200 hover:bg-blue-200"
                                            >
                                                <User className="h-4 w-4 mr-1" />
                                                Assign
                                            </Button>
                                        </Tooltip>
                                    ) : row.courseStatus === 'Pending TA request' ? (
                                        <Tooltip content="Notify instructor to submit TA request">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={handleNotifyInstructor}
                                                className="bg-yellow-100 text-yellow-800 border-yellow-200 hover:bg-yellow-200"
                                            >
                                                <Bell className="h-4 w-4 mr-1" />
                                                Notify
                                            </Button>
                                        </Tooltip>
                                    ) : (
                                        <Tooltip content="View course details and TA assignments">
                                            <Link href={`/ta-assigning?courseId=${encodeURIComponent(row.id)}&termCode=${encodeURIComponent(row.term)}`} passHref legacyBehavior>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="bg-orange-600 text-white border-orange-600 hover:bg-orange-700"
                                                >
                                                    <Eye className="h-4 w-4 mr-1" />
                                                    View
                                                </Button>
                                            </Link>
                                        </Tooltip>
                                    )}
                                    
                                    <Docs 
                                        courseId={row.id}
                                        courseCode={row.course}
                                        currentTermCode={row.term}
                                    >
                                        Docs
                                    </Docs>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            
            {/* Instructor Assignment Dialog */}
            <Dialog open={showInstructorDialog} onOpenChange={setShowInstructorDialog}>
                <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>
                            Assign Instructor to {selectedCourseForInstructor?.course}
                        </DialogTitle>
                    </DialogHeader>
                    <div className="mt-4">
                        <InstructorAssignment 
                            preselectedCourseId={selectedCourseForInstructor?.id}
                            preselectedTermCode={selectedCourseForInstructor?.term}
                            onInstructorAssigned={handleInstructorAssigned}
                        />
                    </div>
                </DialogContent>
            </Dialog>
        </section>
    );
}