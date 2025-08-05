"use client"

import React from 'react';
import { Button } from '@/components/ui/button';
import { Download, Users, FileText, ChevronDown } from 'lucide-react';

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
  const handleTAAllocationsExport = async () => {
    try {
      const url = selectedTerm && selectedTerm !== 'all' ? `/api/csv/ta-allocations?courseId=${courseId}&termId=${selectedTerm}` : `/api/csv/ta-allocations?courseId=${courseId}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed to export TA allocations');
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
      alert('Failed to export TA allocations');
    }
  };

  const handleTermSummaryExport = async () => {
    try {
      const url = selectedTerm && selectedTerm !== 'all' ? `/api/csv/export?courseId=${courseId}&termId=${selectedTerm}` : `/api/csv/export?courseId=${courseId}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed to export term summary');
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
      alert('Failed to export term summary');
    }
  };

  const selectedTermData = terms.find(term => term.id === selectedTerm);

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
          ↓ TA Allocations
        </Button>
        <Button
          onClick={handleTermSummaryExport}
          className="flex-1 bg-green-600 hover:bg-green-700 text-white"
          title="Export term summary"
        >
          <FileText className="w-4 h-4 mr-2" />
          ↓ Term Summary
        </Button>
      </div>
    </div>
  );
};

export default ExportButtons; 