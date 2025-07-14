import React from 'react';

interface ExportCSVButtonProps {
  offeringId: string;
  filename?: string;
  children?: React.ReactNode;
  className?: string;
}

const ExportCSVButton: React.FC<ExportCSVButtonProps> = ({ offeringId, filename, children, className }) => {
  const handleExportCSV = async () => {
    if (!offeringId) return;
    try {
      const res = await fetch(`/api/export-csv?offeringId=${offeringId}`);
      if (!res.ok) throw new Error('Failed to export CSV');
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename || `course_${offeringId}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert('Failed to export CSV');
    }
  };

  const defaultStyles = "px-4 py-2 bg-white text-gray-800 border border-gray-300 rounded-lg hover:bg-gray-100 transition";
  const buttonStyles = className || defaultStyles;

  return (
    <button type="button" className={buttonStyles} onClick={handleExportCSV}>
      {children || 'Export CSV'}
    </button>
  );
};

export default ExportCSVButton; 