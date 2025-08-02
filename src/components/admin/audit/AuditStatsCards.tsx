interface AuditStatsCardsProps {
  className?: string;
  stats?: {
    totalCount: number;
    dbWrites: number;
    activeUsers: number;
    peakUsage: {
      hour: number | null;
      count: number;
    };
    actionBreakdown: Record<string, number>;
    roleBreakdown: Record<string, number>;
  };
  loading?: boolean;
}

export function AuditStatsCards({ className, stats, loading = false }: AuditStatsCardsProps) {
  // Default values if stats are not provided
  const defaultStats = {
    totalCount: 0,
    dbWrites: 0,
    activeUsers: 0,
    peakUsage: { hour: null, count: 0 },
    actionBreakdown: {},
    roleBreakdown: {}
  };

  const summaryMetrics = stats || defaultStats;

  // Helper function to format hour for display
  const formatHour = (hour: number | null) => {
    if (hour === null) return 'N/A';
    if (hour === 0) return '12 AM';
    if (hour < 12) return `${hour} AM`;
    if (hour === 12) return '12 PM';
    return `${hour - 12} PM`;
  };

  if (loading) {
    return (
      <div className={`grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 ${className}`}>
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="h-4 bg-gray-200 rounded w-20 mb-2 animate-pulse"></div>
                <div className="h-8 bg-gray-200 rounded w-16 animate-pulse"></div>
              </div>
              <div className="h-8 w-8 bg-gray-200 rounded-lg animate-pulse"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={`grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 ${className}`}>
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
            <p className="text-sm font-medium text-gray-600">Peak Usage Hour</p>
            <p className="text-2xl font-bold text-gray-900">{formatHour(summaryMetrics.peakUsage.hour)}</p>
            {summaryMetrics.peakUsage.hour !== null && (
              <p className="text-sm text-gray-500">{summaryMetrics.peakUsage.count} audits</p>
            )}
          </div>
          <div className="h-8 w-8 bg-orange-100 rounded-lg flex items-center justify-center">
            <svg className="w-4 h-4 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
} 