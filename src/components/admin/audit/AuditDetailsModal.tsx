import React from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogPortal,
  DialogOverlay,
} from '@/components/ui/dialog';
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Copy, X } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { cn } from "@/lib/utils";
import { getFieldLabel } from './audit-field-labels';

// Custom DialogContent without close button
const DialogContentWithoutClose = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>
>(({ className, children, ...props }, ref) => (
  <DialogPortal>
    <DialogOverlay />
    <DialogPrimitive.Content
      ref={ref}
      className={cn(
        "fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg",
        className
      )}
      {...props}
    >
      {children}
    </DialogPrimitive.Content>
  </DialogPortal>
))
DialogContentWithoutClose.displayName = DialogPrimitive.Content.displayName

interface AuditDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  details: string | object;
  title?: string;
}

export function AuditDetailsModal({ 
  isOpen, 
  onClose, 
  details, 
  title = "Audit Details" 
}: AuditDetailsModalProps) {
  const { toast } = useToast();

  // Parse details if it's a string
  const parsedDetails = typeof details === 'string' 
    ? (() => {
        try {
          return JSON.parse(details);
        } catch {
          return { raw: details };
        }
      })()
    : details;

  

  // Flatten nested objects for display
  const flattenObject = (obj: any, prefix = ''): Array<{ key: string; value: string; label: string }> => {
    const result: Array<{ key: string; value: string; label: string }> = [];
    
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        const fullKey = prefix ? `${prefix}.${key}` : key;
        const value = obj[key];
        
        if (value === null || value === undefined) {
          result.push({ key: fullKey, value: 'null', label: getFieldLabel(fullKey) });
        } else if (typeof value === 'object') {
          result.push(...flattenObject(value, fullKey));
        } else {
          result.push({ key: fullKey, value: String(value), label: getFieldLabel(fullKey) });
        }
      }
    }
    
    return result;
  };

  const flattenedDetails = flattenObject(parsedDetails);

  const copyToClipboard = async () => {
    try {
      const jsonString = JSON.stringify(parsedDetails, null, 2);
      await navigator.clipboard.writeText(jsonString);
      toast({
        title: "Copied!",
        description: "Details copied to clipboard",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to copy to clipboard",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContentWithoutClose className="max-w-2xl max-h-[80vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>{title}</span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={copyToClipboard}
                className="flex items-center gap-2"
              >
                <Copy className="w-4 h-4" />
                Copy
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={onClose}
                className="flex items-center gap-2"
              >
                <X className="w-4 h-4" />
                Close
              </Button>
            </div>
          </DialogTitle>
        </DialogHeader>
        
        <div className="overflow-y-auto max-h-[60vh]">
          <div className="bg-gray-50 rounded-lg p-4">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-2 px-3 font-medium text-gray-700">Field</th>
                  <th className="text-left py-2 px-3 font-medium text-gray-700">Value</th>
                </tr>
              </thead>
              <tbody>
                {flattenedDetails.map((item, index) => (
                  <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-2 px-3 font-medium text-sm text-gray-700">
                      {item.label}
                    </td>
                    <td className="py-2 px-3 text-sm text-gray-800 break-all">
                      {item.value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </DialogContentWithoutClose>
    </Dialog>
  );
} 