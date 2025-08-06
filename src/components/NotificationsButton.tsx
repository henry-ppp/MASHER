"use client";
import React, { useEffect, useState, useRef } from "react";
import { Bell, X, Check, Trash2 } from "lucide-react";
import { createPortal } from 'react-dom';

interface Notification {
  id: string;
  title: string;
  body: string;
  isRead: boolean;
  createdAt: string;
  channel: string;
}

export function NotificationsButton() {
  const [hasUnread, setHasUnread] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [deletingNotifications, setDeletingNotifications] = useState<Set<string>>(new Set());
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function fetchNotifications() {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          console.log("🔍 No token found, skipping notification fetch");
          setIsLoading(false);
          return;
        }

        console.log("🔍 Fetching notifications...");
        const response = await fetch("/api/notifications", {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (response.ok) {
          const data = await response.json();
          console.log("📊 Notifications API response:", {
            notificationsCount: data.notifications?.length || 0,
            notifications: data.notifications
          });

          setNotifications(data.notifications || []);
          // Check if there are any unread notifications
          const hasUnreadNotifications = Array.isArray(data.notifications) &&
            data.notifications.some((notification: Notification) => !notification.isRead);
          setHasUnread(hasUnreadNotifications);

          console.log("🔔 Notification state updated:", {
            totalNotifications: data.notifications?.length || 0,
            hasUnread: hasUnreadNotifications
          });
        } else {
          console.error("❌ Failed to fetch notifications:", response.status, response.statusText);
        }
      } catch (error) {
        console.error("❌ Failed to fetch notifications:", error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchNotifications();

    // Set up real-time polling every 30 seconds
    const interval = setInterval(fetchNotifications, 30000);

    return () => clearInterval(interval);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const toggleDropdown = () => {
    setIsOpen(!isOpen);
  };

  const markAsRead = async (notificationId?: string) => {
    try {
      const token = localStorage.getItem("token");
      if (token) {
        await fetch("/api/notifications", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ notificationId }),
        });

        // Update local state
        if (notificationId) {
          setNotifications(prev =>
            prev.map(n => n.id === notificationId ? { ...n, isRead: true } : n)
          );
        } else {
          setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
        }

        // Update unread status
        const updatedNotifications = notificationId
          ? notifications.map(n => n.id === notificationId ? { ...n, isRead: true } : n)
          : notifications.map(n => ({ ...n, isRead: true }));

        setHasUnread(updatedNotifications.some(n => !n.isRead));
      }
    } catch (error) {
      console.error("Failed to mark notifications as read:", error);
    }
  };

  const deleteNotification = async (notificationId: string) => {
    try {
      const token = localStorage.getItem("token");
      console.log("🔍 Token exists:", !!token);

      if (!token) {
        console.error("❌ No token found for deletion");
        return;
      }

      // Add to deleting state
      setDeletingNotifications(prev => new Set(prev).add(notificationId));

      console.log("🗑️ Attempting to delete notification:", notificationId);
      console.log("📊 Current notifications count:", notifications.length);

      const requestBody = JSON.stringify({ notificationId });
      console.log("📤 Request body:", requestBody);

      const response = await fetch("/api/notifications", {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: requestBody,
      });

      console.log("📡 Delete response status:", response.status);
      console.log("📡 Delete response headers:", Object.fromEntries(response.headers.entries()));

      if (response.ok) {
        const responseData = await response.json();
        console.log("📥 Response data:", responseData);

        // Remove from local state and update unread status
        setNotifications(prev => {
          console.log("🔄 Previous notifications count:", prev.length);
          const updated = prev.filter(n => n.id !== notificationId);
          console.log("📊 Updated notifications count:", updated.length);
          console.log("🗑️ Removed notification ID:", notificationId);

          // Update unread status
          const hasUnreadRemaining = updated.some(n => !n.isRead);
          setHasUnread(hasUnreadRemaining);
          console.log("🔔 Updated unread status:", hasUnreadRemaining);

          return updated;
        });

        console.log("✅ Notification deleted successfully");
      } else {
        let errorData;
        try {
          errorData = await response.json();
        } catch (e) {
          errorData = { error: "Could not parse error response" };
        }
        console.error("❌ Failed to delete notification:", response.status, errorData);

        // Show error to user with more specific details
        const errorMessage = errorData.details || errorData.error || 'Unknown error';
        alert(`Failed to delete notification: ${errorMessage}`);
      }
    } catch (error) {
      console.error("❌ Exception during delete:", error);
      alert(`Error deleting notification: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      // Remove from deleting state
      setDeletingNotifications(prev => {
        const newSet = new Set(prev);
        newSet.delete(notificationId);
        return newSet;
      });
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));

    if (diffInHours < 1) return "Just now";
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInHours < 48) return "Yesterday";
    return date.toLocaleDateString();
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={toggleDropdown}
        aria-label="Notifications"
        className="relative w-12 h-12 flex items-center justify-center rounded-full bg-white shadow-md hover:bg-rose-50 transition-all"
        disabled={isLoading}
      >
        <Bell className="w-6 h-6 text-[#555]" />

        {/* Notification Dot - only show if there are unread notifications */}
        {hasUnread && (
          <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-pink-500 border border-white" />
        )}


      </button>

      {/* Dropdown Menu */}
      {isOpen && typeof document !== 'undefined' && createPortal(
        <div className="fixed right-4 top-20 w-96 bg-white rounded-lg shadow-lg border border-gray-200 z-[9999] max-h-[600px] overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Notifications</h3>
            <div className="flex items-center space-x-2">
              {hasUnread && (
                <button
                  onClick={() => markAsRead()}
                  className="text-sm text-blue-600 hover:text-blue-800 flex items-center"
                >
                  <Check className="w-4 h-4 mr-1" />
                  Mark all read
                </button>
              )}
              <button
                onClick={() => setIsOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Notifications List */}
          <div className="max-h-[500px] overflow-y-auto">
            {isLoading ? (
              <div className="p-4 text-center text-gray-500">
                Loading notifications...
              </div>
            ) : notifications.length === 0 ? (
              <div className="p-4 text-center text-gray-500">
                No notifications
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`p-4 hover:bg-gray-50 transition-colors ${!notification.isRead ? 'bg-blue-50' : ''
                      }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h4 className="text-sm font-medium text-gray-900 truncate">
                            {notification.title}
                          </h4>
                          <span className="text-xs text-gray-500 ml-2">
                            {formatDate(notification.createdAt)}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mt-1 leading-relaxed">
                          {notification.body}
                        </p>
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-xs text-gray-400 capitalize">
                            {notification.channel}
                          </span>
                          <div className="flex items-center space-x-2">
                            {!notification.isRead && (
                              <button
                                onClick={() => markAsRead(notification.id)}
                                className="text-xs text-blue-600 hover:text-blue-800"
                              >
                                Mark as read
                              </button>
                            )}
                            <button
                              onClick={() => deleteNotification(notification.id)}
                              disabled={deletingNotifications.has(notification.id)}
                              className={`text-xs flex items-center ${deletingNotifications.has(notification.id)
                                ? 'text-gray-400 cursor-not-allowed'
                                : 'text-red-600 hover:text-red-800'
                                }`}
                            >
                              <Trash2 className="w-3 h-3 mr-1" />
                              {deletingNotifications.has(notification.id) ? 'Deleting...' : 'Delete'}
                            </button>
                          </div>
                        </div>
                      </div>
                      {!notification.isRead && (
                        <div className="w-2 h-2 bg-blue-500 rounded-full ml-2 flex-shrink-0" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}