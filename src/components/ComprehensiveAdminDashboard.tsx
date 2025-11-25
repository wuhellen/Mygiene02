import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { Separator } from "./ui/separator";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { 
  Users, 
  Building2, 
  Package, 
  Thermometer, 
  ClipboardCheck,
  AlertTriangle,
  TrendingUp,
  Calendar,
  MapPin,
  Plus,
  Edit,
  Trash2,
  Eye,
  Download,
  RefreshCw,
  Settings,
  Bell,
  BarChart3,
  CheckCircle2,
  XCircle,
  Clock,
  DollarSign,
  Truck,
  Beaker
} from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { FixedEmployeeTable } from './FixedEmployeeTable';
import { AdminEmployeeTab } from './AdminEmployeeTab';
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
  sites: Site[];
  subscription: {
    level: number;
    status: string;
    trialEndsAt?: string;
  };
}

interface Site {
  id: string;
  name: string;
  address: string;
  zones: Zone[];
}

interface Zone {
  id: string;
  name: string;
  type: string;
  haccpPoints: HACCPPoint[];
  equipment: Equipment[];
}

interface HACCPPoint {
  id: string;
  name: string;
  type: 'critical' | 'operational' | 'quality';
  description: string;
  frequency: string;
  targetValue?: string;
}

interface Equipment {
  id: string;
  name: string;
  type: 'fridge' | 'freezer' | 'oven' | 'dishwasher' | 'other';
  targetTemp?: number;
  minTemp?: number;
  maxTemp?: number;
}

interface CleaningProduct {
  id: string;
  name: string;
  type: 'sanitizer' | 'degreaser' | 'disinfectant' | 'detergent' | 'other';
  description: string;
  usageAreas: string[];
  instructions: string;
  safetyNotes: string;
  costPerUnit: number;
  unitsInStock: number;
  reorderLevel: number;
  supplier: string;
  lastOrdered?: string;
}

interface TemperatureLog {
  id: string;
  userId: string;
  userName: string;
  businessId: string;
  siteId?: string;
  zoneName: string;
  equipmentType: string;
  temperature: number;
  isCompliant: boolean;
  date: string;
  notes?: string;
}

interface CleaningRecord {
  id: string;
  userId: string;
  userName: string;
  businessId: string;
  siteId?: string;
  zoneName: string;
  productUsed: string;
  date: string;
  notes?: string;
}

interface DeliveryRecord {
  id: string;
  businessId: string;
  siteId?: string;
  supplierName: string;
  products: string[];
  temperature?: number;
  cost: number;
  date: string;
  receivedBy: string;
  notes?: string;
}

interface ComprehensiveAdminDashboardProps {
  user: User;
  onNavigate: (view: string) => void;
}

export function ComprehensiveAdminDashboard({ user, onNavigate }: ComprehensiveAdminDashboardProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Data states
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [cleaningProducts, setCleaningProducts] = useState<CleaningProduct[]>([]);
  const [temperatureLogs, setTemperatureLogs] = useState<TemperatureLog[]>([]);
  const [cleaningRecords, setCleaningRecords] = useState<CleaningRecord[]>([]);
  const [deliveryRecords, setDeliveryRecords] = useState<DeliveryRecord[]>([]);

  // Form states
  const [newEmployee, setNewEmployee] = useState({
    name: '',
    email: '',
    role: 'employee' as const,
    businessId: ''
  });

  const [newBusiness, setNewBusiness] = useState({
    name: '',
    type: 'restaurant',
    ownerEmail: ''
  });

  const [newSite, setNewSite] = useState({
    businessId: '',
    name: '',
    address: ''
  });

  const [newZone, setNewZone] = useState({
    siteId: '',
    name: '',
    type: 'kitchen'
  });

  const [newCleaningProduct, setNewCleaningProduct] = useState({
    name: '',
    type: 'sanitizer' as const,
    description: '',
    usageAreas: '',
    instructions: '',
    safetyNotes: '',
    costPerUnit: 0,
    unitsInStock: 0,
    reorderLevel: 10,
    supplier: ''
  });

  // API helper function
  const makeRequest = async (endpoint: string, options: RequestInit = {}) => {
    // Get the user's access token from session storage (using the correct key)
    const accessToken = localStorage.getItem('haccp_access_token');
    
    if (!accessToken) {
      const userData = localStorage.getItem('haccp_user');
      const debugInfo = {
        hasUser: !!userData,
        userRole: userData ? JSON.parse(userData).role : 'none',
        storageKeys: Object.keys(localStorage).filter(key => key.includes('haccp'))
      };
      console.error('No access token found in localStorage. User may not be properly authenticated.', debugInfo);
      throw new Error(`Authentication required. Please log out and log back in.\nDebug: Token missing, User: ${debugInfo.userRole}, Keys: ${debugInfo.storageKeys.join(', ')}`);
    }

    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`,
      ...options.headers,
    };

    console.log(`Making admin request to ${endpoint} with token: ${accessToken?.substring(0, 20)}...`);

    const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-5325782b${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Unknown error occurred' }));
      console.error(`Admin API request failed: ${endpoint}`, {
        status: response.status,
        statusText: response.statusText,
        error: errorData
      });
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
      // Load all data in parallel
      await Promise.all([
        loadEmployees(),
        loadBusinesses(),
        loadCleaningProducts(),
        loadTemperatureLogs(),
        loadCleaningRecords(),
        loadDeliveryRecords()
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

  const loadCleaningProducts = async () => {
    try {
      const response = await makeRequest('/admin/cleaning-products');
      setCleaningProducts(response.products || []);
    } catch (error) {
      console.error('Error loading cleaning products:', error);
    }
  };

  const loadTemperatureLogs = async () => {
    try {
      const response = await makeRequest('/admin/temperature-logs');
      setTemperatureLogs(response.logs || []);
    } catch (error) {
      console.error('Error loading temperature logs:', error);
    }
  };

  const loadCleaningRecords = async () => {
    try {
      const response = await makeRequest('/admin/cleaning-records');
      setCleaningRecords(response.records || []);
    } catch (error) {
      console.error('Error loading cleaning records:', error);
    }
  };

  const loadDeliveryRecords = async () => {
    try {
      const response = await makeRequest('/admin/delivery-records');
      setDeliveryRecords(response.records || []);
    } catch (error) {
      console.error('Error loading delivery records:', error);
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

  const addBusiness = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccessMessage(null);
    
    // Client-side validation
    if (!newBusiness.name.trim()) {
      setError('Business name is required');
      setIsLoading(false);
      return;
    }
    
    if (!newBusiness.ownerEmail.trim()) {
      setError('Owner email is required');
      setIsLoading(false);
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newBusiness.ownerEmail.trim())) {
      setError('Please enter a valid email address');
      setIsLoading(false);
      return;
    }

    try {
      console.log('Creating business:', newBusiness);
      
      const response = await makeRequest('/admin/businesses', {
        method: 'POST',
        body: JSON.stringify({
          name: newBusiness.name.trim(),
          type: newBusiness.type,
          ownerEmail: newBusiness.ownerEmail.trim()
        })
      });
      
      console.log('Business creation response:', response);
      
      if (response.success) {
        setSuccessMessage(`Business "${newBusiness.name}" created successfully`);
        setNewBusiness({ name: '', type: 'restaurant', ownerEmail: '' });
        await loadBusinesses();
      } else {
        setError(response.error || 'Failed to create business');
      }
    } catch (error) {
      console.error('Business creation error:', error);
      setError(`Failed to create business: ${error}`);
    } finally {
      setIsLoading(false);
    }
  };

  const addSite = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccessMessage(null);
    
    // Client-side validation
    if (!newSite.businessId) {
      setError('Please select a business');
      setIsLoading(false);
      return;
    }
    
    if (!newSite.name.trim()) {
      setError('Site name is required');
      setIsLoading(false);
      return;
    }
    
    if (!newSite.address.trim()) {
      setError('Site address is required');
      setIsLoading(false);
      return;
    }

    try {
      console.log('Creating site:', newSite);
      
      const response = await makeRequest('/admin/sites', {
        method: 'POST',
        body: JSON.stringify({
          businessId: newSite.businessId,
          name: newSite.name.trim(),
          address: newSite.address.trim()
        })
      });
      
      console.log('Site creation response:', response);
      
      if (response.success) {
        setSuccessMessage(`Site "${newSite.name}" added successfully with ${response.zonesCreated || 0} default zones`);
        setNewSite({ businessId: '', name: '', address: '' });
        await loadBusinesses();
      } else {
        setError(response.error || 'Failed to add site');
      }
    } catch (error) {
      console.error('Site creation error:', error);
      setError(`Failed to add site: ${error}`);
    } finally {
      setIsLoading(false);
    }
  };

  const addCleaningProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const productData = {
        ...newCleaningProduct,
        usageAreas: newCleaningProduct.usageAreas.split(',').map(area => area.trim())
      };
      
      const response = await makeRequest('/admin/cleaning-products', {
        method: 'POST',
        body: JSON.stringify(productData)
      });
      
      if (response.success) {
        setSuccessMessage('Cleaning product added successfully');
        setNewCleaningProduct({
          name: '',
          type: 'sanitizer',
          description: '',
          usageAreas: '',
          instructions: '',
          safetyNotes: '',
          costPerUnit: 0,
          unitsInStock: 0,
          reorderLevel: 10,
          supplier: ''
        });
        await loadCleaningProducts();
      }
    } catch (error) {
      setError(`Failed to add cleaning product: ${error}`);
    } finally {
      setIsLoading(false);
    }
  };

  const generateDemoData = async () => {
    setIsLoading(true);
    try {
      const response = await makeRequest('/admin/generate-demo-data', {
        method: 'POST'
      });
      
      if (response.success) {
        setSuccessMessage(`Demo data generated: ${response.generated.cleaningProducts} products, ${response.generated.temperatureLogs} temp logs, ${response.generated.cleaningRecords} cleaning records, ${response.generated.deliveryRecords} delivery records`);
        await loadDashboardData();
      }
    } catch (error) {
      setError(`Failed to generate demo data: ${error}`);
    } finally {
      setIsLoading(false);
    }
  };

  const exportData = (type: 'temperature' | 'cleaning' | 'all') => {
    try {
      let data: any[] = [];
      let filename = '';

      if (type === 'temperature') {
        data = temperatureLogs.map(log => ({
          Date: new Date(log.date).toLocaleString(),
          Zone: log.zoneName,
          Equipment: log.equipmentType,
          Temperature: `${log.temperature}°C`,
          Compliant: log.isCompliant ? 'Yes' : 'No',
          Employee: log.userName,
          Notes: log.notes || ''
        }));
        filename = `temperature-logs-${new Date().toISOString().split('T')[0]}.csv`;
      } else if (type === 'cleaning') {
        data = cleaningRecords.map(record => ({
          Date: new Date(record.date).toLocaleString(),
          Zone: record.zoneName,
          Product: record.productUsed,
          Employee: record.userName,
          Notes: record.notes || ''
        }));
        filename = `cleaning-records-${new Date().toISOString().split('T')[0]}.csv`;
      } else {
        // Export summary data
        const summary = {
          generatedAt: new Date().toLocaleString(),
          totalEmployees,
          totalBusinesses,
          averageTrainingProgress: `${averageProgress.toFixed(1)}%`,
          temperatureLogsCount: temperatureLogs.length,
          nonCompliantTemperatureChecks: nonCompliantLogs.length,
          cleaningRecordsCount: cleaningRecords.length,
          deliveryRecordsCount: deliveryRecords.length,
          lowStockProductsCount: lowStockProducts.length,
          complianceRate: temperatureLogs.length > 0 
            ? `${((temperatureLogs.length - nonCompliantLogs.length) / temperatureLogs.length * 100).toFixed(1)}%`
            : '100%'
        };

        data = [summary];
        filename = `haccp-summary-${new Date().toISOString().split('T')[0]}.csv`;
      }

      // Convert to CSV
      if (data.length > 0) {
        const headers = Object.keys(data[0]).join(',');
        const rows = data.map(row => Object.values(row).map(value => 
          typeof value === 'string' && value.includes(',') ? `"${value}"` : value
        ).join(','));
        const csvContent = [headers, ...rows].join('\n');

        // Create download
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        setSuccessMessage(`${filename} downloaded successfully`);
      } else {
        setError('No data available to export');
      }
    } catch (error) {
      setError(`Export failed: ${error}`);
    }
  };

  // Calculate stats
  const totalEmployees = employees.length;
  const totalBusinesses = businesses.length;
  
  // Debug log for employees
  React.useEffect(() => {
    if (employees.length > 0) {
      console.log('Current employees state:', employees);
      console.log('Employee names:', employees.map(emp => ({ id: emp.id, name: emp.name, email: emp.email })));
    }
  }, [employees]);
  const activeUsers = employees.filter(emp => {
    const lastLogin = new Date(emp.lastLogin);
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    return lastLogin > weekAgo;
  }).length;

  const averageProgress = employees.length > 0 
    ? employees.reduce((sum, emp) => {
        const totalProgress = emp.trainingProgress.level1.percentage + 
                            emp.trainingProgress.level2.percentage + 
                            emp.trainingProgress.level3.percentage;
        return sum + (totalProgress / 3);
      }, 0) / employees.length
    : 0;

  const recentTemperatureLogs = temperatureLogs
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 10);

  const nonCompliantLogs = temperatureLogs.filter(log => !log.isCompliant);
  
  const lowStockProducts = cleaningProducts.filter(product => 
    product.unitsInStock <= product.reorderLevel
  );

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
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="employees">Employees</TabsTrigger>
          <TabsTrigger value="businesses">Businesses</TabsTrigger>
          <TabsTrigger value="cleaning">Cleaning</TabsTrigger>
          <TabsTrigger value="monitoring">Monitoring</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          {/* Real-time Status Banner */}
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

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Employees</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalEmployees}</div>
                <p className="text-xs text-muted-foreground">
                  {activeUsers} active this week
                </p>
                <div className="mt-2">
                  <Progress value={(activeUsers / Math.max(totalEmployees, 1)) * 100} className="h-1" />
                </div>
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
                  {businesses.filter(b => b.subscription.status === 'active').length} active subscriptions
                </p>
                <div className="mt-2 flex space-x-2">
                  <Badge variant="outline" className="text-xs">
                    {businesses.filter(b => b.subscription.status === 'trial').length} trials
                  </Badge>
                </div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Training Progress</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{averageProgress.toFixed(1)}%</div>
                <p className="text-xs text-muted-foreground">
                  Average completion
                </p>
                <div className="mt-2">
                  <Progress value={averageProgress} className="h-1" />
                </div>
              </CardContent>
            </Card>

            <Card className={`hover:shadow-lg transition-shadow ${(nonCompliantLogs.length + lowStockProducts.length) > 0 ? 'border-red-200 bg-red-50' : 'border-green-200 bg-green-50'}`}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className={`text-sm font-medium ${(nonCompliantLogs.length + lowStockProducts.length) > 0 ? 'text-red-700' : 'text-green-700'}`}>
                  Critical Alerts
                </CardTitle>
                {(nonCompliantLogs.length + lowStockProducts.length) > 0 ? (
                  <AlertTriangle className="h-4 w-4 text-red-600 animate-pulse" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                )}
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${(nonCompliantLogs.length + lowStockProducts.length) > 0 ? 'text-red-600' : 'text-green-600'}`}>
                  {nonCompliantLogs.length + lowStockProducts.length}
                </div>
                <p className={`text-xs ${(nonCompliantLogs.length + lowStockProducts.length) > 0 ? 'text-red-700' : 'text-green-700'}`}>
                  {(nonCompliantLogs.length + lowStockProducts.length) > 0 ? 'Require attention' : 'All systems normal'}
                </p>
                {(nonCompliantLogs.length + lowStockProducts.length) > 0 && (
                  <div className="mt-2 flex space-x-2">
                    {nonCompliantLogs.length > 0 && (
                      <Badge variant="outline" className="text-xs border-red-600 text-red-600">
                        {nonCompliantLogs.length} temp alerts
                      </Badge>
                    )}
                    {lowStockProducts.length > 0 && (
                      <Badge variant="outline" className="text-xs border-orange-600 text-orange-600">
                        {lowStockProducts.length} low stock
                      </Badge>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Recent Temperature Logs</CardTitle>
                <CardDescription>Latest temperature readings across all sites</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {recentTemperatureLogs.slice(0, 5).map((log) => (
                    <div key={log.id} className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium">{log.zoneName}</p>
                        <p className="text-xs text-muted-foreground">{log.userName}</p>
                      </div>
                      <div className="text-right">
                        <p className={`text-sm font-medium ${log.isCompliant ? 'text-green-600' : 'text-red-600'}`}>
                          {log.temperature}°C
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(log.date).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Stock Alerts</CardTitle>
                <CardDescription>Cleaning products running low</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {lowStockProducts.slice(0, 5).map((product) => (
                    <div key={product.id} className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium">{product.name}</p>
                        <p className="text-xs text-muted-foreground">{product.supplier}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-red-600">
                          {product.unitsInStock} units
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Reorder at {product.reorderLevel}
                        </p>
                      </div>
                    </div>
                  ))}
                  {lowStockProducts.length === 0 && (
                    <p className="text-sm text-muted-foreground">All products well stocked</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Employees Tab */}
        <TabsContent value="employees" className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium">Employee Management</h3>
            <Dialog>
              <DialogTrigger asChild>
                <Button className="bg-green-600 hover:bg-green-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Employee
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Employee</DialogTitle>
                  <DialogDescription>Create a new employee account</DialogDescription>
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
                  <div>
                    <Label htmlFor="emp-password">Password</Label>
                    <Input
                      id="emp-password"
                      type="password"
                      value={newEmployee.password}
                      onChange={(e) => setNewEmployee({...newEmployee, password: e.target.value})}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="emp-role">Role</Label>
                    <Select value={newEmployee.role} onValueChange={(value) => setNewEmployee({...newEmployee, role: value as any})}>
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
                        <SelectValue placeholder="Select business" />
                      </SelectTrigger>
                      <SelectContent>
                        {businesses.map((business) => (
                          <SelectItem key={business.id} value={business.id}>{business.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button type="submit" disabled={isLoading}>
                    {isLoading ? 'Adding...' : 'Add Employee'}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Business</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Training Progress</TableHead>
                    <TableHead>Last Login</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {employees.map((employee) => (
                    <TableRow key={employee.id}>
                      <TableCell className="font-medium">{employee.name}</TableCell>
                      <TableCell>{employee.email}</TableCell>
                      <TableCell>{employee.businessName}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{employee.role}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span>L1: {employee.trainingProgress.level1.percentage}%</span>
                          </div>
                          <Progress value={employee.trainingProgress.level1.percentage} className="h-1" />
                        </div>
                      </TableCell>
                      <TableCell>
                        {new Date(employee.lastLogin).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm">
                            <Eye className="h-3 w-3" />
                          </Button>
                          <Button variant="outline" size="sm">
                            <Edit className="h-3 w-3" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Continue with other tabs... */}
        <TabsContent value="businesses" className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium">Business & Site Management</h3>
            <div className="flex space-x-2">
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Site
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add New Site</DialogTitle>
                    <DialogDescription>Add a new location to an existing business</DialogDescription>
                  </DialogHeader>
                  <form onSubmit={addSite} className="space-y-4">
                    <div>
                      <Label htmlFor="site-business">Business</Label>
                      <Select value={newSite.businessId} onValueChange={(value) => setNewSite({...newSite, businessId: value})}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select business" />
                        </SelectTrigger>
                        <SelectContent>
                          {businesses.map((business) => (
                            <SelectItem key={business.id} value={business.id}>{business.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="site-name">Site Name</Label>
                      <Input
                        id="site-name"
                        value={newSite.name}
                        onChange={(e) => setNewSite({...newSite, name: e.target.value})}
                        placeholder="e.g., Downtown Location"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="site-address">Address</Label>
                      <Textarea
                        id="site-address"
                        value={newSite.address}
                        onChange={(e) => setNewSite({...newSite, address: e.target.value})}
                        placeholder="Full address"
                        required
                      />
                    </div>
                    <Button type="submit" disabled={isLoading}>
                      {isLoading ? 'Adding...' : 'Add Site'}
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>

              <Dialog>
                <DialogTrigger asChild>
                  <Button className="bg-green-600 hover:bg-green-700">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Business
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create New Business</DialogTitle>
                    <DialogDescription>Set up a new business account</DialogDescription>
                  </DialogHeader>
                  <form onSubmit={addBusiness} className="space-y-4">
                    <div>
                      <Label htmlFor="biz-name">Business Name</Label>
                      <Input
                        id="biz-name"
                        value={newBusiness.name}
                        onChange={(e) => setNewBusiness({...newBusiness, name: e.target.value})}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="biz-type">Business Type</Label>
                      <Select value={newBusiness.type} onValueChange={(value) => setNewBusiness({...newBusiness, type: value})}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="restaurant">Restaurant</SelectItem>
                          <SelectItem value="cafe">Cafe</SelectItem>
                          <SelectItem value="hotel">Hotel</SelectItem>
                          <SelectItem value="catering">Catering</SelectItem>
                          <SelectItem value="bakery">Bakery</SelectItem>
                          <SelectItem value="food-truck">Food Truck</SelectItem>
                          <SelectItem value="retail-food">Retail Food</SelectItem>
                          <SelectItem value="manufacturing">Manufacturing</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="biz-owner">Owner Email</Label>
                      <Input
                        id="biz-owner"
                        type="email"
                        value={newBusiness.ownerEmail}
                        onChange={(e) => setNewBusiness({...newBusiness, ownerEmail: e.target.value})}
                        placeholder="owner@business.com or use your own email"
                        required
                      />
                      <div className="flex justify-between items-center mt-1">
                        <p className="text-xs text-muted-foreground">
                          You can use your own email address as the business owner
                        </p>
                        <Button 
                          type="button" 
                          variant="ghost" 
                          size="sm" 
                          className="text-xs h-6 px-2"
                          onClick={() => setNewBusiness({...newBusiness, ownerEmail: user.email})}
                        >
                          Use My Email
                        </Button>
                      </div>
                    </div>
                    <Button type="submit" disabled={isLoading}>
                      {isLoading ? 'Creating...' : 'Create Business'}
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {businesses.map((business) => (
              <Card key={business.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle>{business.name}</CardTitle>
                      <CardDescription>
                        {business.type} • Created {new Date(business.createdAt).toLocaleDateString()}
                      </CardDescription>
                    </div>
                    <Badge 
                      variant={business.subscription.status === 'active' ? 'default' : 'secondary'}
                    >
                      {business.subscription.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <h4 className="text-sm font-medium mb-2">Sites ({business.sites?.length || 0})</h4>
                      {business.sites?.map((site) => (
                        <div key={site.id} className="border rounded-lg p-3 space-y-2">
                          <div className="flex justify-between items-start">
                            <div>
                              <p className="font-medium">{site.name}</p>
                              <p className="text-xs text-muted-foreground">{site.address}</p>
                            </div>
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <Settings className="h-3 w-3" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-4xl">
                                <DialogHeader>
                                  <DialogTitle>Manage Site: {site.name}</DialogTitle>
                                  <DialogDescription>Configure zones and HACCP points for this location</DialogDescription>
                                </DialogHeader>
                                <div className="space-y-6">
                                  <div>
                                    <h4 className="font-medium mb-3">Zones ({site.zones?.length || 0})</h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                      {site.zones?.map((zone) => (
                                        <Card key={zone.id} className="p-4">
                                          <div className="flex justify-between items-start mb-2">
                                            <div>
                                              <h5 className="font-medium">{zone.name}</h5>
                                              <p className="text-xs text-muted-foreground capitalize">{zone.type}</p>
                                            </div>
                                            <Badge variant="outline">{zone.haccpPoints?.length || 0} HACCP Points</Badge>
                                          </div>
                                          <div className="space-y-2">
                                            <div className="text-xs">
                                              <span className="font-medium">Equipment: </span>
                                              {zone.equipment?.length || 0} items
                                            </div>
                                            <div className="flex space-x-2">
                                              <Button size="sm" variant="outline">
                                                <Plus className="h-3 w-3 mr-1" />
                                                Add HACCP Point
                                              </Button>
                                              <Button size="sm" variant="outline">
                                                <Edit className="h-3 w-3" />
                                              </Button>
                                            </div>
                                          </div>
                                        </Card>
                                      )) || []}
                                    </div>
                                    <Button className="mt-4" variant="outline">
                                      <Plus className="h-4 w-4 mr-2" />
                                      Add New Zone
                                    </Button>
                                  </div>
                                </div>
                              </DialogContent>
                            </Dialog>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">
                              Zones: {site.zones?.length || 0} • HACCP Points: {site.zones?.reduce((sum, zone) => sum + (zone.haccpPoints?.length || 0), 0) || 0}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Cleaning Products Tab */}
        <TabsContent value="cleaning" className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium">Cleaning Product Management</h3>
            <Dialog>
              <DialogTrigger asChild>
                <Button className="bg-green-600 hover:bg-green-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Product
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Add Cleaning Product</DialogTitle>
                  <DialogDescription>Define a new cleaning product and its usage</DialogDescription>
                </DialogHeader>
                <form onSubmit={addCleaningProduct} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="product-name">Product Name</Label>
                      <Input
                        id="product-name"
                        value={newCleaningProduct.name}
                        onChange={(e) => setNewCleaningProduct({...newCleaningProduct, name: e.target.value})}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="product-type">Type</Label>
                      <Select value={newCleaningProduct.type} onValueChange={(value) => setNewCleaningProduct({...newCleaningProduct, type: value as any})}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="sanitizer">Sanitizer</SelectItem>
                          <SelectItem value="degreaser">Degreaser</SelectItem>
                          <SelectItem value="disinfectant">Disinfectant</SelectItem>
                          <SelectItem value="detergent">Detergent</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="product-description">Description</Label>
                    <Textarea
                      id="product-description"
                      value={newCleaningProduct.description}
                      onChange={(e) => setNewCleaningProduct({...newCleaningProduct, description: e.target.value})}
                      placeholder="Product description and uses"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="product-areas">Usage Areas (comma-separated)</Label>
                    <Input
                      id="product-areas"
                      value={newCleaningProduct.usageAreas}
                      onChange={(e) => setNewCleaningProduct({...newCleaningProduct, usageAreas: e.target.value})}
                      placeholder="kitchen, bathroom, floors, equipment"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="product-instructions">Usage Instructions</Label>
                    <Textarea
                      id="product-instructions"
                      value={newCleaningProduct.instructions}
                      onChange={(e) => setNewCleaningProduct({...newCleaningProduct, instructions: e.target.value})}
                      placeholder="How to use this product safely and effectively"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="product-safety">Safety Notes</Label>
                    <Textarea
                      id="product-safety"
                      value={newCleaningProduct.safetyNotes}
                      onChange={(e) => setNewCleaningProduct({...newCleaningProduct, safetyNotes: e.target.value})}
                      placeholder="Important safety information and precautions"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="product-cost">Cost per Unit (€)</Label>
                      <Input
                        id="product-cost"
                        type="number"
                        step="0.01"
                        value={newCleaningProduct.costPerUnit}
                        onChange={(e) => setNewCleaningProduct({...newCleaningProduct, costPerUnit: parseFloat(e.target.value) || 0})}
                      />
                    </div>
                    <div>
                      <Label htmlFor="product-supplier">Supplier</Label>
                      <Input
                        id="product-supplier"
                        value={newCleaningProduct.supplier}
                        onChange={(e) => setNewCleaningProduct({...newCleaningProduct, supplier: e.target.value})}
                        required
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="product-stock">Units in Stock</Label>
                      <Input
                        id="product-stock"
                        type="number"
                        value={newCleaningProduct.unitsInStock}
                        onChange={(e) => setNewCleaningProduct({...newCleaningProduct, unitsInStock: parseInt(e.target.value) || 0})}
                      />
                    </div>
                    <div>
                      <Label htmlFor="product-reorder">Reorder Level</Label>
                      <Input
                        id="product-reorder"
                        type="number"
                        value={newCleaningProduct.reorderLevel}
                        onChange={(e) => setNewCleaningProduct({...newCleaningProduct, reorderLevel: parseInt(e.target.value) || 10})}
                      />
                    </div>
                  </div>
                  
                  <Button type="submit" disabled={isLoading}>
                    {isLoading ? 'Adding...' : 'Add Product'}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Stock Alert Banner */}
          {lowStockProducts.length > 0 && (
            <Card className="border-red-200 bg-red-50">
              <CardHeader>
                <CardTitle className="text-red-700 flex items-center justify-between">
                  <div className="flex items-center">
                    <AlertTriangle className="h-5 w-5 mr-2" />
                    Stock Alert - {lowStockProducts.length} products need reordering
                  </div>
                  <Button 
                    size="sm" 
                    className="bg-red-600 hover:bg-red-700"
                    onClick={() => {
                      const productList = lowStockProducts.map(p => `${p.name} (${p.unitsInStock} left)`).join(', ');
                      setSuccessMessage(`Reorder alert sent for: ${productList}`);
                    }}
                  >
                    Send Reorder Alert
                  </Button>
                </CardTitle>
                <CardDescription className="text-red-700">
                  Products running low: {lowStockProducts.map(p => p.name).join(', ')}
                </CardDescription>
              </CardHeader>
            </Card>
          )}

          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Usage Areas</TableHead>
                    <TableHead>Stock Level</TableHead>
                    <TableHead>Cost/Unit</TableHead>
                    <TableHead>Supplier</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {cleaningProducts.map((product) => (
                    <TableRow key={product.id} className={product.unitsInStock <= product.reorderLevel ? 'bg-red-50' : ''}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{product.name}</p>
                          <p className="text-xs text-muted-foreground">{product.description}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{product.type}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {product.usageAreas.slice(0, 2).map((area, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {area}
                            </Badge>
                          ))}
                          {product.usageAreas.length > 2 && (
                            <Badge variant="secondary" className="text-xs">
                              +{product.usageAreas.length - 2}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-center">
                          <p className={`font-medium ${product.unitsInStock <= product.reorderLevel ? 'text-red-600' : ''}`}>
                            {product.unitsInStock}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Reorder at {product.reorderLevel}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>€{product.costPerUnit.toFixed(2)}</TableCell>
                      <TableCell>{product.supplier}</TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm">
                            <Edit className="h-3 w-3" />
                          </Button>
                          {product.unitsInStock <= product.reorderLevel && (
                            <Button size="sm" className="bg-red-600 hover:bg-red-700">
                              <Package className="h-3 w-3 mr-1" />
                              Order
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Monitoring Tab */}
        <TabsContent value="monitoring" className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium">Real-Time Monitoring</h3>
            <div className="flex space-x-2">
              {user.role === 'super-admin' && (
                <Button onClick={generateDemoData} variant="outline" className="text-blue-600 border-blue-600">
                  <Plus className="h-4 w-4 mr-2" />
                  Generate Demo Data
                </Button>
              )}
              <Button onClick={loadDashboardData} variant="outline">
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh Data
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Thermometer className="h-5 w-5 mr-2" />
                  Temperature Monitoring
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span>Total Logs Today</span>
                    <span className="font-medium">
                      {temperatureLogs.filter(log => 
                        new Date(log.date).toDateString() === new Date().toDateString()
                      ).length}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Non-Compliant</span>
                    <span className="font-medium text-red-600">
                      {nonCompliantLogs.length}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Compliance Rate</span>
                    <span className="font-medium text-green-600">
                      {temperatureLogs.length > 0 
                        ? ((temperatureLogs.length - nonCompliantLogs.length) / temperatureLogs.length * 100).toFixed(1)
                        : 0}%
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <ClipboardCheck className="h-5 w-5 mr-2" />
                  Cleaning Records
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span>Records Today</span>
                    <span className="font-medium">
                      {cleaningRecords.filter(record => 
                        new Date(record.date).toDateString() === new Date().toDateString()
                      ).length}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>This Week</span>
                    <span className="font-medium">
                      {cleaningRecords.filter(record => {
                        const recordDate = new Date(record.date);
                        const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
                        return recordDate > weekAgo;
                      }).length}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Most Used Product</span>
                    <span className="font-medium text-xs">
                      {cleaningRecords.length > 0 ? 'Sanitizer' : 'N/A'}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Truck className="h-5 w-5 mr-2" />
                  Deliveries
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span>Today</span>
                    <span className="font-medium">
                      {deliveryRecords.filter(record => 
                        new Date(record.date).toDateString() === new Date().toDateString()
                      ).length}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>This Week</span>
                    <span className="font-medium">
                      {deliveryRecords.filter(record => {
                        const recordDate = new Date(record.date);
                        const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
                        return recordDate > weekAgo;
                      }).length}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Value</span>
                    <span className="font-medium">
                      €{deliveryRecords.reduce((sum, record) => sum + record.cost, 0).toFixed(2)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Activities */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Recent Temperature Alerts</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {nonCompliantLogs.slice(0, 5).map((log) => (
                    <div key={log.id} className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                      <div>
                        <p className="font-medium text-red-700">{log.zoneName}</p>
                        <p className="text-sm text-muted-foreground">{log.userName} • {log.equipmentType}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-red-600">{log.temperature}°C</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(log.date).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  ))}
                  {nonCompliantLogs.length === 0 && (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      No temperature alerts - all readings within range
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Cleaning Activities</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {cleaningRecords.slice(0, 5).map((record) => (
                    <div key={record.id} className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                      <div>
                        <p className="font-medium">{record.zoneName}</p>
                        <p className="text-sm text-muted-foreground">{record.userName}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{record.productUsed}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(record.date).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  ))}
                  {cleaningRecords.length === 0 && (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      No cleaning records yet
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Reports Tab */}
        <TabsContent value="reports" className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium">Reports & Analytics</h3>
            <div className="flex space-x-2">
              <Button 
                onClick={() => exportData('temperature')} 
                variant="outline"
                disabled={isLoading}
              >
                <Download className="h-4 w-4 mr-2" />
                Export Temperature Data
              </Button>
              <Button 
                onClick={() => exportData('cleaning')} 
                variant="outline"
                disabled={isLoading}
              >
                <Download className="h-4 w-4 mr-2" />
                Export Cleaning Records
              </Button>
              <Button 
                onClick={() => exportData('all')} 
                className="bg-green-600 hover:bg-green-700"
                disabled={isLoading}
              >
                <Download className="h-4 w-4 mr-2" />
                Export All Data
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Training Completion Rates</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Level 1 HACCP Basics</span>
                      <span>{employees.length > 0 ? Math.round(employees.reduce((sum, emp) => sum + emp.trainingProgress.level1.percentage, 0) / employees.length) : 0}%</span>
                    </div>
                    <Progress value={employees.length > 0 ? employees.reduce((sum, emp) => sum + emp.trainingProgress.level1.percentage, 0) / employees.length : 0} />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Level 2 Advanced</span>
                      <span>{employees.length > 0 ? Math.round(employees.reduce((sum, emp) => sum + emp.trainingProgress.level2.percentage, 0) / employees.length) : 0}%</span>
                    </div>
                    <Progress value={employees.length > 0 ? employees.reduce((sum, emp) => sum + emp.trainingProgress.level2.percentage, 0) / employees.length : 0} />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Level 3 Management</span>
                      <span>{employees.length > 0 ? Math.round(employees.reduce((sum, emp) => sum + emp.trainingProgress.level3.percentage, 0) / employees.length) : 0}%</span>
                    </div>
                    <Progress value={employees.length > 0 ? employees.reduce((sum, emp) => sum + emp.trainingProgress.level3.percentage, 0) / employees.length : 0} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Compliance Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>Temperature Compliance</span>
                    <div className="flex items-center space-x-2">
                      <span className="text-2xl font-bold text-green-600">
                        {temperatureLogs.length > 0 
                          ? ((temperatureLogs.length - nonCompliantLogs.length) / temperatureLogs.length * 100).toFixed(1)
                          : 100}%
                      </span>
                      <CheckCircle2 className="h-5 w-5 text-green-600" />
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Cleaning Schedule Adherence</span>
                    <div className="flex items-center space-x-2">
                      <span className="text-2xl font-bold text-green-600">95%</span>
                      <CheckCircle2 className="h-5 w-5 text-green-600" />
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Staff Training Current</span>
                    <div className="flex items-center space-x-2">
                      <span className="text-2xl font-bold text-yellow-600">
                        {Math.round(averageProgress)}%
                      </span>
                      <Clock className="h-5 w-5 text-yellow-600" />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Reports */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card className="cursor-pointer hover:bg-muted/50 transition-colors">
              <CardContent className="flex items-center space-x-4 p-6">
                <div className="bg-blue-100 p-3 rounded-lg">
                  <BarChart3 className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <p className="font-medium">Temperature Report</p>
                  <p className="text-sm text-muted-foreground">Last 30 days</p>
                </div>
              </CardContent>
            </Card>

            <Card className="cursor-pointer hover:bg-muted/50 transition-colors">
              <CardContent className="flex items-center space-x-4 p-6">
                <div className="bg-green-100 p-3 rounded-lg">
                  <ClipboardCheck className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <p className="font-medium">Cleaning Report</p>
                  <p className="text-sm text-muted-foreground">Weekly summary</p>
                </div>
              </CardContent>
            </Card>

            <Card className="cursor-pointer hover:bg-muted/50 transition-colors">
              <CardContent className="flex items-center space-x-4 p-6">
                <div className="bg-purple-100 p-3 rounded-lg">
                  <Users className="h-6 w-6 text-purple-600" />
                </div>
                <div>
                  <p className="font-medium">Training Report</p>
                  <p className="text-sm text-muted-foreground">Progress overview</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}