import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { 
  Users, 
  Building2, 
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  X,
  MapPin,
  Settings,
  ChevronRight,
  Plus
} from 'lucide-react';
import { projectId } from '../utils/supabase/info';
import { ComprehensiveBillingDashboard } from './ComprehensiveBillingDashboard';
import { BusinessDetailView } from './BusinessDetailView';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'employee' | 'manager' | 'admin' | 'business-admin' | 'super-admin';
  company?: string;
  businessId?: string;
}

interface Employee {
  id: string;
  name: string;
  fullName?: string;
  email: string;
  role: string;
  businessId: string;
  businessName: string;
  trainingProgress: {
    level1: { completed: number; total: number; percentage: number };
    level2: { completed: number; total: number; percentage: number };
    level3: { completed: number; total: number; percentage: number };
  };
  lastLogin: string;
  createdAt: string;
}

interface Business {
  id: string;
  name: string;
  type: string;
  ownerId: string;
  createdAt: string;
  subscription: {
    level: number;
    status: string;
    trialEndsAt?: string;
  };
}

interface ImprovedAdminDashboardProps {
  user: User;
  onNavigate: (view: string) => void;
}

export function ImprovedAdminDashboardV2({ user, onNavigate }: ImprovedAdminDashboardProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedBusiness, setSelectedBusiness] = useState<Business | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Data states
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [businesses, setBusinesses] = useState<Business[]>([]);

  // API helper function with improved error handling
  const makeRequest = async (endpoint: string, options: RequestInit = {}) => {
    const accessToken = localStorage.getItem('haccp_access_token');
    
    if (!accessToken) {
      throw new Error('Authentication required. Please log out and log back in.');
    }

    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`,
      ...options.headers,
    };

    console.log(`Making admin request to ${endpoint}`, {
      method: options.method || 'GET',
      body: options.body ? JSON.parse(options.body as string) : undefined
    });

    const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-5325782b${endpoint}`, {
      ...options,
      headers,
    });

    const responseData = await response.json().catch(() => ({ error: 'Invalid response format' }));
    
    if (!response.ok) {
      console.error(`Admin API request failed: ${endpoint}`, {
        status: response.status,
        statusText: response.statusText,
        error: responseData
      });
      throw new Error(responseData.error || `HTTP ${response.status}: ${response.statusText}`);
    }

    console.log(`Admin API request succeeded: ${endpoint}`, responseData);
    return responseData;
  };

  // Load initial data
  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      await Promise.all([
        loadEmployees(),
        loadBusinesses()
      ]);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      setError(`Failed to load dashboard data: ${error}`);
    } finally {
      setIsLoading(false);
    }
  };

  const loadEmployees = async () => {
    try {
      const response = await makeRequest('/admin/employees');
      console.log('Raw employees response:', response);
      setEmployees(response.employees || []);
    } catch (error) {
      console.error('Error loading employees:', error);
      throw new Error(`Failed to load employees: ${error}`);
    }
  };

  const loadBusinesses = async () => {
    try {
      const response = await makeRequest('/admin/businesses');
      console.log('Raw businesses response:', response);
      setBusinesses(response.businesses || []);
    } catch (error) {
      console.error('Error loading businesses:', error);
      throw new Error(`Failed to load businesses: ${error}`);
    }
  };

  const getBusinessStats = (business: Business) => {
    const businessEmployees = employees.filter(emp => emp.businessId === business.id);
    const haccpZones = localStorage.getItem(`haccp_zones_${business.id}`) ? 
      JSON.parse(localStorage.getItem(`haccp_zones_${business.id}`) || '[]').length : 0;
    
    return {
      employeeCount: businessEmployees.length,
      haccpZones,
      avgTrainingProgress: businessEmployees.length > 0 ? 
        Math.round(businessEmployees.reduce((acc, emp) => 
          acc + (emp.trainingProgress.level1.percentage + emp.trainingProgress.level2.percentage + emp.trainingProgress.level3.percentage) / 3, 0
        ) / businessEmployees.length) : 0
    };
  };

  // Calculate stats
  const totalEmployees = employees.length;
  const totalBusinesses = businesses.length;
  const totalHACCPZones = businesses.reduce((total, business) => {
    const zones = localStorage.getItem(`haccp_zones_${business.id}`);
    return total + (zones ? JSON.parse(zones).length : 0);
  }, 0);

  // If a business is selected, show the detail view
  if (selectedBusiness) {
    return (
      <BusinessDetailView 
        business={selectedBusiness}
        user={user}
        onBack={() => setSelectedBusiness(null)}
        onUpdateBusiness={(updatedBusiness) => {
          setBusinesses(prev => prev.map(b => b.id === updatedBusiness.id ? updatedBusiness : b));
          setSelectedBusiness(updatedBusiness);
        }}
      />
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 space-y-6">
      {/* Error and Success Messages */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          <div className="flex justify-between items-start">
            <div className="flex items-start space-x-2">
              <AlertCircle className="h-5 w-5 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium">Error</p>
                <p className="text-sm">{error}</p>
              </div>
            </div>
            <button onClick={() => setError(null)} className="text-red-700 hover:text-red-900">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {successMessage && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
          <div className="flex justify-between items-start">
            <div className="flex items-start space-x-2">
              <CheckCircle2 className="h-5 w-5 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium">Success</p>
                <p className="text-sm">{successMessage}</p>
              </div>
            </div>
            <button onClick={() => setSuccessMessage(null)} className="text-green-700 hover:text-green-900">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="businesses">Businesses ({totalBusinesses})</TabsTrigger>
          <TabsTrigger value="accounts">Accounts & Billing</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-green-800">HACCP+ System Status</h3>
                  <p className="text-green-700">All systems operational • Last updated: {new Date().toLocaleTimeString()}</p>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-sm text-green-700">Live Monitoring</span>
                  </div>
                  <Button 
                    onClick={loadDashboardData} 
                    variant="outline" 
                    size="sm" 
                    className="border-green-600 text-green-600"
                    disabled={isLoading}
                  >
                    <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                    {isLoading ? 'Loading...' : 'Refresh'}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Businesses</CardTitle>
                <Building2 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalBusinesses}</div>
                <p className="text-xs text-muted-foreground">
                  Active on platform
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Employees</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalEmployees}</div>
                <p className="text-xs text-muted-foreground">
                  Across all businesses
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">HACCP Zones</CardTitle>
                <MapPin className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalHACCPZones}</div>
                <p className="text-xs text-muted-foreground">
                  Monitoring points
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow border-green-200 bg-green-50">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-green-700">System Health</CardTitle>
                <CheckCircle2 className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">Excellent</div>
                <p className="text-xs text-green-700">All systems operational</p>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Common administrative tasks</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-4">
                <Button 
                  variant="outline" 
                  className="h-auto p-4 flex flex-col items-center space-y-2"
                  onClick={() => setActiveTab('businesses')}
                >
                  <Building2 className="h-6 w-6 text-green-600" />
                  <span className="font-medium">Manage Businesses</span>
                  <span className="text-xs text-muted-foreground">View and configure businesses</span>
                </Button>
                
                <Button 
                  variant="outline" 
                  className="h-auto p-4 flex flex-col items-center space-y-2"
                  onClick={() => setActiveTab('accounts')}
                >
                  <Settings className="h-6 w-6 text-blue-600" />
                  <span className="font-medium">Billing & Accounts</span>
                  <span className="text-xs text-muted-foreground">Manage subscriptions</span>
                </Button>
                
                <Button 
                  variant="outline" 
                  className="h-auto p-4 flex flex-col items-center space-y-2"
                  onClick={loadDashboardData}
                  disabled={isLoading}
                >
                  <RefreshCw className={`h-6 w-6 text-purple-600 ${isLoading ? 'animate-spin' : ''}`} />
                  <span className="font-medium">Refresh Data</span>
                  <span className="text-xs text-muted-foreground">Update all statistics</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Businesses Tab */}
        <TabsContent value="businesses" className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-semibold">Business Management</h3>
              <p className="text-muted-foreground">
                Manage businesses, their employees, and HACCP zones ({businesses.length} businesses)
              </p>
            </div>
            <Button className="bg-green-600 hover:bg-green-700">
              <Plus className="h-4 w-4 mr-2" />
              Add New Business
            </Button>
          </div>

          {businesses.length === 0 ? (
            <Card className="border-dashed border-2">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Building2 className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Businesses Found</h3>
                <p className="text-muted-foreground text-center mb-4">
                  Get started by adding your first business to the HACCP+ platform
                </p>
                <Button className="bg-green-600 hover:bg-green-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Add First Business
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {businesses.map((business) => {
                const stats = getBusinessStats(business);
                return (
                  <Card key={business.id} className="hover:shadow-lg transition-shadow cursor-pointer">
                    <CardContent className="pt-6">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-3">
                            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                              <Building2 className="h-6 w-6 text-green-600" />
                            </div>
                            <div>
                              <h4 className="text-lg font-semibold">{business.name}</h4>
                              <p className="text-sm text-muted-foreground">{business.type}</p>
                            </div>
                            <div className="flex space-x-2">
                              <Button 
                                variant="outline"
                                size="sm"
                                onClick={() => setSelectedBusiness(business)}
                                className="flex items-center space-x-1"
                              >
                                <span>Manage</span>
                                <ChevronRight className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                          
                          <div className="grid md:grid-cols-4 gap-4 text-sm">
                            <div className="bg-blue-50 p-3 rounded-lg">
                              <div className="flex items-center space-x-2 mb-1">
                                <Users className="h-4 w-4 text-blue-600" />
                                <span className="font-medium text-blue-800">Employees</span>
                              </div>
                              <p className="text-xl font-bold text-blue-600">{stats.employeeCount}</p>
                            </div>
                            
                            <div className="bg-green-50 p-3 rounded-lg">
                              <div className="flex items-center space-x-2 mb-1">
                                <MapPin className="h-4 w-4 text-green-600" />
                                <span className="font-medium text-green-800">HACCP Zones</span>
                              </div>
                              <p className="text-xl font-bold text-green-600">{stats.haccpZones}</p>
                            </div>
                            
                            <div className="bg-purple-50 p-3 rounded-lg">
                              <div className="flex items-center space-x-2 mb-1">
                                <Settings className="h-4 w-4 text-purple-600" />
                                <span className="font-medium text-purple-800">Subscription</span>
                              </div>
                              <p className="text-xl font-bold text-purple-600">Level {business.subscription.level}</p>
                            </div>
                            
                            <div className="bg-orange-50 p-3 rounded-lg">
                              <div className="flex items-center space-x-2 mb-1">
                                <CheckCircle2 className="h-4 w-4 text-orange-600" />
                                <span className="font-medium text-orange-800">Training</span>
                              </div>
                              <p className="text-xl font-bold text-orange-600">{stats.avgTrainingProgress}%</p>
                            </div>
                          </div>
                          
                          <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                            <span>Created {new Date(business.createdAt).toLocaleDateString()}</span>
                            <span>Status: {business.subscription.status}</span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* Accounts Tab */}
        <TabsContent value="accounts">
          <ComprehensiveBillingDashboard 
            user={user}
            employees={employees}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}