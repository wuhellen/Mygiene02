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
  CheckCircle2
} from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { SimpleEmployeesTabContent } from './SimpleEmployeesTabContent';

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

interface WorkingAdminDashboardProps {
  user: User;
  onNavigate: (view: string) => void;
}

export function WorkingAdminDashboard({ user, onNavigate }: WorkingAdminDashboardProps) {
  const [activeTab, setActiveTab] = useState('employees');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Data states
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [businesses, setBusinesses] = useState<Business[]>([]);

  // Form states
  const [newEmployee, setNewEmployee] = useState({
    name: '',
    email: '',
    role: 'employee' as const,
    businessId: ''
  });

  // API helper function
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

    console.log(`Making admin request to ${endpoint}`);

    const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-5325782b${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Unknown error occurred' }));
      throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
    }

    return response.json();
  };

  // Load initial data
  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setIsLoading(true);
    try {
      await Promise.all([
        loadEmployees(),
        loadBusinesses()
      ]);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      setError('Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  const loadEmployees = async () => {
    try {
      const response = await makeRequest('/admin/employees');
      console.log('Raw employees response:', response);
      console.log('Employees data:', response.employees);
      if (response.employees && response.employees.length > 0) {
        console.log('First employee example:', response.employees[0]);
        console.log('First employee name field:', response.employees[0].name);
        console.log('First employee fullName field:', response.employees[0].fullName);
      }
      setEmployees(response.employees || []);
    } catch (error) {
      console.error('Error loading employees:', error);
    }
  };

  const loadBusinesses = async () => {
    try {
      const response = await makeRequest('/admin/businesses');
      setBusinesses(response.businesses || []);
    } catch (error) {
      console.error('Error loading businesses:', error);
    }
  };

  const addEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const response = await makeRequest('/admin/employees', {
        method: 'POST',
        body: JSON.stringify(newEmployee)
      });
      
      if (response.success) {
        setSuccessMessage('Employee invitation sent successfully! They will receive an email to complete their account setup.');
        setNewEmployee({ name: '', email: '', role: 'employee', businessId: '' });
        await loadEmployees();
      }
    } catch (error) {
      setError(`Failed to add employee: ${error}`);
    } finally {
      setIsLoading(false);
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
          <div className="flex justify-between items-center">
            <span>{error}</span>
            <button onClick={() => setError(null)} className="text-red-700 hover:text-red-900">×</button>
          </div>
        </div>
      )}

      {successMessage && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
          <div className="flex justify-between items-center">
            <span>{successMessage}</span>
            <button onClick={() => setSuccessMessage(null)} className="text-green-700 hover:text-green-900">×</button>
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
                  >
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Refresh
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
              <p className="text-muted-foreground">Manage employee accounts and training progress ({employees.length} employees)</p>
            </div>
            <Dialog>
              <DialogTrigger asChild>
                <Button size="sm" className="bg-green-600 hover:bg-green-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Invite Employee
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Invite New Employee</DialogTitle>
                  <DialogDescription>Send an invitation email to a new employee to join HACCP+</DialogDescription>
                </DialogHeader>
                <form onSubmit={addEmployee} className="space-y-4">
                  <div>
                    <Label htmlFor="emp-name">Full Name</Label>
                    <Input
                      id="emp-name"
                      value={newEmployee.name}
                      onChange={(e) => setNewEmployee({...newEmployee, name: e.target.value})}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="emp-email">Email</Label>
                    <Input
                      id="emp-email"
                      type="email"
                      value={newEmployee.email}
                      onChange={(e) => setNewEmployee({...newEmployee, email: e.target.value})}
                      required
                    />
                  </div>
                  <div className="bg-blue-50 border border-blue-200 p-3 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <Bell className="h-4 w-4 text-blue-600" />
                      <p className="text-sm text-blue-700">
                        <strong>Passwordless Invitation:</strong> The new employee will receive an email invitation to set up their account and choose their own password.
                      </p>
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="emp-role">Role</Label>
                    <Select value={newEmployee.role} onValueChange={(value: any) => setNewEmployee({...newEmployee, role: value})}>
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
                    <Label htmlFor="emp-business">Business</Label>
                    <Select value={newEmployee.businessId} onValueChange={(value) => setNewEmployee({...newEmployee, businessId: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a business" />
                      </SelectTrigger>
                      <SelectContent>
                        {businesses.map((business) => (
                          <SelectItem key={business.id} value={business.id}>{business.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex justify-end space-x-2">
                    <DialogTrigger asChild>
                      <Button type="button" variant="outline">Cancel</Button>
                    </DialogTrigger>
                    <Button type="submit" className="bg-green-600 hover:bg-green-700" disabled={isLoading}>
                      {isLoading ? 'Sending Invitation...' : 'Send Invitation'}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <SimpleEmployeesTabContent employees={employees} />
        </TabsContent>

        {/* Businesses Tab */}
        <TabsContent value="businesses">
          <Card>
            <CardHeader>
              <CardTitle>Business Management</CardTitle>
              <CardDescription>Manage businesses using the platform</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Business management features coming soon...</p>
            </CardContent>
          </Card>
        </TabsContent>

      </Tabs>
    </div>
  );
}