"use client";

import { useCallback } from 'react';
import { useToast } from '@/components/ui/use-toast';
import { useBulkUploadNotification } from './BulkUploadNotification';
import * as XLSX from 'xlsx';

export interface BulkImportResult {
  processed: number;
  coursesCreated: number;
  termsCreated: number;
  offeringsCreated: number;
  errors: string[];
}

export interface BulkImportOptions {
  acceptedFileTypes?: string; // e.g., '.csv,.xlsx'
  multiple?: boolean;
  onSuccess?: (result: BulkImportResult) => void;
  onError?: (error: string) => void;
  showToasts?: boolean;
}

export interface BulkImportComponentProps {
  options?: BulkImportOptions;
  className?: string;
  children?: React.ReactNode;
}

/**
 * Reusable bulk import hook for Workday CSV files
 */
export function useBulkImport(options: BulkImportOptions = {}) {
  const { showNotification } = useBulkUploadNotification();
  const { toast } = useToast();

  const {
    acceptedFileTypes = '.csv,.xlsx',
    multiple = true,
    onSuccess,
    onError,
    showToasts = true
  } = options;

  // Helper function to parse file content (CSV or XLSX) - handles both horizontal and vertical formats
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
    
    // Parse CSV lines
    const lines = csvText.split('\n').filter(line => line.trim());
    
    if (lines.length < 2) {
      throw new Error(`Invalid file format in ${file.name}: must have at least 2 rows of data`);
    }

    // Parse first few lines to detect format
    const firstRow = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
    const secondRow = lines[1].split(',').map(v => v.trim().replace(/^"|"$/g, ''));
    
    console.log(`🔍 Detecting CSV format for ${file.name}:`);
    console.log('First row:', firstRow);
    console.log('Second row:', secondRow);
    
    // Detect if this is a vertical (key-value) format
    // Vertical format characteristics:
    // - Usually 2 columns
    // - First column contains field names like "Course", "Academic Period", etc.
    // - Second column contains the actual values
    const isVerticalFormat = firstRow.length === 2 && 
      (firstRow[0].toLowerCase().includes('view course section') ||
       lines.some(line => {
         const cols = line.split(',').map(c => c.trim().replace(/^"|"$/g, ''));
         return cols[0] && (
           cols[0].toLowerCase().includes('course') ||
           cols[0].toLowerCase().includes('academic period') ||
           cols[0].toLowerCase().includes('description') ||
           cols[0].toLowerCase().includes('status')
         );
       }));
    
    console.log(`📊 Format detected: ${isVerticalFormat ? 'VERTICAL (key-value)' : 'HORIZONTAL (traditional)'}`);
    
    if (isVerticalFormat) {
      // Parse vertical format: convert key-value pairs to single object
      const courseData: any = {};
      
      for (const line of lines) {
        const cols = line.split(',').map(c => c.trim().replace(/^"|"$/g, ''));
        if (cols.length >= 2 && cols[0] && cols[1]) {
          const key = cols[0];
          const value = cols[1];
          courseData[key] = value;
        }
      }
      
      console.log(`✅ Parsed vertical CSV data:`, courseData);
      return [courseData]; // Return as single-item array
      
    } else {
      // Parse traditional horizontal format
      const headers = firstRow;
      const csvData = [];
      
      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',').map(v => v.trim().replace(/^"|"$/g, ''));
        
        // Handle cases where values array is shorter than headers
        while (values.length < headers.length) {
          values.push('');
        }
        
        // Truncate if values array is longer than headers
        const paddedValues = values.slice(0, headers.length);

        const row: any = {};
        headers.forEach((header, index) => {
          row[header] = paddedValues[index] || '';
        });

        csvData.push(row);
      }
      
      console.log(`✅ Parsed horizontal CSV data (${csvData.length} rows)`);
      return csvData;
    }
  };

  // Validate Workday CSV headers - works with both vertical and horizontal formats
  const validateHeaders = (csvData: any[], fileName: string): boolean => {
    if (!csvData || csvData.length === 0) {
      throw new Error(`No valid data found in ${fileName}`);
    }

    // Get the field names (keys) from the data
    const actualHeaders = Object.keys(csvData[0] || {});
    console.log(`📋 Actual field names in ${fileName}:`, actualHeaders);
    
    // For vertical format, we need to be more flexible since field names are the actual keys
    // Check for required patterns in field names
    const requiredPatterns = [
      { pattern: /view course section|course/i, name: 'Course information' },
      { pattern: /academic period|term/i, name: 'Academic Period or Term' },
      { pattern: /start.*date|end.*date|date/i, name: 'Date information' }, // More flexible for dates
      { pattern: /description/i, name: 'Description' },
      { pattern: /capacity|seats/i, name: 'Seats/Capacity' }, // More flexible for seats
      { pattern: /status/i, name: 'Status' },
      { pattern: /meeting/i, name: 'Meeting information' }
    ];
    
    const missingPatterns = requiredPatterns.filter(({ pattern }) => 
      !actualHeaders.some(header => pattern.test(header))
    );
    
    // Be more lenient - if we have course info and some core fields, allow it
    const hasCourseInfo = actualHeaders.some(h => /view course section|course/i.test(h));
    const hasAcademicPeriod = actualHeaders.some(h => /academic period|term/i.test(h));
    const hasStatus = actualHeaders.some(h => /status/i.test(h));
    
    const coreFieldsPresent = hasCourseInfo && hasAcademicPeriod && hasStatus;
    
    if (!coreFieldsPresent) {
      const errorMsg = `${fileName} is missing core required fields. Need at least: Course information, Academic Period, and Status. Found fields: ${actualHeaders.join(', ')}`;
      console.error(`❌ ${errorMsg}`);
      throw new Error(errorMsg);
    }
    
    if (missingPatterns.length > 0) {
      console.warn(`⚠️ Some optional fields missing in ${fileName}:`, missingPatterns.map(p => p.name));
    }
    
    console.log(`✅ Core required fields found in ${fileName}`);
    console.log(`📤 Field pattern matches:`, requiredPatterns.map(p => ({
      pattern: p.name,
      matched: actualHeaders.find(h => p.pattern.test(h)) || 'NOT FOUND'
    })));
    return true;
  };

  // Process single file
  const processFile = async (file: File, results: BulkImportResult): Promise<void> => {
    console.log(`🔍 Processing file: ${file.name}`);
    
    // Parse file content using the helper function
    const csvData = await parseFileContent(file);
    
    console.log(`📊 Parsed ${csvData.length} rows from ${file.name}`);
    console.log('📋 Sample data (first row):', csvData[0]);
    
    // Validate headers
    validateHeaders(csvData, file.name);
    
    console.log(`✅ Headers validated for ${file.name}`);
    console.log(`📤 Sending raw CSV data to parse-workday API:`, csvData.slice(0, 2)); // Log first 2 rows

    // Get authentication token
    const token = localStorage.getItem('token');
    if (!token) {
      throw new Error('Authentication required. Please log in again.');
    }

    // First, parse the Workday CSV format
    console.log(`🚀 Calling parse-workday API for ${file.name}`);
    const parseRes = await fetch('/api/admin/academic/parse-workday', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ csvData })
    });

    if (!parseRes.ok) {
      const errorData = await parseRes.json();
      const errorMsg = `Parse API error for ${file.name}: ${errorData.message || 'Failed to parse CSV data'}`;
      console.error(`❌ ${errorMsg}`, errorData);
      throw new Error(errorMsg);
    }

    const parseResult = await parseRes.json();
    console.log(`✅ Parse result for ${file.name}:`, parseResult);
    
    if (parseResult.errors && parseResult.errors.length > 0) {
      console.error(`⚠️ Parse errors for ${file.name}:`, parseResult.errors);
      results.errors.push(...parseResult.errors.map((err: string) => `${file.name}: ${err}`));
    }

    // Then, send parsed data to bulk import API
    if (parseResult.bulkData && parseResult.bulkData.length > 0) {
      console.log(`🚀 Calling bulk import API for ${file.name} with ${parseResult.bulkData.length} records`);
      console.log(`📋 Bulk data sample:`, parseResult.bulkData.slice(0, 3));
      
      const bulkRes = await fetch('/api/admin/academic/bulk', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(parseResult.bulkData)
      });

      if (!bulkRes.ok) {
        const errorData = await bulkRes.json();
        const errorMsg = `Bulk import error for ${file.name}: ${errorData.message || 'Failed to import data'}`;
        console.error(`❌ ${errorMsg}`, errorData);
        throw new Error(errorMsg);
      }

      const bulkResult = await bulkRes.json();
      console.log(`✅ Bulk import result for ${file.name}:`, bulkResult);
      
      const totalCreated = (bulkResult.imported?.courses || 0) + (bulkResult.imported?.terms || 0) + (bulkResult.imported?.offerings || 0);
      
      if (totalCreated > 0) {
        results.processed++;
        results.coursesCreated += bulkResult.imported?.courses || 0;
        results.termsCreated += bulkResult.imported?.terms || 0;
        results.offeringsCreated += bulkResult.imported?.offerings || 0;
        console.log(`✅ Successfully imported from ${file.name}: ${totalCreated} records created`);
      } else {
        // Nothing was created (existing course/term combination)
        const warningMsg = `No new data created for ${file.name} - course and term combination already exists`;
        console.warn(`⚠️ ${warningMsg}`);
        results.errors.push(warningMsg);
      }
    } else {
      const errorMsg = `No valid data to import from ${file.name}`;
      console.error(`❌ ${errorMsg}`);
      results.errors.push(errorMsg);
    }
  };

  // Main bulk import function
  const handleBulkImport = useCallback(async (): Promise<BulkImportResult> => {
    return new Promise((resolve, reject) => {
      try {
        // Create a file input element
        const fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.accept = acceptedFileTypes;
        fileInput.multiple = multiple;
        
        fileInput.onchange = async (event) => {
          const files = (event.target as HTMLInputElement).files;
          if (!files || files.length === 0) {
            resolve({
              processed: 0,
              coursesCreated: 0,
              termsCreated: 0,
              offeringsCreated: 0,
              errors: ['No files selected']
            });
            return;
          }

          try {
            // Validate that all files are supported formats
            const supportedFiles = Array.from(files).filter(file => {
              const fileName = file.name.toLowerCase();
              return fileName.endsWith('.csv') || fileName.endsWith('.xlsx');
            });
            
            if (supportedFiles.length !== files.length) {
              const errorMsg = 'Please select only CSV or XLSX files for bulk import';
              if (showToasts) {
                toast({
                  title: "Invalid File Type",
                  description: errorMsg,
                  variant: "destructive",
                });
              }
              if (onError) onError(errorMsg);
              resolve({
                processed: 0,
                coursesCreated: 0,
                termsCreated: 0,
                offeringsCreated: 0,
                errors: [errorMsg]
              });
              return;
            }

            if (supportedFiles.length === 0) {
              const errorMsg = 'Please select at least one CSV or XLSX file';
              if (showToasts) {
                toast({
                  title: "No Files Selected",
                  description: errorMsg,
                  variant: "destructive",
                });
              }
              if (onError) onError(errorMsg);
              resolve({
                processed: 0,
                coursesCreated: 0,
                termsCreated: 0,
                offeringsCreated: 0,
                errors: [errorMsg]
              });
              return;
            }

            // Process each file
            const results: BulkImportResult = {
              processed: 0,
              coursesCreated: 0,
              termsCreated: 0,
              offeringsCreated: 0,
              errors: []
            };

            for (const file of supportedFiles) {
              try {
                await processFile(file, results);
              } catch (err) {
                const errorMsg = `Error processing ${file.name}: ${err instanceof Error ? err.message : 'Unknown error'}`;
                console.error(`❌ ${errorMsg}`, err);
                results.errors.push(errorMsg);
              }
            }

            // Show comprehensive results
            console.log(`🎯 Final import results:`, results);
            
            // Show notifications
            if (showToasts) {
              showNotification(results);

              // Also show a detailed toast for debugging
              if (results.errors.length > 0) {
                toast({
                  title: "Import Issues Detected",
                  description: `${results.errors.length} issues found. Check console for details.`,
                  variant: "destructive",
                });
              } else if (results.processed > 0) {
                toast({
                  title: "Import Successful",
                  description: `Successfully processed ${results.processed} file(s). Created ${results.coursesCreated} courses, ${results.termsCreated} terms, ${results.offeringsCreated} offerings.`,
                });
              }
            }

            // Call success/error callbacks
            if (results.errors.length === 0 && results.processed > 0) {
              if (onSuccess) onSuccess(results);
            } else if (results.errors.length > 0) {
              if (onError) onError(results.errors.join(', '));
            }

            resolve(results);
            
          } catch (err) {
            console.error('❌ Import failed:', err);
            const errorMsg = `Failed to import: ${err instanceof Error ? err.message : 'Unknown error'}`;
            
            const errorResult: BulkImportResult = {
              processed: 0,
              coursesCreated: 0,
              termsCreated: 0,
              offeringsCreated: 0,
              errors: [errorMsg]
            };

            if (showToasts) {
              showNotification(errorResult);
            }
            if (onError) onError(errorMsg);
            
            resolve(errorResult);
          }
        };

        fileInput.click();
      } catch (err) {
        console.error('❌ Bulk import failed:', err);
        const errorMsg = `Failed to start bulk import: ${err instanceof Error ? err.message : 'Unknown error'}`;
        
        const errorResult: BulkImportResult = {
          processed: 0,
          coursesCreated: 0,
          termsCreated: 0,
          offeringsCreated: 0,
          errors: [errorMsg]
        };

        if (showToasts) {
          showNotification(errorResult);
        }
        if (onError) onError(errorMsg);
        
        resolve(errorResult);
      }
    });
  }, [acceptedFileTypes, multiple, showToasts, onSuccess, onError, showNotification, toast]);

  return { handleBulkImport };
}

/**
 * Bulk Import Button Component
 */
export function BulkImportButton({ options, className, children }: BulkImportComponentProps) {
  const { handleBulkImport } = useBulkImport(options);

  return (
    <button 
      className={className || "flex items-center justify-center px-4 py-2 border border-orange-600 rounded-lg bg-orange-600 text-white hover:bg-orange-700 min-w-[120px]"}
      onClick={handleBulkImport}
    >
      {children || 'Bulk Import'}
    </button>
  );
}