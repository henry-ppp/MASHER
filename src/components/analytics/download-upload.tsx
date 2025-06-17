'use client';

interface DownloadUploadButtonsProps {
  courseId: string;
}

export default function DownloadUploadButtons({ courseId }: DownloadUploadButtonsProps) {
  const handleDownload = async () => {
    // TODO: Implement download logic
    console.log(`Downloading data for course: ${courseId}`);
  };

  const handleUpload = async () => {
    // TODO: Implement upload logic
    console.log(`Uploading data for course: ${courseId}`);
  };

  return (
    <div className="flex items-center gap-2">
      <button 
        onClick={handleDownload}
        className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-[#1d4ed8] rounded-lg hover:bg-[#1e40af] transition-colors"
      >
        <svg 
          className="w-4 h-4 mr-2" 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            strokeWidth={2} 
            d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
          />
        </svg>
        Download
      </button>

      <button 
        onClick={handleUpload}
        className="inline-flex items-center px-4 py-2 text-sm font-medium text-[#374151] bg-white border border-[#d1d5db] rounded-lg hover:bg-gray-50 transition-colors"
      >
        <svg 
          className="w-4 h-4 mr-2" 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            strokeWidth={2} 
            d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
          />
        </svg>
        Upload
      </button>
    </div>
  );
}