"use client"

import React from 'react';
import { Button } from '@/components/ui/button';
import { Download, Users, FileText, ChevronDown } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

interface Term {
  id: string;
  code: string;
  name: string;
}

interface ExportButtonsProps {
  courseId: string;
  courseCode?: string;
  terms: Term[];
  selectedTerm: string;
  onTermChange: (termId: string) => void;
  onTAAllocationsExport?: () => void;
  onTermSummaryExport?: () => void;
  className?: string;
}

const ExportButtons: React.FC<ExportButtonsProps> = ({
  courseId,
  courseCode,
  terms,
  selectedTerm,
  onTermChange,
  onTAAllocationsExport,
  onTermSummaryExport,
  className = ""
}) => {
  const { toast } = useToast();

  const handleTAAllocationsExport = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        toast({
          title: "Authentication Error",
          description: "Please log in again to export data.",
          variant: "destructive",
        });
        return;
      }

      const url = selectedTerm && selectedTerm !== 'all' ? `/api/csv/ta-allocations?courseId=${courseId}&termId=${selectedTerm}` : `/api/csv/ta-allocations?courseId=${courseId}`;
      console.log('TA Allocations Export URL:', url);
      console.log('Selected Term:', selectedTerm);
      console.log('Course ID:', courseId);
      
      const res = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (!res.ok) {
        if (res.status === 404) {
          const errorData = await res.json().catch(() => ({}));
          const errorMessage = errorData.error || "No TA allocations found for this course and term.";
          
          if (errorMessage.includes('instructor not assigned')) {
            toast({
              title: "No TA Allocations",
              description: "Instructor not assigned to this course yet.",
              variant: "destructive",
            });
          } else if (errorMessage.includes('pending TA request')) {
            toast({
              title: "No TA Allocations",
              description: "Pending TA request - no allocations available yet.",
              variant: "destructive",
            });
          } else {
            toast({
              title: "No TA Allocations",
              description: errorMessage,
              variant: "destructive",
            });
          }
          return;
        }
        throw new Error('Failed to export TA allocations');
      }
      
      const blob = await res.blob();
      const url2 = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url2;
      a.download = `${courseCode || 'course'}_ta_allocations.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url2);
      onTAAllocationsExport?.();
    } catch (err) {
      toast({
        title: "Export Failed",
        description: "Failed to export TA allocations. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleTermSummaryExport = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        toast({
          title: "Authentication Error",
          description: "Please log in again to export data.",
          variant: "destructive",
        });
        return;
      }

      const url = selectedTerm && selectedTerm !== 'all' ? `/api/csv/export?courseId=${courseId}&termId=${selectedTerm}` : `/api/csv/export?courseId=${courseId}`;
      console.log('Term Summary Export URL:', url);
      console.log('Selected Term:', selectedTerm);
      console.log('Course ID:', courseId);
      
      const res = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (!res.ok) {
        if (res.status === 404) {
          const errorData = await res.json().catch(() => ({}));
          const errorMessage = errorData.error || "No term summary data available for this course and term.";
          
          if (errorMessage.includes('instructor not assigned')) {
            toast({
              title: "No Term Summary",
              description: "Instructor not assigned to this course yet.",
              variant: "destructive",
            });
          } else if (errorMessage.includes('pending TA request')) {
            toast({
              title: "No Term Summary",
              description: "Pending TA request - no summary data available yet.",
              variant: "destructive",
            });
          } else {
            toast({
              title: "No Term Summary",
              description: errorMessage,
              variant: "destructive",
            });
          }
          return;
        }
        throw new Error('Failed to export term summary');
      }
      
      const blob = await res.blob();
      const url2 = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url2;
      a.download = `${courseCode || 'course'}_current_term.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url2);
      onTermSummaryExport?.();
    } catch (err) {
      toast({
        title: "Export Failed",
        description: "Failed to export term summary. Please try again.",
        variant: "destructive",
      });
    }
  };

  const selectedTermData = terms.find(term => term.id === selectedTerm);

  // Create button text with term code if a specific term is selected
  const taAllocationsButtonText = selectedTermData && selectedTerm !== 'all' 
    ? `${selectedTermData.code} TA Allocations` 
    : 'TA Allocations';
  
  const termSummaryButtonText = selectedTermData && selectedTerm !== 'all' 
    ? `${selectedTermData.code} Term Summary` 
    : 'Term Summary';

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Term Filter */}
      <div className="flex items-center gap-2">
        <label htmlFor="export-term-select" className="text-sm font-medium text-gray-700">
          Export for Term:
        </label>
        <div className="relative">
          <select
            id="export-term-select"
            value={selectedTerm}
            onChange={(e) => onTermChange(e.target.value)}
            className="appearance-none bg-white border border-gray-300 rounded-md px-3 py-2 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
          >
            <option value="all">All Terms</option>
            {terms.map((term) => (
              <option key={term.id} value={term.id}>
                {term.code}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
        </div>
      </div>

      {/* Export Buttons */}
      <div className="flex gap-3">
        <Button
          onClick={handleTAAllocationsExport}
          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
          title={selectedTermData?.name ? `Export ${selectedTermData.name} TA allocations` : "Export TA allocations"}
        >
          <Download className="w-4 h-4 mr-2" />
          {taAllocationsButtonText}
        </Button>
        <Button
          onClick={handleTermSummaryExport}
          className="flex-1 bg-green-600 hover:bg-green-700 text-white"
          title={selectedTermData?.name ? `Export ${selectedTermData.name} term summary` : "Export term summary"}
        >
          <FileText className="w-4 h-4 mr-2" />
          {termSummaryButtonText}
        </Button>
      </div>
    </div>
  );
};

export default ExportButtons; 