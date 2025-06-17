import { CSVImport } from "./CSVImport";

export function AcademicCSVImport() {
  const handleImport = async (data: any[]) => {
    const response = await fetch("/api/admin/academic/bulk", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ academicData: data }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Failed to import academic data");
    }

    const result = await response.json();
    return result.importId;
  };

  const handleUndo = async (importId: string) => {
    const response = await fetch(`/api/admin/academic/bulk/${importId}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Failed to revert import");
    }
  };

  return (
    <CSVImport
      title="Import Academic Data"
      description="Import courses, terms, offerings, and meetings from a CSV file. Download the template to see the required format."
      onImport={handleImport}
      onUndo={handleUndo}
      templateUrl="/templates/academic.csv"
    />
  );
} 