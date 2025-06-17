import { useState } from "react";
import { Upload, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface CSVImportProps {
  title: string;
  description: string;
  onImport: (data: any[]) => Promise<string>;
  onUndo: (importId: string) => Promise<void>;
  templateUrl: string;
}

export function CSVImport({
  title,
  description,
  onImport,
  onUndo,
  templateUrl,
}: CSVImportProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [isUndoing, setIsUndoing] = useState(false);
  const [lastImportId, setLastImportId] = useState<string | null>(null);
  const { toast } = useToast();

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setIsLoading(true);
      const text = await file.text();
      const rows = text.split("\n").map((row) => row.split(","));
      const headers = rows[0];
      const data = rows.slice(1).map((row) => {
        const obj: Record<string, string> = {};
        headers.forEach((header, index) => {
          obj[header.trim()] = row[index]?.trim() || "";
        });
        return obj;
      });

      const importId = await onImport(data);
      setLastImportId(importId);
      toast({
        title: "Success",
        description: "Data imported successfully",
      });
    } catch (error) {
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
    if (!lastImportId) return;

    try {
      setIsUndoing(true);
      await onUndo(lastImportId);
      setLastImportId(null);
      toast({
        title: "Success",
        description: "Last import has been reverted",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to revert import",
        variant: "destructive",
      });
    } finally {
      setIsUndoing(false);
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
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              onClick={() => document.getElementById("csv-upload")?.click()}
              disabled={isLoading}
            >
              <Upload className="mr-2 h-4 w-4" />
              Import CSV
            </Button>
            <input
              id="csv-upload"
              type="file"
              accept=".csv"
              className="hidden"
              onChange={handleFileChange}
            />
            <Button
              variant="outline"
              onClick={handleUndo}
              disabled={!lastImportId || isUndoing}
            >
              <Undo2 className="mr-2 h-4 w-4" />
              Undo Last Import
            </Button>
            <Button
              variant="link"
              onClick={() => window.open(templateUrl, "_blank")}
            >
              Download Template
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
} 