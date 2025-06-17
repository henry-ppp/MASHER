import { AcademicCSVImport } from '@/components/admin/AcademicCSVImport';
import { UserCSVImport } from '@/components/admin/UserCSVImport';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function ImportManagement() {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold text-gray-900">Bulk Import</h2>
      <Tabs defaultValue="academic">
        <TabsList>
          <TabsTrigger value="academic">Academic Data</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
        </TabsList>
        <TabsContent value="academic">
          <AcademicCSVImport />
        </TabsContent>
        <TabsContent value="users">
          <UserCSVImport />
        </TabsContent>
      </Tabs>
    </div>
  );
} 