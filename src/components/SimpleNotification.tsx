import React, { useState, useEffect } from 'react';
import { CheckCircle, AlertCircle, X } from 'lucide-react';

export interface NotificationMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title?: string;
  message: string;
  duration?: number;
}

interface SimpleNotificationProps {
  notifications: NotificationMessage[];
  onDismiss: (id: string) => void;
}

export function SimpleNotification({ notifications, onDismiss }: SimpleNotificationProps) {
  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      {notifications.map(notification => (
        <NotificationItem
          key={notification.id}
          notification={notification}
          onDismiss={onDismiss}
        />
      ))}
    </div>
  );
}

interface NotificationItemProps {
  notification: NotificationMessage;
  onDismiss: (id: string) => void;
}

function NotificationItem({ notification, onDismiss }: NotificationItemProps) {
  useEffect(() => {
    const duration = notification.duration || 4000;
    const timer = setTimeout(() => {
      onDismiss(notification.id);
    }, duration);

    return () => clearTimeout(timer);
  }, [notification.id, notification.duration, onDismiss]);

  const iconMap = {
    success: CheckCircle,
    error: AlertCircle,
    info: AlertCircle,
  };

  const colorMap = {
    success: 'bg-green-50 border-green-200 text-green-800',
    error: 'bg-red-50 border-red-200 text-red-800',
    info: 'bg-blue-50 border-blue-200 text-blue-800',
  };

  const Icon = iconMap[notification.type];

  return (
    <div className={`max-w-sm p-4 border rounded-lg shadow-lg ${colorMap[notification.type]}`}>
      <div className="flex items-start space-x-3">
        <Icon className="w-5 h-5 flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          {notification.title && (
            <p className="font-medium text-sm">{notification.title}</p>
          )}
          <p className="text-sm">{notification.message}</p>
        </div>
        <button
          onClick={() => onDismiss(notification.id)}
          className="flex-shrink-0 p-1 rounded-full hover:bg-black/10 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export class NotificationService {
  private notifications: NotificationMessage[] = [];
  private listeners: ((notifications: NotificationMessage[]) => void)[] = [];

  subscribe(callback: (notifications: NotificationMessage[]) => void) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(listener => listener !== callback);
    };
  }

  private notify() {
    this.listeners.forEach(callback => callback([...this.notifications]));
  }

  success(message: string, title?: string) {
    this.add('success', message, title);
  }

  error(message: string, title?: string) {
    this.add('error', message, title);
  }

  info(message: string, title?: string) {
    this.add('info', message, title);
  }

  private add(type: NotificationMessage['type'], message: string, title?: string) {
    const notification: NotificationMessage = {
      id: Date.now().toString(),
      type,
      title,
      message,
      duration: type === 'error' ? 6000 : 4000,
    };

    this.notifications.push(notification);
    this.notify();
  }

  dismiss(id: string) {
    this.notifications = this.notifications.filter(n => n.id !== id);
    this.notify();
  }
}

export const notificationService = new NotificationService();