'use client';

import { useState, useEffect } from 'react';
import { useSessionTracking } from '@/lib/hooks/useSessionTracking';

export default function TestSessionTrackingPage() {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  const [sessionStatus, setSessionStatus] = useState<any>(null);
  const { tracker, getStatus, triggerTabClose } = useSessionTracking(token, !!token);

  useEffect(() => {
    // Get token and user from localStorage
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    
    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    }
  }, []);

  useEffect(() => {
    if (tracker) {
      const status = getStatus();
      setSessionStatus(status);
    }
  }, [tracker, getStatus]);

  const handleManualTabClose = () => {
    if (triggerTabClose) {
      triggerTabClose();
      alert('Tab close event triggered! Check the network tab to see if the beacon request was sent.');
    }
  };

  const handleLogout = async () => {
    try {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        alert('Logout successful! Check the audit logs.');
      } else {
        alert('Logout failed!');
      }
    } catch (error) {
      alert('Logout error: ' + error);
    }
  };

  if (!token || !user) {
    return (
      <div className="p-8">
        <h1 className="text-2xl font-bold mb-4">Session Tracking Test</h1>
        <p>Please log in first to test session tracking.</p>
      </div>
    );
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Session Tracking Test</h1>
      
      <div className="mb-6">
        <h2 className="text-lg font-semibold mb-2">User Info</h2>
        <p><strong>Email:</strong> {user.email}</p>
        <p><strong>Roles:</strong> {user.roles?.join(', ')}</p>
      </div>

      <div className="mb-6">
        <h2 className="text-lg font-semibold mb-2">Session Status</h2>
        {sessionStatus ? (
          <div>
            <p><strong>Has Token:</strong> {sessionStatus.hasToken ? 'Yes' : 'No'}</p>
            <p><strong>Event Listeners:</strong> {sessionStatus.eventListenersCount}</p>
            <p><strong>Beacon URL:</strong> {sessionStatus.beaconUrl}</p>
          </div>
        ) : (
          <p>Loading session status...</p>
        )}
      </div>

      <div className="mb-6">
        <h2 className="text-lg font-semibold mb-2">Test Actions</h2>
        <div className="space-y-2">
          <button
            onClick={handleManualTabClose}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Trigger Manual Tab Close
          </button>
          
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 ml-2"
          >
            Test Logout
          </button>

          <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded">
            <h3 className="font-semibold text-yellow-800 mb-2">Refresh Detection Test</h3>
            <p className="text-sm text-yellow-700 mb-2">
              To test refresh detection:
            </p>
            <ol className="text-sm text-yellow-700 list-decimal list-inside space-y-1">
              <li>Open browser DevTools (F12) and go to Network tab</li>
              <li>Refresh this page (F5 or Ctrl+R)</li>
              <li>Check that NO beacon request is sent to /api/auth/logout/beacon</li>
              <li>Close the tab/window completely</li>
              <li>Check that a beacon request IS sent to /api/auth/logout/beacon</li>
            </ol>
          </div>
        </div>
      </div>

      <div className="mb-6">
        <h2 className="text-lg font-semibold mb-2">Instructions</h2>
        <ol className="list-decimal list-inside space-y-1">
          <li>Open the browser's Developer Tools (F12)</li>
          <li>Go to the Network tab</li>
          <li>Click "Trigger Manual Tab Close" to test beacon functionality</li>
          <li>Close this tab/window to test automatic tab close detection</li>
          <li>Check the audit logs to see if TAB_CLOSE events are recorded</li>
        </ol>
      </div>

      <div className="mb-6">
        <h2 className="text-lg font-semibold mb-2">Active Users Test</h2>
        <button
          onClick={async () => {
            try {
              const response = await fetch('/api/audit/stats');
              const data = await response.json();
              alert(`Active Users: ${data.activeUsers}\nTotal Count: ${data.totalCount}`);
            } catch (error) {
              alert('Error fetching stats: ' + error);
            }
          }}
          className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
        >
          Check Active Users Count
        </button>
      </div>
    </div>
  );
} 