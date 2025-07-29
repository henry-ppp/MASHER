"use client"

import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Upload, Loader2, CheckCircle, AlertCircle } from 'lucide-react';

interface DocsUploadButtonProps {
  courseId: string;
  onUploadSuccess?: () => void;
}

const DocsUploadButton: React.FC<DocsUploadButtonProps> = ({ 
  courseId, 
  onUploadSuccess 
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.name.toLowerCase().endsWith('.csv')) {
      setErrorMessage('Please select a CSV file');
      setUploadStatus('error');
      return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      setErrorMessage('File size must be less than 10MB');
      setUploadStatus('error');
      return;
    }

    await uploadFile(file);
  };

  const uploadFile = async (file: File) => {
    try {
      setIsUploading(true);
      setUploadStatus('idle');
      setErrorMessage('');

      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(`/api/csv/${courseId}/upload`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Upload failed');
      }

      setUploadStatus('success');
      onUploadSuccess?.();
      
      // Reset status after 3 seconds
      setTimeout(() => {
        setUploadStatus('idle');
      }, 3000);

    } catch (error) {
      console.error('Upload failed:', error);
      setErrorMessage(error instanceof Error ? error.message : 'Upload failed');
      setUploadStatus('error');
    } finally {
      setIsUploading(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const getButtonContent = () => {
    if (isUploading) {
      return (
        <>
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          Uploading...
        </>
      );
    }

    if (uploadStatus === 'success') {
      return (
        <>
          <CheckCircle className="w-4 h-4 mr-2 text-green-600" />
          Uploaded!
        </>
      );
    }

    if (uploadStatus === 'error') {
      return (
        <>
          <AlertCircle className="w-4 h-4 mr-2 text-red-600" />
          Error
        </>
      );
    }

    return (
      <>
        <Upload className="w-4 h-4 mr-2" />
        Import
      </>
    );
  };

  const getButtonVariant = () => {
    if (uploadStatus === 'success') return 'outline';
    if (uploadStatus === 'error') return 'destructive';
    return 'outline';
  };

  return (
    <div className="space-y-2">
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv"
        onChange={handleFileSelect}
        className="hidden"
        disabled={isUploading}
      />
      
      <Button
        variant={getButtonVariant()}
        onClick={handleClick}
        disabled={isUploading}
        className="w-full"
      >
        {getButtonContent()}
      </Button>

      {uploadStatus === 'error' && errorMessage && (
        <p className="text-sm text-red-600 mt-1">{errorMessage}</p>
      )}
    </div>
  );
};

export default DocsUploadButton;