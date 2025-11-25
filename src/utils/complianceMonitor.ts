import { TemperatureLog, User as AppUser } from '../types';
import { Notification, createComplianceAlert, createTrainingReminder, createTemperatureWarning } from '../components/NotificationSystem';
import { realtimeService, createComplianceAlertEvent } from './realtimeService';

interface ComplianceRule {
  id: string;
  name: string;
  description: string;
  type: 'temperature' | 'training' | 'documentation' | 'hygiene';
  severity: 'low' | 'medium' | 'high' | 'critical';
  checkInterval: number; // in minutes
  enabled: boolean;
}

interface ComplianceCheck {
  ruleId: string;
  passed: boolean;
  message: string;
  data?: any;
  timestamp: Date;
}

class ComplianceMonitor {
  private rules: ComplianceRule[] = [
    {
      id: 'temp_out_of_range',
      name: 'Temperature Out of Range',
      description: 'Alert when temperature readings are outside safe limits',
      type: 'temperature',
      severity: 'critical',
      checkInterval: 1, // Check every minute
      enabled: true
    },
    {
      id: 'missing_temp_logs',
      name: 'Missing Temperature Logs',
      description: 'Alert when no temperature readings in 4+ hours',
      type: 'temperature',
      severity: 'high',
      checkInterval: 60, // Check every hour
      enabled: true
    },
    {
      id: 'training_overdue',
      name: 'Training Overdue',
      description: 'Alert when staff training is overdue',
      type: 'training',
      severity: 'medium',
      checkInterval: 1440, // Check daily
      enabled: true
    },
    {
      id: 'certificate_expiry',
      name: 'Certificate Expiring',
      description: 'Alert when certificates are near expiry',
      type: 'training',
      severity: 'medium',
      checkInterval: 1440, // Check daily
      enabled: true
    },
    {
      id: 'repeated_violations',
      name: 'Repeated Violations',
      description: 'Alert when multiple violations occur in short time',
      type: 'temperature',
      severity: 'critical',
      checkInterval: 30, // Check every 30 minutes
      enabled: true
    }
  ];

  private checkIntervals: Map<string, NodeJS.Timeout> = new Map();
  private violationHistory: Map<string, Date[]> = new Map();
  private onNotificationCallback?: (notification: Notification) => void;

  initialize(onNotification: (notification: Notification) => void) {
    this.onNotificationCallback = onNotification;
    this.startMonitoring();
    console.log('Compliance monitor initialized');
  }

  private startMonitoring() {
    this.rules.forEach(rule => {
      if (rule.enabled) {
        const interval = setInterval(() => {
          this.executeRule(rule);
        }, rule.checkInterval * 60 * 1000); // Convert minutes to milliseconds
        
        this.checkIntervals.set(rule.id, interval);
        console.log(`Started monitoring rule: ${rule.name}`);
      }
    });
  }

  private async executeRule(rule: ComplianceRule) {
    try {
      let check: ComplianceCheck;

      switch (rule.id) {
        case 'temp_out_of_range':
          check = await this.checkTemperatureRange();
          break;
        case 'missing_temp_logs':
          check = await this.checkMissingTemperatureLogs();
          break;
        case 'training_overdue':
          check = await this.checkTrainingOverdue();
          break;
        case 'certificate_expiry':
          check = await this.checkCertificateExpiry();
          break;
        case 'repeated_violations':
          check = await this.checkRepeatedViolations();
          break;
        default:
          return;
      }

      if (!check.passed) {
        await this.handleViolation(rule, check);
      }

    } catch (error) {
      console.error(`Error executing compliance rule ${rule.id}:`, error);
    }
  }

  private async checkTemperatureRange(): Promise<ComplianceCheck> {
    // This would check the latest temperature logs from the database
    // For now, we'll simulate the check
    const recentLogs = this.getRecentTemperatureLogs();
    
    const outOfRangeLogs = recentLogs.filter(log => !log.isCompliant);
    
    if (outOfRangeLogs.length > 0) {
      const latestViolation = outOfRangeLogs[0];
      return {
        ruleId: 'temp_out_of_range',
        passed: false,
        message: `Temperature ${latestViolation.temperature}°C in ${latestViolation.zone} (${latestViolation.equipmentType}) is out of safe range`,
        data: latestViolation,
        timestamp: new Date()
      };
    }

    return {
      ruleId: 'temp_out_of_range',
      passed: true,
      message: 'All temperatures within safe range',
      timestamp: new Date()
    };
  }

  private async checkMissingTemperatureLogs(): Promise<ComplianceCheck> {
    const recentLogs = this.getRecentTemperatureLogs();
    const fourHoursAgo = new Date(Date.now() - 4 * 60 * 60 * 1000);
    
    const recentLogsCount = recentLogs.filter(log => 
      new Date(log.date) > fourHoursAgo
    ).length;

    if (recentLogsCount === 0) {
      return {
        ruleId: 'missing_temp_logs',
        passed: false,
        message: 'No temperature readings recorded in the last 4 hours. Equipment monitoring may be interrupted.',
        timestamp: new Date()
      };
    }

    return {
      ruleId: 'missing_temp_logs',
      passed: true,
      message: `${recentLogsCount} temperature readings in last 4 hours`,
      timestamp: new Date()
    };
  }

  private async checkTrainingOverdue(): Promise<ComplianceCheck> {
    // This would check training completion status from the database
    // For now, we'll simulate overdue training
    const overdueTraining = Math.random() > 0.8; // 20% chance of overdue training
    
    if (overdueTraining) {
      return {
        ruleId: 'training_overdue',
        passed: false,
        message: 'Some staff members have overdue HACCP training. Please ensure all staff complete required modules.',
        timestamp: new Date()
      };
    }

    return {
      ruleId: 'training_overdue',
      passed: true,
      message: 'All staff training up to date',
      timestamp: new Date()
    };
  }

  private async checkCertificateExpiry(): Promise<ComplianceCheck> {
    // This would check certificate expiry dates from the database
    // For now, we'll simulate expiring certificates
    const expiringCertificates = Math.random() > 0.9; // 10% chance of expiring certificates
    
    if (expiringCertificates) {
      return {
        ruleId: 'certificate_expiry',
        passed: false,
        message: 'HACCP certificates will expire within 30 days. Please renew to maintain compliance.',
        timestamp: new Date()
      };
    }

    return {
      ruleId: 'certificate_expiry',
      passed: true,
      message: 'All certificates valid',
      timestamp: new Date()
    };
  }

  private async checkRepeatedViolations(): Promise<ComplianceCheck> {
    const businessId = 'current_business'; // This would come from context
    const violations = this.violationHistory.get(businessId) || [];
    const lastHour = new Date(Date.now() - 60 * 60 * 1000);
    
    const recentViolations = violations.filter(date => date > lastHour);
    
    if (recentViolations.length >= 3) {
      return {
        ruleId: 'repeated_violations',
        passed: false,
        message: `${recentViolations.length} compliance violations in the last hour. Immediate attention required.`,
        data: { violationCount: recentViolations.length },
        timestamp: new Date()
      };
    }

    return {
      ruleId: 'repeated_violations',
      passed: true,
      message: 'No repeated violations detected',
      timestamp: new Date()
    };
  }

  private async handleViolation(rule: ComplianceRule, check: ComplianceCheck) {
    console.log(`Compliance violation detected: ${rule.name} - ${check.message}`);
    
    // Record violation for repeated violation tracking
    const businessId = 'current_business'; // This would come from context
    const violations = this.violationHistory.get(businessId) || [];
    violations.push(new Date());
    // Keep only last 24 hours of violations
    const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recentViolations = violations.filter(date => date > dayAgo);
    this.violationHistory.set(businessId, recentViolations);

    // Create notification based on rule type
    let notification: Notification;

    switch (rule.type) {
      case 'temperature':
        notification = createTemperatureWarning(
          `${rule.name} Alert`,
          check.message,
          check.data
        );
        break;
      case 'training':
        notification = createTrainingReminder(
          `${rule.name} Reminder`,
          check.message,
          check.data
        );
        break;
      default:
        notification = createComplianceAlert(
          `${rule.name} Alert`,
          check.message,
          check.data
        );
    }

    // Set priority based on rule severity
    notification.priority = rule.severity;

    // Send notification
    if (this.onNotificationCallback) {
      this.onNotificationCallback(notification);
    }

    // Broadcast real-time alert
    await realtimeService.broadcast(createComplianceAlertEvent(businessId, {
      ruleId: rule.id,
      ruleName: rule.name,
      severity: rule.severity,
      message: check.message,
      data: check.data,
      timestamp: check.timestamp
    }));

    // Log to console for admin monitoring
    console.warn(`COMPLIANCE ALERT [${rule.severity.toUpperCase()}]: ${check.message}`);
  }

  // Mock function - would fetch from API in real app
  private getRecentTemperatureLogs(): TemperatureLog[] {
    // This would fetch recent temperature logs from the API
    // For now, return mock data
    return [];
  }

  // Public methods for manual checks
  async runManualCheck(ruleId: string): Promise<ComplianceCheck | null> {
    const rule = this.rules.find(r => r.id === ruleId);
    if (!rule) return null;

    return await this.executeRule(rule).then(() => null); // executeRule handles the check internally
  }

  getRules(): ComplianceRule[] {
    return [...this.rules];
  }

  updateRule(ruleId: string, updates: Partial<ComplianceRule>) {
    const ruleIndex = this.rules.findIndex(r => r.id === ruleId);
    if (ruleIndex >= 0) {
      this.rules[ruleIndex] = { ...this.rules[ruleIndex], ...updates };
      
      // Restart monitoring if rule was enabled/disabled
      if ('enabled' in updates) {
        this.stopRuleMonitoring(ruleId);
        if (updates.enabled) {
          this.startRuleMonitoring(this.rules[ruleIndex]);
        }
      }
    }
  }

  private startRuleMonitoring(rule: ComplianceRule) {
    if (rule.enabled && !this.checkIntervals.has(rule.id)) {
      const interval = setInterval(() => {
        this.executeRule(rule);
      }, rule.checkInterval * 60 * 1000);
      
      this.checkIntervals.set(rule.id, interval);
      console.log(`Started monitoring rule: ${rule.name}`);
    }
  }

  private stopRuleMonitoring(ruleId: string) {
    const interval = this.checkIntervals.get(ruleId);
    if (interval) {
      clearInterval(interval);
      this.checkIntervals.delete(ruleId);
      console.log(`Stopped monitoring rule: ${ruleId}`);
    }
  }

  shutdown() {
    for (const interval of this.checkIntervals.values()) {
      clearInterval(interval);
    }
    this.checkIntervals.clear();
    console.log('Compliance monitor shut down');
  }
}

export const complianceMonitor = new ComplianceMonitor();

// Utility functions for compliance checking
export const isTemperatureCompliant = (temperature: number, equipmentType: string): boolean => {
  switch (equipmentType) {
    case 'fridge':
      return temperature >= 0 && temperature <= 5;
    case 'freezer':
      return temperature <= -18;
    case 'hot_hold':
      return temperature >= 63;
    case 'cold_hold':
      return temperature <= 8;
    default:
      return true; // Unknown equipment type, assume compliant
  }
};

export const getComplianceStatus = (violations: number, total: number): 'excellent' | 'good' | 'needs_improvement' | 'critical' => {
  if (total === 0) return 'excellent';
  
  const complianceRate = ((total - violations) / total) * 100;
  
  if (complianceRate >= 95) return 'excellent';
  if (complianceRate >= 85) return 'good';
  if (complianceRate >= 70) return 'needs_improvement';
  return 'critical';
};