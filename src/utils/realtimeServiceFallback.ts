import { TemperatureLog, User as AppUser } from '../types';

export interface RealtimeEvent {
  type: 'temperature_log' | 'training_progress' | 'compliance_alert' | 'user_update';
  data: any;
  businessId?: string;
  userId?: string;
  timestamp: string;
}

export interface RealtimeCallbacks {
  onTemperatureLog?: (log: TemperatureLog) => void;
  onTrainingProgress?: (progress: any) => void;
  onComplianceAlert?: (alert: any) => void;
  onUserUpdate?: (user: any) => void;
  onError?: (error: string) => void;
}

class FallbackRealtimeService {
  private isConnected = false;
  private callbacks: RealtimeCallbacks = {};

  async initialize(user: AppUser, accessToken: string, callbacks: RealtimeCallbacks) {
    this.callbacks = callbacks;
    this.isConnected = true;
    console.log('Fallback real-time service initialized (offline mode)');
    return Promise.resolve();
  }

  async broadcast(event: RealtimeEvent) {
    console.log('Broadcast event (offline mode):', event.type);
    return Promise.resolve();
  }

  disconnect() {
    this.isConnected = false;
    this.callbacks = {};
    console.log('Fallback real-time service disconnected');
  }

  isRealTimeConnected(): boolean {
    return this.isConnected;
  }
}

class FallbackComplianceMonitor {
  initialize(onNotification: (notification: any) => void) {
    console.log('Fallback compliance monitor initialized (offline mode)');
  }

  shutdown() {
    console.log('Fallback compliance monitor shut down');
  }
}

// Helper functions for real-time events
export const createTemperatureLogEvent = (log: TemperatureLog): RealtimeEvent => ({
  type: 'temperature_log',
  data: log,
  businessId: log.businessId,
  timestamp: new Date().toISOString()
});

export const createTrainingProgressEvent = (userId: string, progress: any): RealtimeEvent => ({
  type: 'training_progress',
  data: progress,
  userId,
  timestamp: new Date().toISOString()
});

export const createComplianceAlertEvent = (businessId: string, alert: any): RealtimeEvent => ({
  type: 'compliance_alert',
  data: alert,
  businessId,
  timestamp: new Date().toISOString()
});

export const realtimeService = new FallbackRealtimeService();
export const complianceMonitor = new FallbackComplianceMonitor();