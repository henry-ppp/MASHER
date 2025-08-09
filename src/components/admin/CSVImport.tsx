"use client"

import { useState } from "react";
import { Upload, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import * as XLSX from 'xlsx';

interface CSVImportProps {
  title: string;
  description: string;
  onImport: (data: any[]) => Promise<void>;
  onUndo: (importId: string) => Promise<void>;
  templateUrl: string;
}

export function CSVImportWrapper({
  title,
  description,
  onImport,
  onUndo,
  templateUrl,
}: CSVImportProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [isUndoing, setIsUndoing] = useState(false);
  const [importId, setImportId] = useState<string | null>(null);
  const { toast } = useToast();

  const parseFileContent = async (file: File): Promise<any[]> => {
    const fileName = file.name.toLowerCase();
    
    let csvText: string;
    
    if (fileName.endsWith('.csv')) {
      // Read CSV file directly
      csvText = await file.text();
    } else if (fileName.endsWith('.xlsx')) {
      // Convert XLSX to CSV in memory
      const arrayBuffer = await file.arrayBuffer();
      const workbook = XLSX.read(arrayBuffer, { type: 'array' });
      
      // Get the first sheet
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      
      // Convert to CSV string
      csvText = XLSX.utils.sheet_to_csv(worksheet);
    } else {
      throw new Error(`Unsupported file format: ${file.name}. Please use CSV or XLSX files.`);
    }
    
    // Parse CSV (same logic for both CSV and converted XLSX)
    const rows = csvText.split("\n").filter(row => row.trim()); // Remove empty rows
    const headers = rows[0].split(",").map(h => h.trim());
    const data = rows.slice(1).map((row) => {
      const values = row.split(",").map(v => v.trim());
      // Pad the values array with empty strings if it's shorter than headers
      while (values.length < headers.length) {
        values.push("");
      }
      // Truncate values array if it's longer than headers
      const paddedValues = values.slice(0, headers.length);
      return headers.reduce((obj: any, header, index) => {
        obj[header] = paddedValues[index] || "";
        return obj;
      }, {});
    });
    return data;
  };

  const handleFileChange = async (file: File) => {
    if (!file) return;

    setIsLoading(true);
    try {
      const data = await parseFileContent(file);
      await onImport(data);
      toast({
        title: "Success",
        description: "Data imported successfully",
      });
    } catch (error) {
      console.error("Error importing data:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to import data",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleUndo = async () => {
    if (!importId) return;

    setIsUndoing(true);
    try {
      await onUndo(importId);
      setImportId(null);
      toast({
        title: "Success",
        description: "Import reverted successfully",
      });
    } catch (error) {
      console.error("Error reverting import:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to revert import",
        variant: "destructive",
      });
    } finally {
      setIsUndoing(false);
    }
  };

  const handleDownloadTemplate = async () => {
    try {
      const response = await fetch(templateUrl);
      if (!response.ok) {
        throw new Error('Failed to fetch template');
      }
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = templateUrl.split('/').pop() || 'template.csv';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading template:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to download template",
        variant: "destructive",
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">{description}</p>
          <p className="text-xs text-muted-foreground">Supported formats: CSV and XLSX files</p>
          <div className="flex items-center gap-4">
            <input
              type="file"
              accept=".csv,.xlsx"
              onChange={(e) => e.target.files?.[0] && handleFileChange(e.target.files[0])}
              disabled={isLoading || isUndoing}
              className="block w-full text-sm text-slate-500
                file:mr-4 file:py-2 file:px-4
                file:rounded-full file:border-0
                file:text-sm file:font-semibold
                file:bg-violet-50 file:text-violet-700
                hover:file:bg-violet-100"
            />
            {importId && (
              <button
                onClick={handleUndo}
                disabled={isUndoing}
                className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-destructive text-destructive-foreground hover:bg-destructive/90 h-10 px-4 py-2"
              >
                {isUndoing ? "Reverting..." : "Revert Import"}
              </button>
            )}
            <Button
              variant="link"
              onClick={handleDownloadTemplate}
            >
              Download Template
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
} 