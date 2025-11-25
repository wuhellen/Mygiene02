import React, { useState, useEffect } from 'react';
import { Bell, AlertTriangle, CheckCircle, Clock, X, Settings } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { ScrollArea } from './ui/scroll-area';
import { Separator } from './ui/separator';
import { Switch } from './ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { toast } from 'sonner@2.0.3';

export interface Notification {
  id: string;
  type: 'compliance_alert' | 'training_reminder' | 'temperature_warning' | 'system_update' | 'certificate_expiry';
  title: string;
  message: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  timestamp: Date;
  read: boolean;
  actionRequired?: boolean;
  data?: any;
}

interface NotificationSystemProps {
  notifications: Notification[];
  onMarkAsRead: (id: string) => void;
  onMarkAllAsRead: () => void;
  onDeleteNotification: (id: string) => void;
  onNotificationAction?: (notification: Notification) => void;
  className?: string;
}

interface NotificationSettings {
  complianceAlerts: boolean;
  trainingReminders: boolean;
  temperatureWarnings: boolean;
  systemUpdates: boolean;
  certificateExpiry: boolean;
  soundEnabled: boolean;
  pushNotifications: boolean;
}

export function NotificationSystem({
  notifications,
  onMarkAsRead,
  onMarkAllAsRead,
  onDeleteNotification,
  onNotificationAction,
  className = ""
}: NotificationSystemProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [settings, setSettings] = useState<NotificationSettings>({
    complianceAlerts: true,
    trainingReminders: true,
    temperatureWarnings: true,
    systemUpdates: true,
    certificateExpiry: true,
    soundEnabled: true,
    pushNotifications: true
  });

  const unreadCount = notifications.filter(n => !n.read).length;
  const criticalCount = notifications.filter(n => n.priority === 'critical' && !n.read).length;

  // Auto-show toast for critical notifications
  useEffect(() => {
    const criticalNotifications = notifications.filter(
      n => n.priority === 'critical' && !n.read
    );

    criticalNotifications.forEach(notification => {
      toast.error(notification.title, {
        description: notification.message,
        action: {
          label: 'View',
          onClick: () => {
            setIsOpen(true);
            onMarkAsRead(notification.id);
          }
        },
        duration: 10000 // Keep critical alerts longer
      });
    });
  }, [notifications, onMarkAsRead]);

  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'compliance_alert':
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'training_reminder':
        return <Clock className="h-4 w-4 text-blue-500" />;
      case 'temperature_warning':
        return <AlertTriangle className="h-4 w-4 text-orange-500" />;
      case 'system_update':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'certificate_expiry':
        return <Clock className="h-4 w-4 text-purple-500" />;
      default:
        return <Bell className="h-4 w-4 text-gray-500" />;
    }
  };

  const getPriorityColor = (priority: Notification['priority']) => {
    switch (priority) {
      case 'critical':
        return 'bg-red-100 border-red-200 text-red-800';
      case 'high':
        return 'bg-orange-100 border-orange-200 text-orange-800';
      case 'medium':
        return 'bg-yellow-100 border-yellow-200 text-yellow-800';
      case 'low':
        return 'bg-blue-100 border-blue-200 text-blue-800';
      default:
        return 'bg-gray-100 border-gray-200 text-gray-800';
    }
  };

  const formatTimestamp = (timestamp: Date) => {
    const now = new Date();
    const diff = now.getTime() - timestamp.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  const handleSettingChange = (key: keyof NotificationSettings, value: boolean) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    // Save to localStorage
    localStorage.setItem('haccp_notification_settings', JSON.stringify({ ...settings, [key]: value }));
  };

  // Load settings from localStorage
  useEffect(() => {
    const savedSettings = localStorage.getItem('haccp_notification_settings');
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings));
    }
  }, []);

  return (
    <div className={className}>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="relative p-2"
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <Badge 
                variant={criticalCount > 0 ? "destructive" : "default"}
                className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center text-xs p-0 min-w-[20px]"
              >
                {unreadCount > 99 ? '99+' : unreadCount}
              </Badge>
            )}
          </Button>
        </DialogTrigger>

        <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>Notifications</span>
              <div className="flex items-center gap-2">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="ghost" size="sm">
                      <Settings className="h-4 w-4" />
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Notification Settings</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <label className="text-sm font-medium">Compliance Alerts</label>
                        <Switch
                          checked={settings.complianceAlerts}
                          onCheckedChange={(checked) => handleSettingChange('complianceAlerts', checked)}
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <label className="text-sm font-medium">Training Reminders</label>
                        <Switch
                          checked={settings.trainingReminders}
                          onCheckedChange={(checked) => handleSettingChange('trainingReminders', checked)}
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <label className="text-sm font-medium">Temperature Warnings</label>
                        <Switch
                          checked={settings.temperatureWarnings}
                          onCheckedChange={(checked) => handleSettingChange('temperatureWarnings', checked)}
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <label className="text-sm font-medium">Certificate Expiry</label>
                        <Switch
                          checked={settings.certificateExpiry}
                          onCheckedChange={(checked) => handleSettingChange('certificateExpiry', checked)}
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <label className="text-sm font-medium">System Updates</label>
                        <Switch
                          checked={settings.systemUpdates}
                          onCheckedChange={(checked) => handleSettingChange('systemUpdates', checked)}
                        />
                      </div>
                      <Separator />
                      <div className="flex items-center justify-between">
                        <label className="text-sm font-medium">Sound Notifications</label>
                        <Switch
                          checked={settings.soundEnabled}
                          onCheckedChange={(checked) => handleSettingChange('soundEnabled', checked)}
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <label className="text-sm font-medium">Push Notifications</label>
                        <Switch
                          checked={settings.pushNotifications}
                          onCheckedChange={(checked) => handleSettingChange('pushNotifications', checked)}
                        />
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
                
                {unreadCount > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onMarkAllAsRead}
                    className="text-xs"
                  >
                    Mark all read
                  </Button>
                )}
              </div>
            </DialogTitle>
          </DialogHeader>

          <ScrollArea className="flex-1 pr-4">
            <div className="space-y-3">
              {notifications.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Bell className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No notifications</p>
                  <p className="text-sm">You're all caught up!</p>
                </div>
              ) : (
                notifications
                  .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
                  .map((notification) => (
                    <Card 
                      key={notification.id} 
                      className={`${!notification.read ? 'bg-blue-50 border-blue-200' : ''} ${
                        notification.priority === 'critical' ? 'border-red-300 bg-red-50' : ''
                      }`}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          {getNotificationIcon(notification.type)}
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex-1">
                                <h4 className="font-medium text-sm mb-1">{notification.title}</h4>
                                <p className="text-sm text-muted-foreground mb-2">{notification.message}</p>
                                
                                <div className="flex items-center gap-2">
                                  <Badge 
                                    variant="secondary" 
                                    className={`text-xs ${getPriorityColor(notification.priority)}`}
                                  >
                                    {notification.priority.toUpperCase()}
                                  </Badge>
                                  <span className="text-xs text-muted-foreground">
                                    {formatTimestamp(notification.timestamp)}
                                  </span>
                                  {notification.actionRequired && (
                                    <Badge variant="outline" className="text-xs">
                                      Action Required
                                    </Badge>
                                  )}
                                </div>
                              </div>
                              
                              <div className="flex items-center gap-1">
                                {notification.actionRequired && onNotificationAction && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => onNotificationAction(notification)}
                                    className="text-xs"
                                  >
                                    Take Action
                                  </Button>
                                )}
                                
                                {!notification.read && (
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => onMarkAsRead(notification.id)}
                                    className="text-xs"
                                  >
                                    Mark Read
                                  </Button>
                                )}
                                
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => onDeleteNotification(notification.id)}
                                  className="p-1 h-auto"
                                >
                                  <X className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
              )}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Notification creation helpers
export const createComplianceAlert = (title: string, message: string, data?: any): Notification => ({
  id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
  type: 'compliance_alert',
  title,
  message,
  priority: 'critical',
  timestamp: new Date(),
  read: false,
  actionRequired: true,
  data
});

export const createTrainingReminder = (title: string, message: string, data?: any): Notification => ({
  id: `training_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
  type: 'training_reminder',
  title,
  message,
  priority: 'medium',
  timestamp: new Date(),
  read: false,
  actionRequired: true,
  data
});

export const createTemperatureWarning = (title: string, message: string, data?: any): Notification => ({
  id: `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
  type: 'temperature_warning',
  title,
  message,
  priority: 'high',
  timestamp: new Date(),
  read: false,
  actionRequired: true,
  data
});