"use client"

import React, { useState, useEffect } from 'react';
import { DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { X, Download, Upload, FileText, AlertCircle, Trash2 } from 'lucide-react';
import DocsUploadButton from './DocsUploadButton';
import ExportButtons from './ExportButtons';

interface DocsModalProps {
  courseId: string;
  courseCode?: string;
  termName?: string;
  currentTermCode?: string;
  onClose: () => void;
}

interface DocumentFile {
  id: string;
  filename: string;
  uploadedAt: string;
  size: number;
  termId?: string;
}

interface Term {
  id: string;
  code: string;
  name: string;
}

const DocsModal: React.FC<DocsModalProps> = ({ courseId, courseCode, termName, currentTermCode, onClose }) => {
  const [documents, setDocuments] = useState<DocumentFile[]>([]);
  const [terms, setTerms] = useState<Term[]>([]);
  const [selectedTerm, setSelectedTerm] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch terms for the dropdown - only terms that have offerings for this course
  const fetchTerms = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        console.error('No token found');
        return;
      }

      const response = await fetch(`/api/csv/${courseId}/terms`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      if (!response.ok) {
        throw new Error('Failed to fetch terms');
      }
      const data = await response.json();
      setTerms(data.terms || []);
      
      // Set the current term as selected by default, or first term if no current term
      if (!selectedTerm) {
        if (currentTermCode) {
          // Find the term that matches the currentTermCode
          const matchingTerm = data.terms?.find(term => term.code === currentTermCode);
          if (matchingTerm) {
            setSelectedTerm(matchingTerm.id);
          } else if (data.currentTerm) {
            setSelectedTerm(data.currentTerm.id);
          } else if (data.terms && data.terms.length > 0) {
            setSelectedTerm(data.terms[0].id);
          } else {
            setSelectedTerm('all');
          }
        } else if (data.currentTerm) {
          setSelectedTerm(data.currentTerm.id);
        } else if (data.terms && data.terms.length > 0) {
          setSelectedTerm(data.terms[0].id);
        } else {
          setSelectedTerm('all');
        }
      }
    } catch (err) {
      console.error('Error fetching terms:', err);
    }
  };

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
    fetchTerms();
    fetchDocuments();
  }, [courseId]);

  const handleUploadSuccess = () => {
    fetchDocuments(); // Refresh the list after upload
  };

  const handleDownload = async (documentId: string, filename: string) => {
    try {
      const response = await fetch(`/api/csv/${courseId}/${documentId}`);
      if (!response.ok) {
        throw new Error('Failed to download file');
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Download failed:', error);
      alert('Failed to download file');
    }
  };

  const handleDelete = async (documentId: string, filename: string) => {
    const confirmed = window.confirm(`Are you sure you want to delete "${filename}"?`);
    if (!confirmed) return;

    try {
      const response = await fetch(`/api/csv/${courseId}/${documentId}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        throw new Error('Failed to delete file');
      }
      
      fetchDocuments(); // Refresh the list after deletion
    } catch (error) {
      console.error('Delete failed:', error);
      alert('Failed to delete file');
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const truncateFilename = (filename: string, maxLength: number = 40): string => {
    if (filename.length <= maxLength) return filename;
    
    const extension = filename.split('.').pop();
    const nameWithoutExt = filename.substring(0, filename.lastIndexOf('.'));
    const maxNameLength = maxLength - (extension ? extension.length + 1 : 0) - 3; // -3 for "..."
    
    if (maxNameLength <= 0) return `...${extension ? '.' + extension : ''}`;
    
    return `${nameWithoutExt.substring(0, maxNameLength)}...${extension ? '.' + extension : ''}`;
  };

  const displayCourseCode = courseCode || `Course ${courseId}`;
  const selectedTermData = terms.find(term => term.id === selectedTerm);

  return (
    <>
      <DialogHeader>
        <div className="flex items-center justify-between w-full">
          <DialogTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            {displayCourseCode} Docs
          </DialogTitle>
          <DocsUploadButton 
            courseId={courseId}
            onUploadSuccess={handleUploadSuccess}
          />
        </div>
      </DialogHeader>

      <div className="space-y-6">

        {/* Document List Section */}
        <div>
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
            <div className="space-y-3">
              {documents.map((doc) => (
                                                  <div 
                   key={doc.id} 
                   className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-shadow overflow-hidden"
                 >
                   <div className="flex items-center gap-3 flex-1 min-w-0 overflow-hidden">
                     <FileText className="w-5 h-5 text-gray-500 flex-shrink-0" />
                     <div className="flex-1 min-w-0 overflow-hidden">
                       <p className="font-medium text-gray-900" title={doc.filename}>{truncateFilename(doc.filename)}</p>
                       <div className="flex items-center gap-4 text-sm text-gray-500">
                         <span>{formatFileSize(doc.size)}</span>
                         <span>•</span>
                         <span>{formatDate(doc.uploadedAt)}</span>
                       </div>
                     </div>
                   </div>
                   <div className="flex gap-2 ml-3 flex-shrink-0">
                     <Button
                       variant="outline"
                       size="sm"
                       onClick={() => handleDownload(doc.id, doc.filename)}
                     >
                       <Download className="w-4 h-4" />
                     </Button>
                     <Button
                       variant="destructive"
                       size="sm"
                       onClick={() => handleDelete(doc.id, doc.filename)}
                     >
                       <Trash2 className="w-4 h-4" />
                     </Button>
                   </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Bottom Section: Export Buttons */}
        <div className="pt-4 border-t">
          <ExportButtons 
            courseId={courseId}
            courseCode={courseCode}
            terms={terms}
            selectedTerm={selectedTerm}
            onTermChange={setSelectedTerm}
          />
        </div>
      </div>
    </>
  );
};

export default DocsModal;