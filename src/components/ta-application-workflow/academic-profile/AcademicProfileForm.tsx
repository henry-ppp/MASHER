import React, { useState, useRef } from "react";
import YearStandingSelect from "./YearStandingSelect";
import MajorSelect from "./MajorSelect";
import GPAInput from "./GPAInput";
import { Upload, FileText, X, CheckCircle } from "lucide-react";

interface AcademicProfileFormProps {
  data: {
    programLevel: string;
    yearStanding: string;
    major: string;
    gpa: string;
    percentage: string;
    documents?: {
      resume?: { id: string; fileName: string; uploadedAt: string };
      transcript?: { id: string; fileName: string; uploadedAt: string };
    };
  };
  onChange: (data: any) => void;
  userRoles?: string[];
  applicationId?: string;
}

const AcademicProfileForm: React.FC<AcademicProfileFormProps> = ({ data, onChange, userRoles = [], applicationId }) => {
  const [uploading, setUploading] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const resumeRef = useRef<HTMLInputElement>(null);
  const transcriptRef = useRef<HTMLInputElement>(null);
  
  // Determine color scheme based on user role
  const isGraduate = userRoles.includes('grad_student');
  const colorScheme = isGraduate ? {
    titleGradient: "bg-gradient-to-r from-emerald-600 to-teal-600",
    button: "bg-emerald-600 hover:bg-emerald-700",
    border: "border-emerald-200",
    text: "text-emerald-700"
  } : {
    titleGradient: "bg-gradient-to-r from-cyan-600 to-cyan-700",
    button: "bg-cyan-600 hover:bg-cyan-700",
    border: "border-cyan-200",
    text: "text-cyan-700"
  };

  const handleYearStandingChange = (yearStanding: string) => {
    onChange({ ...data, yearStanding });
  };

  const handleMajorChange = (major: string) => {
    onChange({ ...data, major });
  };

  const handleGPAChange = (gpa: string) => {
    onChange({ ...data, gpa });
  };

  const handleGPAAndPercentageChange = (gpa: string, percentage: string) => {
    onChange({ ...data, gpa, percentage });
  };

  const handleFileUpload = async (file: File, documentType: 'resume' | 'transcript') => {
    if (!file) return;

    // Validate file type
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
    if (!allowedTypes.includes(file.type)) {
      setUploadError('Please upload a PDF, JPEG, or PNG file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('File size must be less than 5MB');
      return;
    }

    setUploading(documentType);
    setUploadError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('documentType', documentType);
      formData.append('applicationId', applicationId || '');

      // Get user from localStorage
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const token = localStorage.getItem('token');

      const headers: Record<string, string> = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      if (user.id) {
        headers['user'] = JSON.stringify(user);
      }

      const response = await fetch('/api/ta-application/upload-document', {
        method: 'POST',
        headers,
        body: formData,
      });

      if (response.ok) {
        const result = await response.json();
        const updatedDocuments = {
          ...data.documents,
          [documentType]: {
            id: result.documentId,
            fileName: result.filename,
            uploadedAt: result.uploadedAt
          }
        };
        onChange({ ...data, documents: updatedDocuments });
      } else {
        const error = await response.json();
        setUploadError(error.error || 'Upload failed');
      }
    } catch (error) {
      setUploadError('Upload failed. Please try again.');
    } finally {
      setUploading(null);
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>, documentType: 'resume' | 'transcript') => {
    const file = event.target.files?.[0];
    if (file) {
      handleFileUpload(file, documentType);
    }
  };

  const removeDocument = (documentType: 'resume' | 'transcript') => {
    const updatedDocuments = { ...data.documents };
    delete updatedDocuments[documentType];
    onChange({ ...data, documents: updatedDocuments });
  };

  return (
    <form className="space-y-6">
      <div>
        <h3 className={`text-lg font-medium mb-4 bg-clip-text text-transparent ${colorScheme.titleGradient}`}>
          Academic Information & Qualifications
        </h3>
        
        <div className="space-y-4">
          {/* Program Level and Document Upload - Side by Side */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Side - Program Level */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Program Level <span className="text-gray-500 text-xs">(Auto-detected from your profile)</span>
              </label>
              <div className="bg-gray-50 border border-gray-200 rounded-md p-3">
                <div className="flex items-center space-x-2">
                  <input
                    type="radio"
                    checked={data.programLevel === 'undergrad'}
                    disabled
                    className="text-cyan-600"
                  />
                  <span className={`${data.programLevel === 'undergrad' ? 'text-cyan-700 font-medium' : 'text-gray-400'}`}>
                    Undergraduate
                  </span>
                </div>
                <div className="flex items-center space-x-2 mt-2">
                  <input
                    type="radio"
                    checked={data.programLevel === 'masters'}
                    disabled
                    className="text-emerald-600"
                  />
                  <span className={`${data.programLevel === 'masters' ? 'text-emerald-700 font-medium' : 'text-gray-400'}`}>
                    Graduate
                  </span>
                </div>
              </div>
            </div>

            {/* Right Side - Document Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Documents <span className="text-gray-500 text-xs">(Optional)</span>
              </label>
              <div className="space-y-3">
                {/* Resume Upload */}
                <div className={`border-2 border-dashed ${colorScheme.border} rounded-lg p-4 transition-colors`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <FileText className={`w-5 h-5 ${colorScheme.text}`} />
                      <div>
                        <p className="text-sm font-medium text-gray-700">Resume/CV</p>
                        <p className="text-xs text-gray-500">PDF, JPEG, or PNG (max 5MB)</p>
                      </div>
                    </div>
                    {data.documents?.resume ? (
                      <div className="flex items-center space-x-2">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span className="text-xs text-green-600">{data.documents.resume.fileName}</span>
                        <button
                          type="button"
                          onClick={() => removeDocument('resume')}
                          className="text-red-500 hover:text-red-700"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => resumeRef.current?.click()}
                        disabled={uploading === 'resume'}
                        className={`px-3 py-1 text-xs ${colorScheme.button} text-white rounded-md hover:opacity-90 disabled:opacity-50`}
                      >
                        {uploading === 'resume' ? 'Uploading...' : 'Upload'}
                      </button>
                    )}
                  </div>
                  <input
                    ref={resumeRef}
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => handleFileSelect(e, 'resume')}
                    className="hidden"
                  />
                </div>

                {/* Transcript Upload */}
                <div className={`border-2 border-dashed ${colorScheme.border} rounded-lg p-4 transition-colors`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <FileText className={`w-5 h-5 ${colorScheme.text}`} />
                      <div>
                        <p className="text-sm font-medium text-gray-700">Transcript</p>
                        <p className="text-xs text-gray-500">PDF, JPEG, or PNG (max 5MB)</p>
                      </div>
                    </div>
                    {data.documents?.transcript ? (
                      <div className="flex items-center space-x-2">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span className="text-xs text-green-600">{data.documents.transcript.fileName}</span>
                        <button
                          type="button"
                          onClick={() => removeDocument('transcript')}
                          className="text-red-500 hover:text-red-700"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => transcriptRef.current?.click()}
                        disabled={uploading === 'transcript'}
                        className={`px-3 py-1 text-xs ${colorScheme.button} text-white rounded-md hover:opacity-90 disabled:opacity-50`}
                      >
                        {uploading === 'transcript' ? 'Uploading...' : 'Upload'}
                      </button>
                    )}
                  </div>
                  <input
                    ref={transcriptRef}
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => handleFileSelect(e, 'transcript')}
                    className="hidden"
                  />
                </div>
              </div>

              {/* Upload Error Display */}
              {uploadError && (
                <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded-md">
                  <p className="text-xs text-red-600">{uploadError}</p>
                </div>
              )}
            </div>
          </div>

          <div>
            <YearStandingSelect 
              value={data.yearStanding} 
              onChange={handleYearStandingChange}
              programLevel={data.programLevel}
            />
          </div>

          <div>
            <MajorSelect 
              value={data.major} 
              onChange={handleMajorChange} 
            />
          </div>

          <div>
            <GPAInput 
              value={data.gpa} 
              onChange={(gpa, percentage) => onChange({ ...data, gpa, percentage })}
            />
          </div>
        </div>
      </div>
    </form>
  );
};

export default AcademicProfileForm; 