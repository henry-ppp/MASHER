import React from 'react';
import { useToast } from '@/components/ui/use-toast';
import { CheckCircle, XCircle, AlertTriangle } from 'lucide-react';

export interface BulkUploadResult {
  processed: number;
  coursesCreated: number;
  termsCreated: number;
  offeringsCreated: number;
  errors: string[];
}

export interface BulkUploadNotificationProps {
  result: BulkUploadResult;
  onClose?: () => void;
}

export function useBulkUploadNotification() {
  const { toast } = useToast();

  const showNotification = (result: BulkUploadResult) => {
    const hasSuccess = result.processed > 0 && (result.coursesCreated > 0 || result.termsCreated > 0 || result.offeringsCreated > 0);
    const hasErrors = result.errors.length > 0;

    // Always show error notification if there are errors (regardless of success)
    if (hasErrors) {
      const errorMessage = result.errors.length === 1 
        ? result.errors[0]
        : `${result.errors.length} errors occurred during upload`;

      toast({
        title: "Upload Errors",
        description: (
          <div className="space-y-1">
            <p className="text-sm">{errorMessage}</p>
            {result.errors.length > 1 && (
              <details className="text-xs">
                <summary className="cursor-pointer hover:underline">View all errors</summary>
                <ul className="mt-1 space-y-1 list-disc list-inside">
                  {result.errors.map((error, index) => (
                    <li key={index} className="text-red-700">{error}</li>
                  ))}
                </ul>
              </details>
            )}
          </div>
        ),
        variant: "destructive",
        className: "border-red-200 bg-red-50 text-red-800",
      });
    }

    // Show success notification if there are successful uploads
    if (hasSuccess) {
      const summary = [
        `Files processed: ${result.processed}`,
        `Courses created: ${result.coursesCreated}`,
        `Terms created: ${result.termsCreated}`,
        `Offerings created: ${result.offeringsCreated}`
      ].join(', ');

      toast({
        title: "Bulk Upload Completed Successfully",
        description: summary,
        variant: "default",
        className: "border-green-200 bg-green-50 text-green-800",
      });
    }

    // Show mixed notification if both success and errors
    if (hasSuccess && hasErrors) {
      toast({
        title: "Partial Upload Success",
        description: "Some files were uploaded successfully, but there were also errors.",
        variant: "default",
        className: "border-yellow-200 bg-yellow-50 text-yellow-800",
      });
    }
  };

  return { showNotification };
}

// Component version for direct use
export function BulkUploadNotification({ result, onClose }: BulkUploadNotificationProps) {
  const { showNotification } = useBulkUploadNotification();

  React.useEffect(() => {
    showNotification(result);
    if (onClose) {
      onClose();
    }
  }, [result, onClose]);

  return null; // This component doesn't render anything visible
} 