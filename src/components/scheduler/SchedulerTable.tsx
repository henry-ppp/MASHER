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
import * as XLSX from 'xlsx';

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

    // Helper function to preprocess Workday-specific data formats


    const parseFileContent = async (file: File): Promise<any[]> => {
        const fileName = file.name.toLowerCase();
        
        let csvText: string;
        
        if (fileName.endsWith('.csv')) {
            // Read CSV file directly
            csvText = await file.text();
        } else if (fileName.endsWith('.xlsx')) {
            // Convert XLSX to CSV in memory
            const arrayBuffer = await file.arrayBuffer();
            const workbook = XLSX.read(arrayBuffer, { type: 'array' });
            
            // Get the first sheet
            const sheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[sheetName];
            
            // Convert to CSV string
            csvText = XLSX.utils.sheet_to_csv(worksheet);
        } else {
            throw new Error(`Unsupported file format: ${file.name}. Please use CSV or XLSX files.`);
        }
        
        // Parse CSV (same logic for both CSV and converted XLSX)
        const lines = csvText.split('\n').filter(line => line.trim());
        
        if (lines.length < 2) {
            throw new Error(`Invalid file format in ${file.name}: must have at least a header and one data row`);
        }

        // Parse CSV header - handle quoted headers and trim whitespace
        const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
        
        // Parse data rows
        const csvData = [];
        
        for (let i = 1; i < lines.length; i++) {
            const values = lines[i].split(',').map(v => v.trim().replace(/^"|"$/g, ''));
            
            // Handle cases where values array is shorter than headers
            while (values.length < headers.length) {
                values.push('');
            }
            
            // Truncate if values array is longer than headers
            const paddedValues = values.slice(0, headers.length);

            const row = {};
            headers.forEach((header, index) => {
                row[header] = paddedValues[index] || '';
            });

            csvData.push(row);
        }

        return csvData;
    };

    // Bulk import handler
    const handleBulkImport = useCallback(async () => {
        try {
            // Create a file input element
            const fileInput = document.createElement('input');
            fileInput.type = 'file';
            fileInput.accept = '.csv,.xlsx';
            fileInput.multiple = true;
            
            fileInput.onchange = async (event) => {
                const files = (event.target as HTMLInputElement).files;
                if (!files || files.length === 0) return;

                try {
                    // Validate that all files are supported formats
                    const supportedFiles = Array.from(files).filter(file => {
                        const fileName = file.name.toLowerCase();
                        return fileName.endsWith('.csv') || fileName.endsWith('.xlsx');
                    });
                    
                    if (supportedFiles.length !== files.length) {
                        alert('Please select only CSV or XLSX files for bulk import');
                        return;
                    }

                    if (supportedFiles.length === 0) {
                        alert('Please select at least one CSV or XLSX file');
                        return;
                    }

                    // Process each file
                    const results = {
                        processed: 0,
                        coursesCreated: 0,
                        termsCreated: 0,
                        offeringsCreated: 0,
                        errors: [] as string[]
                    };

                    for (const file of supportedFiles) {
                        try {
                            // Parse file content using the helper function
                            const csvData = await parseFileContent(file);
                            
                            if (csvData.length === 0) {
                                results.errors.push(`No valid data found in ${file.name}`);
                                continue;
                            }

                            // Expected headers based on Workday CSV format
                            const expectedHeaders = [
                                'type', 'subject', 'number', 'title', 'description', 'code', 'name',
                                'start_date', 'end_date', 'section', 'seats', 'status',
                                'syllabus_url', 'day_of_week', 'start_time', 'end_time'
                            ];

                            // Normalize headers (remove quotes, trim whitespace, lowercase for comparison)
                            const normalizeHeader = (header: string) => header.replace(/"/g, '').trim().toLowerCase();
                            const normalizedExpectedHeaders = expectedHeaders.map(normalizeHeader);
                            
                            // Get and normalize actual headers from the first row
                            const actualHeaders = Object.keys(csvData[0] || {});
                            const normalizedActualHeaders = actualHeaders.map(normalizeHeader);
                            
                            // Create a mapping from normalized headers to actual headers
                            const headerMapping: { [key: string]: string } = {};
                            actualHeaders.forEach((actualHeader, index) => {
                                const normalized = normalizedActualHeaders[index];
                                headerMapping[normalized] = actualHeader;
                            });
                            
                            // Check for missing headers
                            const missingHeaders = normalizedExpectedHeaders.filter(expected => 
                                !normalizedActualHeaders.includes(expected)
                            );
                            
                            if (missingHeaders.length > 0) {
                                results.errors.push(`${file.name} is missing required headers: ${missingHeaders.join(', ')}`);
                                continue;
                            }
                            
                            // Normalize the data to use expected header names
                            const normalizedCsvData = csvData.map(row => {
                                const normalizedRow: any = {};
                                actualHeaders.forEach(actualHeader => {
                                    const normalizedHeader = normalizeHeader(actualHeader);
                                    if (normalizedExpectedHeaders.includes(normalizedHeader)) {
                                        // Map back to the expected header name
                                        const expectedHeader = expectedHeaders[normalizedExpectedHeaders.indexOf(normalizedHeader)];
                                        normalizedRow[expectedHeader] = row[actualHeader];
                                    }
                                });
                                return normalizedRow;
                            });

                            // Get authentication token
                            const token = localStorage.getItem('token');
                            if (!token) {
                                throw new Error('Authentication required. Please log in again.');
                            }

                            // First, parse the Workday CSV format
                            const parseRes = await fetch('/api/admin/academic/parse-workday', {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/json',
                                    'Authorization': `Bearer ${token}`,
                                },
                                body: JSON.stringify({ csvData: normalizedCsvData })
                            });

                            if (!parseRes.ok) {
                                const errorData = await parseRes.json();
                                throw new Error(errorData.message || 'Failed to parse CSV data');
                            }

                            const parseResult = await parseRes.json();
                            
                            if (parseResult.errors && parseResult.errors.length > 0) {
                                results.errors.push(...parseResult.errors.map((err: string) => `${file.name}: ${err}`));
                            }

                            // Then, send parsed data to bulk import API
                            if (parseResult.bulkData && parseResult.bulkData.length > 0) {
                                const bulkRes = await fetch('/api/admin/academic/bulk', {
                                    method: 'POST',
                                    headers: {
                                        'Content-Type': 'application/json',
                                        'Authorization': `Bearer ${token}`,
                                    },
                                    body: JSON.stringify(parseResult.bulkData)
                                });

                                if (!bulkRes.ok) {
                                    const errorData = await bulkRes.json();
                                    throw new Error(errorData.message || 'Failed to import data');
                                }

                                const bulkResult = await bulkRes.json();
                                const totalCreated = (bulkResult.imported?.courses || 0) + (bulkResult.imported?.terms || 0) + (bulkResult.imported?.offerings || 0);
                                
                                if (totalCreated > 0) {
                                    results.processed++;
                                    results.coursesCreated += bulkResult.imported?.courses || 0;
                                    results.termsCreated += bulkResult.imported?.terms || 0;
                                    results.offeringsCreated += bulkResult.imported?.offerings || 0;
                                } else {
                                    // Nothing was created (existing course/term combination)
                                    results.errors.push(`No new data created for ${file.name} - course and term combination already exists`);
                                }
                            } else {
                                results.errors.push(`No valid data to import from ${file.name}`);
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