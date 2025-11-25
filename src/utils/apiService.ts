import { projectId, publicAnonKey } from './supabase/info';

const API_BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-5325782b`;

export interface ApiResponse<T = any> {
  success?: boolean;
  error?: string;
  message?: string;
  data?: T;
  [key: string]: any;
}

class ApiService {
  private getAuthHeaders(accessToken?: string): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    if (accessToken) {
      headers['Authorization'] = `Bearer ${accessToken}`;
    } else {
      headers['Authorization'] = `Bearer ${publicAnonKey}`;
    }

    return headers;
  }

  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {},
    accessToken?: string
  ): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers: {
          ...this.getAuthHeaders(accessToken),
          ...options.headers,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        console.error(`API Error (${response.status}):`, data);
        return { error: data.error || `Request failed with status ${response.status}` };
      }

      return data;
    } catch (error) {
      console.error('API Request failed:', error);
      return { error: 'Network error occurred' };
    }
  }

  // Auth endpoints
  async register(userData: {
    email: string;
    password: string;
    fullName: string;
    businessName: string;
    businessType?: string;
  }): Promise<ApiResponse> {
    return this.makeRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async login(credentials: { email: string; password: string }): Promise<ApiResponse> {
    return this.makeRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  }

  async resetPassword(email: string): Promise<ApiResponse> {
    return this.makeRequest('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  async validateSession(accessToken: string): Promise<ApiResponse> {
    return this.makeRequest('/auth/validate', { method: 'GET' }, accessToken);
  }

  // User endpoints
  async getUserProfile(accessToken: string): Promise<ApiResponse> {
    return this.makeRequest('/user/profile', { method: 'GET' }, accessToken);
  }

  // Business endpoints
  async getBusinessDetails(businessId: string, accessToken: string): Promise<ApiResponse> {
    return this.makeRequest(`/business/${businessId}`, { method: 'GET' }, accessToken);
  }

  async updateBusiness(businessId: string, updates: any, accessToken: string): Promise<ApiResponse> {
    return this.makeRequest(`/business/${businessId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    }, accessToken);
  }

  // Temperature logging endpoints
  async logTemperature(logData: {
    zone: string;
    equipmentType: string;
    temperature: number;
    notes?: string;
  }, accessToken: string): Promise<ApiResponse> {
    return this.makeRequest('/temperature-logs', {
      method: 'POST',
      body: JSON.stringify(logData),
    }, accessToken);
  }

  async getTemperatureLogs(businessId: string, accessToken: string): Promise<ApiResponse> {
    return this.makeRequest(`/temperature-logs/${businessId}`, { method: 'GET' }, accessToken);
  }

  // Training endpoints
  async updateTrainingProgress(progressData: {
    level: string;
    moduleId: string;
    completed: boolean;
    quizScore?: number;
  }, accessToken: string): Promise<ApiResponse> {
    return this.makeRequest('/training/progress', {
      method: 'POST',
      body: JSON.stringify(progressData),
    }, accessToken);
  }

  // Cleaning products endpoints
  async getCleaningProducts(accessToken: string): Promise<ApiResponse> {
    return this.makeRequest('/cleaning-products', { method: 'GET' }, accessToken);
  }

  async createCleaningOrder(orderData: {
    products: { productId: string; quantity: number }[];
    deliveryAddress?: string;
    notes?: string;
  }, accessToken: string): Promise<ApiResponse> {
    return this.makeRequest('/cleaning-orders', {
      method: 'POST',
      body: JSON.stringify(orderData),
    }, accessToken);
  }

  async getCleaningOrders(businessId: string, accessToken: string): Promise<ApiResponse> {
    return this.makeRequest(`/cleaning-orders/${businessId}`, { method: 'GET' }, accessToken);
  }

  // Admin endpoints
  async getAdminDashboardData(accessToken: string): Promise<ApiResponse> {
    return this.makeRequest('/admin/dashboard-data', { method: 'GET' }, accessToken);
  }

  async getAllTemperatureLogs(accessToken: string): Promise<ApiResponse> {
    return this.makeRequest('/admin/temperature-logs', { method: 'GET' }, accessToken);
  }

  async getAllProgressLogs(accessToken: string): Promise<ApiResponse> {
    return this.makeRequest('/admin/progress-logs', { method: 'GET' }, accessToken);
  }

  async getAllCleaningOrders(accessToken: string): Promise<ApiResponse> {
    return this.makeRequest('/admin/cleaning-orders', { method: 'GET' }, accessToken);
  }

  // Health check
  async healthCheck(): Promise<ApiResponse> {
    return this.makeRequest('/health', { method: 'GET' });
  }
}

export const apiService = new ApiService();