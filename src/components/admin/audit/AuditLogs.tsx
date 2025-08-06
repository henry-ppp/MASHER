import { useState, useEffect } from 'react';
import { useToast } from '@/components/ui/use-toast';
import { AuditDetailsModal } from './AuditDetailsModal';
import { AuditStatsCards } from './AuditStatsCards';
import { AuditFilters } from './AuditFilters';
import { AuditLogsTable } from './AuditLogsTable';

interface AuditLog {
  id: number;
  timestamp: string | Date;
  actor: string;
  role: string;
  action: string;
  target?: string;
  // Legacy fields for backward compatibility
  actorId?: string;
  tableName?: string;
  beforeState?: any;
  afterState?: any;
}

interface AuditStats {
  totalCount: number;
  dbWrites: number;
  activeUsers: number;
  peakUsage: {
    hour: number | null;
    count: number;
  };
  actionBreakdown: Record<string, number>;
  roleBreakdown: Record<string, number>;
}

interface AuditLogsProps {
  className?: string;
}

export function AuditLogs({ className }: AuditLogsProps) {
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [filteredLogs, setFilteredLogs] = useState<AuditLog[]>([]);
  const [stats, setStats] = useState<AuditStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [filters, setFilters] = useState({
    role: 'all',
    action: 'all',
    dateRange: 'today',
  });
  const [selectedDetails, setSelectedDetails] = useState<string | object>('');
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);

  const { toast } = useToast();

  // Helper function to get date range based on filter selection
  const getDateRangeFromFilter = (dateRange: string) => {
    const now = new Date();
    console.log('Current date:', now.toISOString());
    
    let startDate: Date;
    let endDate: Date;
    
    switch (dateRange) {
      case 'today':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        endDate = new Date(startDate.getTime() + 24 * 60 * 60 * 1000 - 1);
        break;
      case 'thisWeek':
        const dayOfWeek = now.getDay();
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dayOfWeek);
        endDate = new Date(startDate.getTime() + 7 * 24 * 60 * 60 * 1000 - 1);
        break;
      case 'thisMonth':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
        break;
      case 'thisYear':
        startDate = new Date(now.getFullYear(), 0, 1);
        endDate = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);
        break;
      default:
        startDate = new Date(0);
        endDate = now;
        break;
    }
    
    console.log(`Date range for ${dateRange}:`, {
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString()
    });
    
    return { startDate, endDate };
  };

  const fetchAuditLogs = async () => {
    try {
      setLoading(true);
      
      // Build query parameters based on filters
      const params = new URLSearchParams();
      if (filters.role !== 'all') params.append('role', filters.role);
      if (filters.action !== 'all') params.append('action', filters.action);
      if (filters.dateRange !== 'all') {
        const { startDate, endDate } = getDateRangeFromFilter(filters.dateRange);
        params.append('startDate', startDate.toISOString());
        params.append('endDate', endDate.toISOString());
      }
      
      // Fetch audit logs from API
      const response = await fetch(`/api/audit?${params.toString()}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch audit logs');
      }
      
      const data = await response.json();
      console.log('Audit logs data:', data); // Debug log
      setAuditLogs(data.logs || []);
      setFilteredLogs(data.logs || []);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching audit logs:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch audit logs. Please try again.',
        variant: 'destructive',
      });
      setLoading(false);
    }
  };

  const fetchAuditStats = async () => {
    try {
      setStatsLoading(true);
      
      // Build query parameters based on filters
      const params = new URLSearchParams();
      if (filters.role !== 'all') params.append('role', filters.role);
      if (filters.action !== 'all') params.append('action', filters.action);
      if (filters.dateRange !== 'all') {
        const { startDate, endDate } = getDateRangeFromFilter(filters.dateRange);
        params.append('startDate', startDate.toISOString());
        params.append('endDate', endDate.toISOString());
      }
      
      // Fetch audit statistics from API
      const response = await fetch(`/api/audit/stats?${params.toString()}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch audit statistics');
      }
      
      const data = await response.json();
      console.log('Audit stats data:', data); // Debug log
      setStats(data);
      setStatsLoading(false);
    } catch (error) {
      console.error('Error fetching audit statistics:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch audit statistics. Please try again.',
        variant: 'destructive',
      });
      setStatsLoading(false);
    }
  };

  useEffect(() => {
    fetchAuditLogs();
    fetchAuditStats();
  }, []);
  
  useEffect(() => {
    // When filters change, fetch new data from API
    fetchAuditLogs();
    fetchAuditStats();
  }, [filters]);

  const handleViewDetails = (details: string | object) => {
    setSelectedDetails(details);
    setIsDetailsModalOpen(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-pink-600"></div>
      </div>
    );
  }

  return (
    <div className={className}>
      <AuditStatsCards stats={stats} loading={statsLoading} />
      
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <AuditFilters 
            filters={filters}
            onFiltersChange={setFilters}
          />
        </div>
        
        <AuditLogsTable 
          auditLogs={filteredLogs}
          onViewDetails={handleViewDetails}
        />
      </div>

      <AuditDetailsModal
        isOpen={isDetailsModalOpen}
        onClose={() => setIsDetailsModalOpen(false)}
        details={selectedDetails}
      />
    </div>
  );
} 