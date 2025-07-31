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
    actor: string;
    dateRange: string;
  };
  onFiltersChange: (filters: { role: string; actor: string; dateRange: string }) => void;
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
        <Select value={filters.actor} onValueChange={(value) => handleFilterChange('actor', value)}>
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