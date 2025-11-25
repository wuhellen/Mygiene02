import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { 
  Users, 
  Building2, 
  Plus,
  RefreshCw,
  Bell,
  CheckCircle2,
  AlertCircle,
  X
} from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { InteractiveEmployeesTable } from './InteractiveEmployeesTable';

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

export function ImprovedAdminDashboard({ user, onNavigate }: ImprovedAdminDashboardProps) {
  const [activeTab, setActiveTab] = useState('employees');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Data states
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [businesses, setBusinesses] = useState<Business[]>([]);

  // Form states with validation
  const [newEmployee, setNewEmployee] = useState({
    name: '',
    email: '',
    role: 'employee' as const,
    businessId: ''
  });
  
  const [formErrors, setFormErrors] = useState({
    name: '',
    email: '',
    businessId: ''
  });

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

  // Form validation
  const validateForm = () => {
    const errors = { name: '', email: '', businessId: '' };
    let isValid = true;

    // Validate name
    if (!newEmployee.name.trim()) {
      errors.name = 'Full name is required';
      isValid = false;
    } else if (newEmployee.name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters';
      isValid = false;
    }

    // Validate email
    if (!newEmployee.email.trim()) {
      errors.email = 'Email is required';
      isValid = false;
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(newEmployee.email.trim())) {
        errors.email = 'Please enter a valid email address';
        isValid = false;
      }
    }

    // Validate business selection
    if (!newEmployee.businessId) {
      errors.businessId = 'Please select a business';
      isValid = false;
    }

    setFormErrors(errors);
    return isValid;
  };

  const addEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Clear previous errors
    setError(null);
    setSuccessMessage(null);
    
    // Validate form
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      console.log('Submitting employee invitation:', newEmployee);
      
      const response = await makeRequest('/admin/employees', {
        method: 'POST',
        body: JSON.stringify({
          name: newEmployee.name.trim(),
          email: newEmployee.email.trim().toLowerCase(),
          role: newEmployee.role,
          businessId: newEmployee.businessId
        })
      });
      
      console.log('Employee creation response:', response);
      
      if (response.success) {
        setSuccessMessage(
          `Employee invitation sent successfully to ${newEmployee.email}! ` +
          `They will receive an email with setup instructions.`
        );
        
        // Reset form
        setNewEmployee({ 
          name: '', 
          email: '', 
          role: 'employee', 
          businessId: '' 
        });
        setFormErrors({ name: '', email: '', businessId: '' });
        
        // Close dialog
        setIsDialogOpen(false);
        
        // Reload employee list
        await loadEmployees();
      } else {
        setError(response.error || 'Failed to send employee invitation');
      }
    } catch (error) {
      console.error('Add employee error:', error);
      setError(`Failed to add employee: ${error}`);
    } finally {
      setIsLoading(false);
    }
  };

  // Reset form when dialog closes
  const handleDialogOpenChange = (open: boolean) => {
    setIsDialogOpen(open);
    if (!open) {
      // Reset form when dialog closes
      setNewEmployee({ name: '', email: '', role: 'employee', businessId: '' });
      setFormErrors({ name: '', email: '', businessId: '' });
    }
  };

  // Calculate stats
  const totalEmployees = employees.length;
  const totalBusinesses = businesses.length;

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
          <TabsTrigger value="employees">Employees</TabsTrigger>
          <TabsTrigger value="businesses">Businesses</TabsTrigger>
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

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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
                <CardTitle className="text-sm font-medium">Businesses</CardTitle>
                <Building2 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalBusinesses}</div>
                <p className="text-xs text-muted-foreground">
                  Active platforms
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow border-green-200 bg-green-50">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-green-700">System Status</CardTitle>
                <CheckCircle2 className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">Healthy</div>
                <p className="text-xs text-green-700">All systems operational</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Employees Tab */}
        <TabsContent value="employees" className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-semibold">Employee Management</h3>
              <p className="text-muted-foreground">
                Manage employee accounts and training progress ({employees.length} employees)
              </p>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={handleDialogOpenChange}>
              <DialogTrigger asChild>
                <Button 
                  size="sm" 
                  className="bg-green-600 hover:bg-green-700"
                  disabled={businesses.length === 0}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Invite Employee
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Invite New Employee</DialogTitle>
                  <DialogDescription>
                    Send a passwordless invitation email to a new employee to join HACCP+
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={addEmployee} className="space-y-4">
                  <div>
                    <Label htmlFor="emp-name">Full Name *</Label>
                    <Input
                      id="emp-name"
                      value={newEmployee.name}
                      onChange={(e) => {
                        setNewEmployee({...newEmployee, name: e.target.value});
                        if (formErrors.name) setFormErrors({...formErrors, name: ''});
                      }}
                      placeholder="Enter employee's full name"
                      className={formErrors.name ? 'border-red-500' : ''}
                    />
                    {formErrors.name && (
                      <p className="text-sm text-red-600 mt-1">{formErrors.name}</p>
                    )}
                  </div>
                  
                  <div>
                    <Label htmlFor="emp-email">Email Address *</Label>
                    <Input
                      id="emp-email"
                      type="email"
                      value={newEmployee.email}
                      onChange={(e) => {
                        setNewEmployee({...newEmployee, email: e.target.value});
                        if (formErrors.email) setFormErrors({...formErrors, email: ''});
                      }}
                      placeholder="employee@company.com"
                      className={formErrors.email ? 'border-red-500' : ''}
                    />
                    {formErrors.email && (
                      <p className="text-sm text-red-600 mt-1">{formErrors.email}</p>
                    )}
                  </div>
                  
                  <div className="bg-blue-50 border border-blue-200 p-3 rounded-lg">
                    <div className="flex items-start space-x-2">
                      <Bell className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                      <div className="text-sm text-blue-700">
                        <p className="font-medium">Passwordless Invitation</p>
                        <p>The employee will receive an email invitation with a secure link to create their account and set their own password.</p>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="emp-role">Role</Label>
                    <Select 
                      value={newEmployee.role} 
                      onValueChange={(value: any) => setNewEmployee({...newEmployee, role: value})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="employee">Employee</SelectItem>
                        <SelectItem value="manager">Manager</SelectItem>
                        <SelectItem value="business-admin">Business Admin</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor="emp-business">Business *</Label>
                    <Select 
                      value={newEmployee.businessId} 
                      onValueChange={(value) => {
                        setNewEmployee({...newEmployee, businessId: value});
                        if (formErrors.businessId) setFormErrors({...formErrors, businessId: ''});
                      }}
                    >
                      <SelectTrigger className={formErrors.businessId ? 'border-red-500' : ''}>
                        <SelectValue placeholder="Select a business" />
                      </SelectTrigger>
                      <SelectContent>
                        {businesses.map((business) => (
                          <SelectItem key={business.id} value={business.id}>
                            {business.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {formErrors.businessId && (
                      <p className="text-sm text-red-600 mt-1">{formErrors.businessId}</p>
                    )}
                  </div>
                  
                  <div className="flex justify-end space-x-2">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => handleDialogOpenChange(false)}
                      disabled={isLoading}
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      className="bg-green-600 hover:bg-green-700" 
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <>
                          <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                          Sending Invitation...
                        </>
                      ) : (
                        <>
                          <Bell className="h-4 w-4 mr-2" />
                          Send Invitation
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <InteractiveEmployeesTable employees={employees} />
        </TabsContent>

        {/* Businesses Tab */}
        <TabsContent value="businesses">
          <Card>
            <CardHeader>
              <CardTitle>Business Management</CardTitle>
              <CardDescription>Manage businesses using the platform</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <p className="text-muted-foreground">Found {businesses.length} businesses:</p>
                {businesses.length > 0 ? (
                  <div className="space-y-2">
                    {businesses.map((business) => (
                      <div key={business.id} className="p-3 border rounded-lg">
                        <h4 className="font-medium">{business.name}</h4>
                        <p className="text-sm text-muted-foreground">
                          Type: {business.type} • Status: {business.subscription.status}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground">No businesses found.</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

      </Tabs>
    </div>
  );
}