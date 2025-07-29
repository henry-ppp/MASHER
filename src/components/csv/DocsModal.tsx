"use client"

import React, { useState, useEffect } from 'react';
import { DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { X, Download, Upload, FileText, AlertCircle } from 'lucide-react';
import DocsDownloadList from './DocsDownloadList';
import DocsUploadButton from './DocsUploadButton';
import ExportCSVButton from './ExportCSVButton';

interface DocsModalProps {
  courseId: string;
  courseCode?: string;
  onClose: () => void;
}

interface DocumentFile {
  id: string;
  filename: string;
  uploadedAt: string;
  size: number;
}

const DocsModal: React.FC<DocsModalProps> = ({ courseId, courseCode, onClose }) => {
  const [documents, setDocuments] = useState<DocumentFile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch existing documents
  const fetchDocuments = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await fetch(`/api/csv/${courseId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch documents');
      }
      const data = await response.json();
      setDocuments(data.documents || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch documents');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, [courseId]);

  const handleUploadSuccess = () => {
    fetchDocuments(); // Refresh the list after upload
  };

  const handleDownloadSuccess = () => {
    // Could add toast notification here if needed
  };

  const displayCourseCode = courseCode || `Course ${courseId}`;

  return (
    <>
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">
          <FileText className="w-5 h-5" />
          {displayCourseCode} Docs
        </DialogTitle>
      </DialogHeader>

      <div className="space-y-6">
        {/* Existing Documents Section */}
        <div>
          <h3 className="text-lg font-medium mb-3">Existing Documents</h3>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
              <span className="ml-2 text-gray-600">Loading documents...</span>
            </div>
          ) : error ? (
            <div className="flex items-center gap-2 p-4 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle className="w-5 h-5 text-red-500" />
              <span className="text-red-700">{error}</span>
            </div>
          ) : documents.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <FileText className="w-12 h-12 mx-auto mb-2 text-gray-300" />
              <p>No documents uploaded yet</p>
            </div>
          ) : (
            <DocsDownloadList 
              documents={documents}
              courseId={courseId}
              onDownloadSuccess={handleDownloadSuccess}
              onDeleteSuccess={handleUploadSuccess}
            />
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-4 border-t">
          <div className="flex-1">
            <DocsUploadButton 
              courseId={courseId}
              onUploadSuccess={handleUploadSuccess}
            />
          </div>
          <div className="flex-1 space-y-2">
            <ExportCSVButton 
              courseId={courseId}
              filename={`${displayCourseCode}_current_term.csv`}
              className="w-full"
            >
              <Download className="w-4 h-4 mr-2" />
              Export Current Term
            </ExportCSVButton>
          </div>
        </div>
      </div>
    </>
  );
};

export default DocsModal;