'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';

interface DataCount {
  [key: string]: number;
}

export default function SeedPage() {
  const [isLoading, setIsLoading] = useState<string | null>(null);
  const [dataCounts, setDataCounts] = useState<DataCount>({});
  const [isLoadingCounts, setIsLoadingCounts] = useState(true);
  const { toast } = useToast();

  const seedOptions = [
    { name: 'Users', endpoint: '/api/seed/users', description: 'Test users with different roles' },
    { name: 'Terms', endpoint: '/api/seed/terms', description: 'Academic terms' },
    { name: 'Courses', endpoint: '/api/seed/courses', description: 'Sample courses' },
    { name: 'Offerings', endpoint: '/api/seed/offerings', description: 'Course offerings' },
    { name: 'Assignments', endpoint: '/api/seed/assignments', description: 'Instructor and TA assignments' },
    { name: 'Meetings', endpoint: '/api/seed/meetings', description: 'Course meetings' },
    { name: 'TA Flow', endpoint: '/api/seed/ta-flow', description: 'TA workflow data' },
    { name: 'Application Data', endpoint: '/api/seed/application-data', description: 'TA application data' },
    { name: 'Documents', endpoint: '/api/seed/documents', description: 'Sample documents' },
    { name: 'Feedback', endpoint: '/api/seed/feedback', description: 'Sample feedback' },
    { name: 'Audit', endpoint: '/api/seed/audit', description: 'Audit logs' },
    { name: 'Notifications', endpoint: '/api/seed/notifications', description: 'Notifications' },
    { name: 'Availability', endpoint: '/api/seed/availability', description: 'Availability blocks' },
    { name: 'Events', endpoint: '/api/seed/events', description: 'Sample calendar events' },
  ];

  const fetchDataCounts = async () => {
    setIsLoadingCounts(true);
    try {
      const counts: DataCount = {};
      
      // Fetch counts for each data type
      for (const option of seedOptions) {
        try {
          const response = await fetch(option.endpoint, { method: 'GET' });
          if (response.ok) {
            const data = await response.json();
            counts[option.name] = data.count || 0;
          } else {
            counts[option.name] = 0;
          }
        } catch (error) {
          counts[option.name] = 0;
        }
      }
      
      setDataCounts(counts);
    } catch (error) {
      console.error('Error fetching data counts:', error);
    } finally {
      setIsLoadingCounts(false);
    }
  };

  useEffect(() => {
    fetchDataCounts();
  }, []);

  const handleSeed = async (endpoint: string, name: string) => {
    setIsLoading(name);
    try {
      const response = await fetch(endpoint, { method: 'POST' });
      const data = await response.json();
      
      if (response.ok) {
        toast({
          title: 'Success',
          description: data.message || `Successfully seeded ${name}`,
        });
        // Refresh data counts after successful seeding
        await fetchDataCounts();
      } else {
        toast({
          title: 'Error',
          description: data.error || `Failed to seed ${name}`,
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: `Failed to seed ${name}: ${error}`,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(null);
    }
  };

  const handleDeleteAll = async () => {
    setIsLoading('Delete All');
    try {
      const response = await fetch('/api/seed/delete', { method: 'DELETE' });
      const data = await response.json();
      
      if (response.ok) {
        toast({
          title: 'Success',
          description: data.message || 'Successfully deleted all data',
        });
        // Refresh data counts after successful deletion
        await fetchDataCounts();
      } else {
        toast({
          title: 'Error',
          description: data.error || 'Failed to delete all data',
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: `Failed to delete all data: ${error}`,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(null);
    }
  };

  const handleSeedAll = async () => {
    setIsLoading('Seed All');
    try {
      // Define the seeding order based on dependencies
      const seedOrder = [
        { name: 'Users', endpoint: '/api/seed/users' },
        { name: 'Terms', endpoint: '/api/seed/terms' },
        { name: 'Courses', endpoint: '/api/seed/courses' },
        { name: 'Offerings', endpoint: '/api/seed/offerings' },
        { name: 'Assignments', endpoint: '/api/seed/assignments' },
        { name: 'Meetings', endpoint: '/api/seed/meetings' },
        { name: 'TA Flow', endpoint: '/api/seed/ta-flow' },
        { name: 'Application Data', endpoint: '/api/seed/application-data' },
        { name: 'Documents', endpoint: '/api/seed/documents' },
        { name: 'Feedback', endpoint: '/api/seed/feedback' },
        { name: 'Audit', endpoint: '/api/seed/audit' },
        { name: 'Notifications', endpoint: '/api/seed/notifications' },
        { name: 'Availability', endpoint: '/api/seed/availability' },
        { name: 'Events', endpoint: '/api/seed/events' },
      ];

      const results = [];
      
      // Seed each data type in order with a small delay between each
      for (const item of seedOrder) {
        try {
          const response = await fetch(item.endpoint, { method: 'POST' });
          const data = await response.json();
          
          if (response.ok) {
            results.push(`✅ ${item.name}: ${data.message || 'Success'}`);
          } else {
            results.push(`❌ ${item.name}: ${data.error || 'Failed'}`);
          }
        } catch (error) {
          results.push(`❌ ${item.name}: ${error}`);
        }
        
        // Small delay to ensure database operations complete
        await new Promise(resolve => setTimeout(resolve, 500));
      }

      // Show summary toast
      const successCount = results.filter(r => r.startsWith('✅')).length;
      const totalCount = results.length;
      
      toast({
        title: `Seeding Complete: ${successCount}/${totalCount} successful`,
        description: results.join('\n'),
        duration: 10000, // Show for 10 seconds to read all results
      });

      // Refresh data counts after seeding
      await fetchDataCounts();
    } catch (error) {
      toast({
        title: 'Error',
        description: `Failed to seed all data: ${error}`,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(null);
    }
  };

  const getBadgeContent = (name: string) => {
    if (isLoadingCounts) {
      return <Badge variant="secondary">Loading...</Badge>;
    }
    
    const count = dataCounts[name] || 0;
    if (count === 0) {
      return <Badge variant="secondary">No data</Badge>;
    }
    
    return <Badge variant="default">{count} records</Badge>;
  };

  return (
    <div className="container mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Database Seed Management</h1>
        <p className="text-muted-foreground">
          Manage test data for development and testing. All operations are restricted to development environment.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {seedOptions.map((option) => (
          <Card key={option.name} className="bg-card">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                {option.name}
                {getBadgeContent(option.name)}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-sm text-muted-foreground">{option.description}</p>
              <Button 
                onClick={() => handleSeed(option.endpoint, option.name)}
                disabled={isLoading === option.name}
                className="w-full"
              >
                {isLoading === option.name ? 'Seeding...' : 'Seed Data'}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-8 p-4 bg-muted rounded-lg">
        <h3 className="font-semibold mb-2">Quick Actions</h3>
        <div className="flex flex-wrap gap-2">
          <Button 
            variant="outline" 
            size="sm"
            onClick={handleSeedAll}
            disabled={isLoading === 'Seed All'}
          >
            {isLoading === 'Seed All' ? 'Seeding All...' : 'Seed All Data'}
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={fetchDataCounts}
            disabled={isLoadingCounts}
          >
            Refresh Counts
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={handleDeleteAll}
            disabled={isLoading === 'Delete All'}
          >
            Delete All Data
          </Button>
        </div>
      </div>
    </div>
  );
}