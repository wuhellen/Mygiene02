import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from './supabase/info';
import { TemperatureLog, User as AppUser } from '../types';
import { DataValidator } from './dataValidation';

// Create Supabase client for real-time subscriptions
const supabase = createClient(
  `https://${projectId}.supabase.co`,
  publicAnonKey
);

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

class RealtimeService {
  private subscriptions: Map<string, any> = new Map();
  private callbacks: RealtimeCallbacks = {};
  private isConnected = false;

  // Initialize real-time subscriptions
  async initialize(user: AppUser, accessToken: string, callbacks: RealtimeCallbacks) {
    this.callbacks = callbacks;
    
    try {
      console.log('Initializing real-time subscriptions for user:', user.email);
      
      // Subscribe to business-wide events
      if (user.businessId) {
        await this.subscribeToBusiness(user.businessId);
      }
      
      // Subscribe to user-specific events
      await this.subscribeToUser(user.id);
      
      this.isConnected = true;
      console.log('Real-time subscriptions initialized successfully');
      
    } catch (error) {
      console.error('Failed to initialize real-time subscriptions:', error);
      this.callbacks.onError?.('Failed to connect to real-time updates');
    }
  }

  // Subscribe to business-wide events
  private async subscribeToBusiness(businessId: string) {
    const businessChannel = supabase
      .channel(`business:${businessId}`)
      .on('broadcast', { event: 'temperature_log' }, (payload) => {
        console.log('Real-time temperature log received:', payload);
        const validatedLog = DataValidator.validateTemperatureLog(payload.data);
        if (validatedLog) {
          this.callbacks.onTemperatureLog?.(validatedLog);
        }
      })
      .on('broadcast', { event: 'compliance_alert' }, (payload) => {
        console.log('Real-time compliance alert received:', payload);
        this.callbacks.onComplianceAlert?.(payload.data);
      })
      .subscribe((status) => {
        console.log('Business subscription status:', status);
      });

    this.subscriptions.set(`business:${businessId}`, businessChannel);
  }

  // Subscribe to user-specific events
  private async subscribeToUser(userId: string) {
    const userChannel = supabase
      .channel(`user:${userId}`)
      .on('broadcast', { event: 'training_progress' }, (payload) => {
        console.log('Real-time training progress received:', payload);
        this.callbacks.onTrainingProgress?.(payload.data);
      })
      .on('broadcast', { event: 'user_update' }, (payload) => {
        console.log('Real-time user update received:', payload);
        this.callbacks.onUserUpdate?.(payload.data);
      })
      .subscribe((status) => {
        console.log('User subscription status:', status);
      });

    this.subscriptions.set(`user:${userId}`, userChannel);
  }

  // Broadcast events to other connected clients
  async broadcast(event: RealtimeEvent) {
    try {
      const channelName = event.businessId ? `business:${event.businessId}` : `user:${event.userId}`;
      const channel = this.subscriptions.get(channelName);
      
      if (channel) {
        await channel.send({
          type: 'broadcast',
          event: event.type,
          payload: {
            data: event.data,
            timestamp: event.timestamp
          }
        });
        
        console.log(`Broadcasted ${event.type} event to ${channelName}`);
      }
    } catch (error) {
      console.error('Failed to broadcast event:', error);
    }
  }

  // Disconnect all subscriptions
  disconnect() {
    console.log('Disconnecting real-time subscriptions');
    
    for (const [channelName, subscription] of this.subscriptions) {
      subscription.unsubscribe();
      console.log(`Unsubscribed from ${channelName}`);
    }
    
    this.subscriptions.clear();
    this.isConnected = false;
    this.callbacks = {};
  }

  // Check connection status
  isRealTimeConnected(): boolean {
    return this.isConnected;
  }

  // Manually trigger a sync for critical updates
  async forceSync(businessId: string) {
    try {
      // Broadcast a sync request to all connected clients
      await this.broadcast({
        type: 'user_update' as any,
        data: { syncRequest: true },
        businessId,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Failed to force sync:', error);
    }
  }
}

export const realtimeService = new RealtimeService();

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