import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface AuditFiltersProps {
  filters: {
    role: string;
    action: string;
    dateRange: string;
  };
  onFiltersChange: (filters: { role: string; action: string; dateRange: string }) => void;
  className?: string;
}

export function AuditFilters({ filters, onFiltersChange, className }: AuditFiltersProps) {
  const handleFilterChange = (key: string, value: string) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  return (
    <div className={`grid grid-cols-1 md:grid-cols-3 gap-4 ${className}`}>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">ROLE</label>
        <Select value={filters.role} onValueChange={(value) => handleFilterChange('role', value)}>
          <SelectTrigger>
            <SelectValue placeholder="All roles" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All roles</SelectItem>
            <SelectItem value="admin">Admin</SelectItem>
            <SelectItem value="instructor">Instructor</SelectItem>
            <SelectItem value="ta scheduler">TA Scheduler</SelectItem>
            <SelectItem value="student">Student</SelectItem>
            <SelectItem value="anonymous">Anonymous</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">ACTION</label>
        <Select value={filters.action} onValueChange={(value) => handleFilterChange('action', value)}>
          <SelectTrigger>
            <SelectValue placeholder="All actions" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All actions</SelectItem>
            <SelectItem value="LOGIN_SUCCESS">Login Success</SelectItem>
            <SelectItem value="LOGOUT_SUCCESS">Logout Success</SelectItem>
            <SelectItem value="TAB_CLOSE">Tab Close</SelectItem>
            <SelectItem value="OTP_SENT">OTP Sent</SelectItem>
            <SelectItem value="REGISTER_USER">Register User</SelectItem>
            <SelectItem value="CREATE">Create</SelectItem>
            <SelectItem value="UPDATE">Update</SelectItem>
            <SelectItem value="DELETE">Delete</SelectItem>
            <SelectItem value="VIEW">View</SelectItem>
            <SelectItem value="ASSIGN">Assign</SelectItem>
            <SelectItem value="UPLOAD">Upload</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">TIME RANGE</label>
        <Select value={filters.dateRange} onValueChange={(value) => handleFilterChange('dateRange', value)}>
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
  );
} 