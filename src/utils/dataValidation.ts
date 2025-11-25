import { User, TemperatureLog, CourseProgress, Certificate } from '../types';

// Data validation utilities for live data
export class DataValidator {
  static validateUser(userData: any): User | null {
    try {
      if (!userData || typeof userData !== 'object') return null;
      
      const user: User = {
        id: userData.id || '',
        name: userData.fullName || userData.name || '',
        email: userData.email || '',
        role: userData.role || 'employee',
        company: userData.businessName || userData.company || '',
        businessId: userData.businessId || ''
      };
      
      // Validate required fields
      if (!user.id || !user.name || !user.email) {
        console.warn('Invalid user data - missing required fields:', user);
        return null;
      }
      
      return user;
    } catch (error) {
      console.error('Error validating user data:', error);
      return null;
    }
  }

  static validateTemperatureLog(logData: any): TemperatureLog | null {
    try {
      if (!logData || typeof logData !== 'object') return null;
      
      const log: TemperatureLog = {
        id: logData.id || '',
        userId: logData.userId || '',
        userName: logData.userName || '',
        businessId: logData.businessId || '',
        date: new Date(logData.date || Date.now()),
        zone: logData.zone || '',
        equipmentType: logData.equipmentType || 'fridge',
        temperature: parseFloat(logData.temperature) || 0,
        isCompliant: Boolean(logData.isCompliant),
        action: logData.action || 'none',
        notes: logData.notes || ''
      };
      
      // Validate required fields
      if (!log.id || !log.userId || !log.zone) {
        console.warn('Invalid temperature log data - missing required fields:', log);
        return null;
      }
      
      return log;
    } catch (error) {
      console.error('Error validating temperature log data:', error);
      return null;
    }
  }

  static validateTemperatureLogs(logsData: any[]): TemperatureLog[] {
    if (!Array.isArray(logsData)) return [];
    
    return logsData
      .map(log => this.validateTemperatureLog(log))
      .filter((log): log is TemperatureLog => log !== null)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  static validateCourseProgress(progressData: any[]): CourseProgress[] {
    if (!Array.isArray(progressData)) return [];
    
    return progressData
      .map(progress => {
        try {
          return {
            moduleId: progress.moduleId || '',
            completed: Boolean(progress.completed),
            quizScores: Array.isArray(progress.quizScores) ? progress.quizScores : [],
            completedAt: progress.completedAt ? new Date(progress.completedAt) : undefined
          };
        } catch (error) {
          console.error('Error validating course progress:', error);
          return null;
        }
      })
      .filter((progress): progress is CourseProgress => progress !== null);
  }

  static validateCertificates(certificatesData: any[]): Certificate[] {
    if (!Array.isArray(certificatesData)) return [];
    
    return certificatesData
      .map(cert => {
        try {
          return {
            id: cert.id || '',
            userId: cert.userId || '',
            userName: cert.userName || '',
            businessName: cert.businessName || '',
            certificateNumber: cert.certificateNumber || '',
            level: cert.level || 1,
            issueDate: new Date(cert.issueDate || Date.now()),
            expiryDate: new Date(cert.expiryDate || Date.now() + 365 * 24 * 60 * 60 * 1000), // Default 1 year expiry
            completedModules: cert.completedModules || [],
            averageScore: cert.averageScore || 0
          };
        } catch (error) {
          console.error('Error validating certificate:', error);
          return null;
        }
      })
      .filter((cert): cert is Certificate => cert !== null);
  }

  static createEmptyProgress(): CourseProgress[] {
    return [
      { moduleId: 'module1', completed: false, quizScores: [] },
      { moduleId: 'module2', completed: false, quizScores: [] },
      { moduleId: 'module3', completed: false, quizScores: [] },
      { moduleId: 'module4', completed: false, quizScores: [] },
      { moduleId: 'module5', completed: false, quizScores: [] },
      { moduleId: 'module6', completed: false, quizScores: [] }
    ];
  }

  static safeApiCall<T>(apiCall: () => Promise<T>, fallbackValue: T): Promise<T> {
    return apiCall().catch(error => {
      console.error('API call failed, using fallback value:', error);
      return fallbackValue;
    });
  }
}

// Error handler for API responses
export function handleApiError(error: any, context: string): string {
  console.error(`${context} error:`, error);
  
  if (error?.message) {
    return error.message;
  }
  
  if (typeof error === 'string') {
    return error;
  }
  
  return `An error occurred in ${context}. Please try again.`;
}

// Loading states manager
export class LoadingManager {
  private loadingStates: Map<string, boolean> = new Map();
  private callbacks: Map<string, (() => void)[]> = new Map();

  setLoading(key: string, isLoading: boolean) {
    this.loadingStates.set(key, isLoading);
    
    // Call all callbacks for this key
    const callbacks = this.callbacks.get(key) || [];
    callbacks.forEach(callback => callback());
  }

  isLoading(key: string): boolean {
    return this.loadingStates.get(key) || false;
  }

  onLoadingChange(key: string, callback: () => void) {
    const existing = this.callbacks.get(key) || [];
    this.callbacks.set(key, [...existing, callback]);
  }

  removeCallback(key: string, callback: () => void) {
    const existing = this.callbacks.get(key) || [];
    this.callbacks.set(key, existing.filter(cb => cb !== callback));
  }

  isAnyLoading(...keys: string[]): boolean {
    return keys.some(key => this.isLoading(key));
  }
}

export const loadingManager = new LoadingManager();