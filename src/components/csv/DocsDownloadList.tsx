"use client"

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Download, FileText, Trash2 } from 'lucide-react';

interface DocumentFile {
  id: string;
  filename: string;
  uploadedAt: string;
  size: number;
}

interface DocsDownloadListProps {
  documents: DocumentFile[];
  courseId: string;
  onDownloadSuccess?: () => void;
  onDeleteSuccess?: () => void;
}

const DocsDownloadList: React.FC<DocsDownloadListProps> = ({ 
  documents, 
  courseId, 
  onDownloadSuccess,
  onDeleteSuccess
}) => {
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
      
      onDownloadSuccess?.();
    } catch (error) {
      console.error('Download failed:', error);
      alert('Failed to download file');
    }
  };
// Delete function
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
      
      onDeleteSuccess?.();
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

  return (
    <div className="space-y-2">
      {documents.map((doc) => (
        <div 
          key={doc.id} 
          className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border"
        >
          <div className="flex items-center gap-3 flex-1">
            <FileText className="w-5 h-5 text-gray-500" />
            <div className="flex-1 min-w-0">
              <p className="font-medium text-gray-900 truncate">{doc.filename}</p>
              <div className="flex items-center gap-4 text-sm text-gray-500">
                <span>{formatFileSize(doc.size)}</span>
                <span>•</span>
                <span>{formatDate(doc.uploadedAt)}</span>
              </div>
            </div>
          </div>
{/* delete button */}
          <div className="flex gap-2 ml-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleDownload(doc.id, doc.filename)}
            >
              <Download className="w-4 h-4 mr-1" />
              Export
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
  );
};

export default DocsDownloadList;