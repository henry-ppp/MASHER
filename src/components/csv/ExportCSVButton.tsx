import React from 'react';
import { Button } from '@/components/ui/button';

interface ExportCSVButtonProps {
  courseId: string;
  filename?: string;
  children?: React.ReactNode;
  className?: string;
}

const ExportCSVButton: React.FC<ExportCSVButtonProps> = ({ courseId, filename, children, className }) => {
  const handleExportCSV = async () => {
    if (!courseId) return;
    try {
      const res = await fetch(`/api/csv/export?courseId=${courseId}`);
      if (!res.ok) throw new Error('Failed to export CSV');
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename || `course_${courseId}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert('Failed to export CSV');
    }
  };

  return (
    <Button
      variant="outline"
      onClick={handleExportCSV}
      className={className || "w-full"}
    >
      {children || 'Export CSV'}
    </Button>
  );
};

export default ExportCSVButton; 