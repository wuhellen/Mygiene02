import { projectId, publicAnonKey } from './supabase/info';

// API base URL for the HACCP+ server
const API_BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-5325782b`;

// User registration data interface
export interface RegisterData {
  email: string;
  password: string;
  fullName: string;
  businessName: string;
  businessType?: string;
  role?: 'employee' | 'manager' | 'business-admin';
}

// Login data interface
export interface LoginData {
  email: string;
  password: string;
}

// API response interfaces
export interface User {
  id: string;
  email: string;
  fullName: string;
  role: 'employee' | 'manager' | 'business-admin' | 'admin' | 'super-admin';
  businessId: string;
  businessName: string;
  createdAt: string;
  lastLogin: string;
  trainingProgress: {
    level1: { completed: number; total: number; percentage: number };
    level2: { completed: number; total: number; percentage: number };
    level3: { completed: number; total: number; percentage: number };
  };
}

export interface ApiResponse<T = any> {
  success?: boolean;
  error?: string;
  message?: string;
  user?: T;
  accessToken?: string;
}

// Helper function to make authenticated requests
async function makeRequest<T = any>(
  endpoint: string,
  options: RequestInit = {},
  accessToken?: string
): Promise<T> {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  } else {
    headers['Authorization'] = `Bearer ${publicAnonKey}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Unknown error occurred' }));
    throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
  }

  return response.json();
}

// Authentication functions
export async function registerUser(data: RegisterData): Promise<ApiResponse<User>> {
  try {
    console.log('Registering user:', data.email);
    
    const response = await makeRequest<ApiResponse<User>>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });

    console.log('Registration successful:', response);
    return response;
  } catch (error) {
    console.error('Registration error:', error);
    throw error;
  }
}

export async function loginUser(data: LoginData): Promise<ApiResponse<User>> {
  try {
    console.log('Logging in user:', data.email);
    
    const response = await makeRequest<ApiResponse<User>>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });

    console.log('Login successful:', response);
    return response;
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
}

export async function validateSession(accessToken: string): Promise<ApiResponse<User>> {
  try {
    const response = await makeRequest<ApiResponse<User>>('/auth/validate', {
      method: 'GET',
    }, accessToken);

    return response;
  } catch (error) {
    console.error('Session validation error:', error);
    throw error;
  }
}

export async function resetPassword(email: string): Promise<ApiResponse> {
  try {
    const response = await makeRequest<ApiResponse>('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });

    return response;
  } catch (error) {
    console.error('Password reset error:', error);
    throw error;
  }
}

export async function getUserProfile(accessToken: string): Promise<ApiResponse<User>> {
  try {
    const response = await makeRequest<ApiResponse<User>>('/user/profile', {
      method: 'GET',
    }, accessToken);

    return response;
  } catch (error) {
    console.error('Get profile error:', error);
    throw error;
  }
}

// Session management helpers
export function saveUserSession(user: User, accessToken: string): void {
  localStorage.setItem('haccp_user', JSON.stringify(user));
  localStorage.setItem('haccp_access_token', accessToken);
}

export function getUserSession(): { user: User | null; accessToken: string | null } {
  try {
    const userStr = localStorage.getItem('haccp_user');
    const accessToken = localStorage.getItem('haccp_access_token');
    
    if (userStr && accessToken) {
      return {
        user: JSON.parse(userStr),
        accessToken,
      };
    }
  } catch (error) {
    console.error('Error reading user session:', error);
  }
  
  return { user: null, accessToken: null };
}

export function clearUserSession(): void {
  localStorage.removeItem('haccp_user');
  localStorage.removeItem('haccp_access_token');
}

// Business types for registration
export const BUSINESS_TYPES = [
  'restaurant',
  'cafe',
  'hotel',
  'catering',
  'bakery',
  'food-truck',
  'retail-food',
  'manufacturing',
  'other'
] as const;

export type BusinessType = typeof BUSINESS_TYPES[number];