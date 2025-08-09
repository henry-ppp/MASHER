'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function AnalyticsSidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const stats = [
    { label: 'Total Users', value: '1,234', change: '+12%', trend: 'up' },
    { label: 'Active TAs', value: '89', change: '+5%', trend: 'up' },
    { label: 'Courses', value: '156', change: '+3%', trend: 'up' },
    { label: 'Requests', value: '45', change: '-2%', trend: 'down' },
  ];

  return (
    <div className={`bg-white/95 backdrop-blur-sm shadow-2xl transition-all duration-300 ${
      isCollapsed ? 'w-16' : 'w-80'
    }`}>
      <div className="p-4">
        <div className="flex items-center justify-between mb-6">
          <h2 className={`font-bold text-gray-900 transition-all ${
            isCollapsed ? 'opacity-0' : 'opacity-100'
          }`}>
            Analytics
          </h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="h-8 w-8 p-0"
          >
            {isCollapsed ? '→' : '←'}
          </Button>
        </div>

        <div className="space-y-4">
          {stats.map((stat, index) => (
            <Card key={index} className="bg-white/50">
              <CardHeader className="pb-2">
                <CardTitle className={`text-sm font-medium text-gray-600 transition-all ${
                  isCollapsed ? 'opacity-0' : 'opacity-100'
                }`}>
                  {stat.label}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold text-gray-900">
                    {stat.value}
                  </span>
                  <Badge 
                    variant={stat.trend === 'up' ? 'default' : 'secondary'}
                    className={`text-xs transition-all ${
                      isCollapsed ? 'opacity-0' : 'opacity-100'
                    }`}
                  >
                    {stat.change}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {!isCollapsed && (
          <div className="mt-6 pt-6 border-t border-gray-200">
            <h3 className="text-sm font-medium text-gray-600 mb-3">Quick Actions</h3>
            <div className="space-y-2">
              <Button variant="outline" size="sm" className="w-full justify-start">
                View Reports
              </Button>
              <Button variant="outline" size="sm" className="w-full justify-start">
                Export Data
              </Button>
              <Button variant="outline" size="sm" className="w-full justify-start">
                Settings
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
} 