import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from './supabase/info';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: 'employee' | 'manager' | 'admin' | 'super-admin' | 'business-admin';
  businessId: string;
  businessName: string;
  createdAt: string;
  lastLogin: string;
  trainingProgress?: {
    level1: { completed: number; total: number; percentage: number };
    level2: { completed: number; total: number; percentage: number };
    level3: { completed: number; total: number; percentage: number };
  };
}

export interface RegisterData {
  email: string;
  password: string;
  fullName: string;
  businessName: string;
  businessType?: string;
}

export interface LoginData {
  email: string;
  password: string;
}

const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-5325782b`;
const supabase = createClient(
  `https://${projectId}.supabase.co`,
  publicAnonKey
);

class AuthService {
  private accessToken: string | null = null;
  private currentUser: AuthUser | null = null;

  constructor() {
    // Try to restore session from localStorage
    this.accessToken = localStorage.getItem('mygiene_access_token');
    const storedUser = localStorage.getItem('mygiene_current_user');
    if (storedUser) {
      try {
        this.currentUser = JSON.parse(storedUser);
      } catch (error) {
        console.error('Failed to parse stored user:', error);
        localStorage.removeItem('mygiene_current_user');
      }
    }
  }

  private async apiCall(endpoint: string, options: RequestInit = {}) {
    const url = `${API_BASE}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      ...(this.accessToken && { 'Authorization': `Bearer ${this.accessToken}` }),
      ...options.headers,
    };

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`API call failed for ${endpoint}:`, error);
      throw error;
    }
  }

  async register(data: RegisterData): Promise<{ success: boolean; user?: AuthUser; message?: string }> {
    try {
      const result = await this.apiCall('/auth/register', {
        method: 'POST',
        body: JSON.stringify(data),
      });

      if (result.success) {
        return {
          success: true,
          user: result.user,
          message: result.message || 'Registration successful'
        };
      }

      throw new Error(result.error || 'Registration failed');
    } catch (error) {
      console.error('Registration failed:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Registration failed'
      };
    }
  }

  async login(data: LoginData): Promise<{ success: boolean; user?: AuthUser; message?: string }> {
    try {
      const result = await this.apiCall('/auth/login', {
        method: 'POST',
        body: JSON.stringify(data),
      });

      if (result.success && result.user && result.accessToken) {
        this.accessToken = result.accessToken;
        this.currentUser = result.user;

        // Store session
        localStorage.setItem('mygiene_access_token', this.accessToken);
        localStorage.setItem('mygiene_current_user', JSON.stringify(this.currentUser));

        return {
          success: true,
          user: this.currentUser,
          message: 'Login successful'
        };
      }

      throw new Error(result.error || 'Login failed');
    } catch (error) {
      console.error('Login failed:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Login failed'
      };
    }
  }

  async requestPasswordReset(email: string): Promise<{ success: boolean; message: string }> {
    try {
      const result = await this.apiCall('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });

      return {
        success: true,
        message: result.message || 'Password reset email sent'
      };
    } catch (error) {
      console.error('Password reset failed:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Password reset failed'
      };
    }
  }

  async validateSession(): Promise<{ valid: boolean; user?: AuthUser }> {
    if (!this.accessToken) {
      return { valid: false };
    }

    try {
      const result = await this.apiCall('/auth/validate');
      
      if (result.valid && result.user) {
        this.currentUser = result.user;
        localStorage.setItem('mygiene_current_user', JSON.stringify(this.currentUser));
        return { valid: true, user: this.currentUser };
      }

      this.logout();
      return { valid: false };
    } catch (error) {
      console.error('Session validation failed:', error);
      this.logout();
      return { valid: false };
    }
  }

  async logout(): Promise<void> {
    try {
      // Sign out from Supabase
      await supabase.auth.signOut();
    } catch (error) {
      console.error('Supabase logout error:', error);
    }

    // Clear local session
    this.accessToken = null;
    this.currentUser = null;
    localStorage.removeItem('mygiene_access_token');
    localStorage.removeItem('mygiene_current_user');
  }

  getCurrentUser(): AuthUser | null {
    return this.currentUser;
  }

  isAuthenticated(): boolean {
    return this.accessToken !== null && this.currentUser !== null;
  }

  getAccessToken(): string | null {
    return this.accessToken;
  }

  // Frontend helper for Supabase auth operations
  async resetPassword(email: string): Promise<void> {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`
    });

    if (error) {
      throw new Error(error.message);
    }
  }

  async updatePassword(newPassword: string): Promise<void> {
    const { error } = await supabase.auth.updateUser({
      password: newPassword
    });

    if (error) {
      throw new Error(error.message);
    }
  }
}

// Create singleton instance
export const authService = new AuthService();

// React hook for authentication
export const useAuth = () => {
  return {
    user: authService.getCurrentUser(),
    isAuthenticated: authService.isAuthenticated(),
    login: authService.login.bind(authService),
    register: authService.register.bind(authService),
    logout: authService.logout.bind(authService),
    requestPasswordReset: authService.requestPasswordReset.bind(authService),
    validateSession: authService.validateSession.bind(authService),
  };
};