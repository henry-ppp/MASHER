import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Search, Filter, Download, Eye } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { AuditDetailsModal } from './AuditDetailsModal';
import { 
  startOfDay, 
  endOfDay, 
  startOfWeek, 
  endOfWeek, 
  startOfMonth, 
  endOfMonth, 
  startOfYear, 
  endOfYear,
  format,
  parseISO
} from 'date-fns';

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

interface AuditLogsProps {
  className?: string;
}

export function AuditLogs({ className }: AuditLogsProps) {
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [filteredLogs, setFilteredLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    role: 'all',
    actor: 'all',
    dateRange: 'today',
  });
  const [selectedDetails, setSelectedDetails] = useState<string | object>('');
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);

  const { toast } = useToast();

  // Helper function to get date range based on filter selection
  const getDateRangeFromFilter = (dateRange: string) => {
    const now = new Date();
    console.log('Current date:', now.toISOString());
    
    // Helper function to create a safe date
    const createSafeDate = (year: number, month: number, day: number, hour = 0, minute = 0, second = 0, ms = 0): Date => {
      const date = new Date(year, month, day, hour, minute, second, ms);
      return isNaN(date.getTime()) ? new Date() : date;
    };
    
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

  useEffect(() => {
    fetchAuditLogs();
  }, []);
  
  const fetchAuditLogs = async () => {
    try {
      setLoading(true);
      
      // Build query parameters based on filters
      const params = new URLSearchParams();
      if (filters.role !== 'all') params.append('role', filters.role);
      if (filters.actor !== 'all') params.append('actor', filters.actor);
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

  useEffect(() => {
    // When filters change, fetch new data from API
    fetchAuditLogs();
  }, [filters]);

  const summaryMetrics = {
    activeUsers: 122,
    dbWrites: 845,
    failedLogins: 23,
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'CREATE':
        return 'bg-green-100 text-green-800';
      case 'UPDATE':
        return 'bg-blue-100 text-blue-800';
      case 'DELETE':
        return 'bg-red-100 text-red-800';
      case 'VIEW':
        return 'bg-gray-100 text-gray-800';
      case 'ASSIGN':
        return 'bg-purple-100 text-purple-800';
      case 'UPLOAD':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDetails = (details: string | object): string => {
    if (typeof details === 'string') {
      return details;
    }
    if (typeof details === 'object') {
      return JSON.stringify(details, null, 2);
    }
    return String(details);
  };

  const formatTimestamp = (timestamp: string | Date): string => {
    try {
      const date = typeof timestamp === 'string' ? parseISO(timestamp) : timestamp;
      return format(date, 'MMM dd, yyyy HH:mm:ss');
    } catch (error) {
      console.error('Error formatting timestamp:', error);
      return 'Invalid date';
    }
  };

  // Helper function to format action and target strings (replace underscores with spaces)
  const formatDisplayText = (text: string): string => {
    return text.replace(/_/g, ' ');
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
      {/* Summary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Users</p>
              <p className="text-2xl font-bold text-gray-900">{summaryMetrics.activeUsers}</p>
            </div>
            <div className="h-8 w-8 bg-green-100 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">DB Writes</p>
              <p className="text-2xl font-bold text-gray-900">{summaryMetrics.dbWrites}</p>
            </div>
            <div className="h-8 w-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Failed Logins</p>
              <p className="text-2xl font-bold text-gray-900">{summaryMetrics.failedLogins}</p>
            </div>
            <div className="h-8 w-8 bg-red-100 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Audit Logs ({filteredLogs.length})</h3>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => {
                // Export logs as CSV
                const headers = ['Time', 'Actor', 'Role', 'Action', 'Target', 'Details'];
                const csvContent = [
                  headers.join(','),
                  ...filteredLogs.map(log => {
                    const details = formatDetails({ 
                      beforeState: log.beforeState, 
                      afterState: log.afterState,
                      tableName: log.tableName,
                      action: log.action,
                      actor: log.actor,
                      role: log.role,
                      target: log.target,
                      timestamp: log.timestamp
                    });
                    return [
                      formatTimestamp(log.timestamp),
                      log.actor,
                      log.role,
                      formatDisplayText(log.action),
                      formatDisplayText(log.target || ''),
                      `"${details?.replace(/"/g, '""') || ''}"`
                    ].join(',');
                  })
                ].join('\n');
                
                const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.setAttribute('href', url);
                                 link.setAttribute('download', `audit-logs-${format(new Date(), 'yyyy-MM-dd')}.csv`);
                link.style.visibility = 'hidden';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                
                toast({
                  title: 'Export successful',
                  description: 'Audit logs have been exported as CSV',
                });
              }}
            >
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">ROLE</label>
              <Select value={filters.role} onValueChange={(value) => setFilters(prev => ({ ...prev, role: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="All roles" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All roles</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="ta coordinator">TA Coordinator</SelectItem>
                  <SelectItem value="instructor">Instructor</SelectItem>
                  <SelectItem value="ta scheduler">TA Scheduler</SelectItem>
                  <SelectItem value="student">Student</SelectItem>
                  <SelectItem value="anonymous">Anonymous</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">ACTOR</label>
              <Select value={filters.actor} onValueChange={(value) => setFilters(prev => ({ ...prev, actor: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="All actors" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All actors</SelectItem>
                  <SelectItem value="admin@ubc.ca">admin@ubc.ca</SelectItem>
                  <SelectItem value="coordinator@ubc.ca">coordinator@ubc.ca</SelectItem>
                  <SelectItem value="instructor@ubc.ca">instructor@ubc.ca</SelectItem>
                  <SelectItem value="scheduler@ubc.ca">scheduler@ubc.ca</SelectItem>
                  <SelectItem value="anonymous@upload">anonymous@upload</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">TIME RANGE</label>
              <Select value={filters.dateRange} onValueChange={(value) => setFilters(prev => ({ ...prev, dateRange: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="All time" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="thisWeek">This week</SelectItem>
                  <SelectItem value="thisMonth">This month</SelectItem>
                  <SelectItem value="thisYear">This year</SelectItem>
                  <SelectItem value="all">All time</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Time</TableHead>
                <TableHead>Actor</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Target</TableHead>
                <TableHead>Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLogs.map((log) => {
                // Handle both legacy and new data formats
                const actor = log.actor || log.actorId || 'Unknown';
                const role = log.role || 'Unknown';
                const action = log.action || 'Unknown';
                const target = log.target || log.tableName || '-';
                const details = { 
                  beforeState: log.beforeState, 
                  afterState: log.afterState,
                  tableName: log.tableName,
                  action: log.action,
                  actor: log.actor,
                  role: log.role,
                  target: log.target,
                  timestamp: log.timestamp
                };
                
                return (
                  <TableRow key={log.id}>
                    <TableCell className="font-mono text-sm">{formatTimestamp(log.timestamp)}</TableCell>
                    <TableCell className="text-sm">{actor}</TableCell>
                    <TableCell className="text-sm">{role}</TableCell>
                    <TableCell>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getActionColor(action)}`}>
                        {formatDisplayText(action)}
                      </span>
                    </TableCell>
                    <TableCell className="text-sm text-gray-600">{formatDisplayText(target)}</TableCell>
                    <TableCell className="text-sm text-gray-600 max-w-xs truncate" title={formatDetails(details)}>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedDetails(details);
                          setIsDetailsModalOpen(true);
                        }}
                      >
                        <Eye className="w-4 h-4 mr-1" /> View
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>

        {filteredLogs.length === 0 && (
          <div className="p-8 text-center text-gray-500">
            No audit logs found matching the current filters.
          </div>
        )}
      </div>

      <AuditDetailsModal
        isOpen={isDetailsModalOpen}
        onClose={() => setIsDetailsModalOpen(false)}
        details={selectedDetails}
      />
    </div>
  );
} 