import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Download, Eye } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { format, parseISO } from 'date-fns';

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

interface AuditLogsTableProps {
  auditLogs: AuditLog[];
  onViewDetails: (details: string | object) => void;
  className?: string;
}

export function AuditLogsTable({ auditLogs, onViewDetails, className }: AuditLogsTableProps) {
  const { toast } = useToast();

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
      case 'JWT_TOKEN_EXPIRED':
        return 'bg-yellow-100 text-yellow-800';
      case 'LOGIN_SUCCESS':
        return 'bg-green-100 text-green-800';
      case 'LOGOUT_SUCCESS':
        return 'bg-red-100 text-red-800';
      case 'TAB_CLOSE':
        return 'bg-gray-100 text-gray-800';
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

  const handleExport = () => {
    // Export logs as CSV
    const headers = ['Time', 'Actor', 'Role', 'Action', 'Target', 'Details'];
    const csvContent = [
      headers.join(','),
      ...auditLogs.map(log => {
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
  };

  return (
    <div className={`bg-white rounded-lg shadow-sm border border-gray-200 ${className}`}>
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Audit Logs ({auditLogs.length})</h3>
          <Button 
            variant="outline" 
            size="sm"
            onClick={handleExport}
          >
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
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
            {auditLogs.map((log) => {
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
                      onClick={() => onViewDetails(details)}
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

      {auditLogs.length === 0 && (
        <div className="p-8 text-center text-gray-500">
          No audit logs found matching the current filters.
        </div>
      )}
    </div>
  );
} 