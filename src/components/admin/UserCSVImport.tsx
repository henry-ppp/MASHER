import { CSVImport } from "./CSVImport";

export function UserCSVImport() {
  const handleImport = async (data: any[]) => {
    const response = await fetch("/api/admin/users/bulk", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ users: data }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Failed to import users");
    }

    const result = await response.json();
    return result.importId;
  };

  const handleUndo = async (importId: string) => {
    const response = await fetch(`/api/admin/users/bulk/${importId}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Failed to revert import");
    }
  };

  return (
    <CSVImport
      title="Import Users"
      description="Import multiple users from a CSV file. Download the template to see the required format."
      onImport={handleImport}
      onUndo={handleUndo}
      templateUrl="/templates/users.csv"
    />
  );
} 