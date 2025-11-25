import React, { useState, useEffect } from 'react';
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Input } from "./ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { 
  Building2, 
  Users, 
  Award, 
  TrendingUp, 
  Search, 
  UserPlus, 
  Settings, 
  Thermometer, 
  Calendar, 
  CreditCard, 
  ShoppingCart,
  Package,
  AlertTriangle,
  CheckCircle,
  Clock,
  Download,
  Plus,
  Truck,
  CleaningServices,
  BarChart3
} from "lucide-react";
import { toast } from "sonner@2.0.3";
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'employee' | 'manager' | 'admin' | 'super-admin' | 'business-admin';
  company?: string;
  businessId?: string;
  language?: any;
  trainingProgress?: {
    level1: { completed: number; total: number; percentage: number };
    level2: { completed: number; total: number; percentage: number };
    level3: { completed: number; total: number; percentage: number };
  };
}

interface Business {
  id: string;
  name: string;
  type: string;
  ownerId: string;
  createdAt: string;
  settings?: {
    language: string;
    timezone: string;
    currency: string;
  };
  subscription?: {
    level: number;
    status: string;
    trialEndsAt?: string;
  };
}

interface TemperatureLog {
  id: string;
  userId: string;
  userName: string;
  businessId: string;
  date: string;
  zone: string;
  equipmentType: 'fridge' | 'freezer';
  temperature: number;
  isCompliant: boolean;
  action?: 'rerecord' | 'notify_manager' | 'none';
  notes?: string;
}

interface ProgressLog {
  id: string;
  userId: string;
  userName: string;
  businessId: string;
  level: string;
  moduleId: string;
  completed: boolean;
  quizScore?: number;
  timestamp: string;
}

interface CleaningProduct {
  id: string;
  name: string;
  category: string;
  brand: string;
  size: string;
  price: number;
  description: string;
  inStock: boolean;
  minOrderQty: number;
  supplier: string;
}

interface CleaningOrder {
  id: string;
  businessId: string;
  userId: string;
  userName: string;
  items: Array<{
    productId: string;
    productName: string;
    price: number;
    quantity: number;
    totalPrice: number;
  }>;
  totalCost: number;
  deliveryAddress: string;
  notes: string;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  orderDate: string;
  expectedDelivery: string;
}

interface AdminDashboardProps {
  user: AdminUser;
  onNavigateToBusinessOnboarding: () => void;
  onNavigateToBilling?: () => void;
}

export function AdminDashboard({ 
  user, 
  onNavigateToBusinessOnboarding,
  onNavigateToBilling
}: AdminDashboardProps) {
  const [selectedTab, setSelectedTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // State for live data
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [temperatureLogs, setTemperatureLogs] = useState<TemperatureLog[]>([]);
  const [progressLogs, setProgressLogs] = useState<ProgressLog[]>([]);
  const [cleaningProducts, setCleaningProducts] = useState<CleaningProduct[]>([]);
  const [cleaningOrders, setCleaningOrders] = useState<CleaningOrder[]>([]);
  const [totalStats, setTotalStats] = useState({
    totalBusinesses: 0,
    totalUsers: 0,
    totalTemperatureLogs: 0,
    totalOrders: 0,
    complianceRate: 100
  });

  // Cleaning product order state
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [orderItems, setOrderItems] = useState<Array<{ productId: string; quantity: number }>>([]);
  const [orderAddress, setOrderAddress] = useState('');
  const [orderNotes, setOrderNotes] = useState('');

  const isDemoMode = !projectId || projectId === 'your-project-id' || !publicAnonKey || publicAnonKey === 'your-anon-key';

  // Fetch admin dashboard data
  const fetchDashboardData = async () => {
    if (isDemoMode) {
      // Demo data
      setBusinesses([
        { id: 'demo-business-1', name: 'Demo Restaurant Ltd', type: 'restaurant', ownerId: 'demo-owner-1', createdAt: new Date().toISOString() },
        { id: 'demo-business-2', name: 'Dublin Café Chain', type: 'cafe', ownerId: 'demo-owner-2', createdAt: new Date().toISOString() }
      ]);
      
      setUsers([
        { id: 'demo-user-1', name: 'Demo Manager', email: 'manager@demo.ie', role: 'manager', businessId: 'demo-business-1', company: 'Demo Restaurant Ltd' },
        { id: 'demo-user-2', name: 'Demo Staff', email: 'staff@demo.ie', role: 'employee', businessId: 'demo-business-1', company: 'Demo Restaurant Ltd' }
      ]);
      
      setTemperatureLogs([
        { id: 'temp-1', userId: 'demo-user-1', userName: 'Demo Manager', businessId: 'demo-business-1', date: new Date().toISOString(), zone: 'Main Kitchen', equipmentType: 'fridge', temperature: 3.2, isCompliant: true },
        { id: 'temp-2', userId: 'demo-user-2', userName: 'Demo Staff', businessId: 'demo-business-1', date: new Date().toISOString(), zone: 'Storage', equipmentType: 'freezer', temperature: -19.5, isCompliant: true }
      ]);
      
      setProgressLogs([
        { id: 'prog-1', userId: 'demo-user-1', userName: 'Demo Manager', businessId: 'demo-business-1', level: 'level1', moduleId: 'module-1', completed: true, timestamp: new Date().toISOString() }
      ]);
      
      setCleaningOrders([
        { 
          id: 'order-1', 
          businessId: 'demo-business-1', 
          userId: 'demo-user-1', 
          userName: 'Demo Manager',
          items: [{ productId: 'cp_001', productName: 'Kitchen Degreaser', price: 29.99, quantity: 2, totalPrice: 59.98 }],
          totalCost: 59.98,
          deliveryAddress: 'Use business address',
          notes: 'Urgent delivery needed',
          status: 'pending',
          orderDate: new Date().toISOString(),
          expectedDelivery: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString()
        }
      ]);
      
      setTotalStats({ totalBusinesses: 2, totalUsers: 2, totalTemperatureLogs: 2, totalOrders: 1, complianceRate: 100 });
      setLoading(false);
      return;
    }

    try {
      const accessToken = localStorage.getItem('mygiene_access_token');
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-5325782b/admin/dashboard-data`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setBusinesses(data.businesses || []);
        setUsers(data.users || []);
        setTemperatureLogs(data.temperatureLogs || []);
        setProgressLogs(data.progressLogs || []);
        setCleaningOrders(data.cleaningOrders || []);
        setTotalStats(data.totalStats || {});
      } else {
        toast.error('Failed to load dashboard data');
      }
    } catch (error) {
      console.error('Dashboard data fetch error:', error);
      toast.error('Error loading dashboard data');
    } finally {
      setLoading(false);
    }
  };

  // Fetch cleaning products
  const fetchCleaningProducts = async () => {
    if (isDemoMode) {
      setCleaningProducts([
        { id: 'cp_001', name: 'Kitchen Degreaser', category: 'cleaning', brand: 'CleanPro', size: '5L', price: 29.99, description: 'Heavy-duty degreaser', inStock: true, minOrderQty: 1, supplier: 'Irish Cleaning Supplies' },
        { id: 'cp_002', name: 'Food Safe Sanitizer', category: 'sanitizing', brand: 'SafeClean', size: '750ml', price: 12.50, description: 'Food contact surface sanitizer', inStock: true, minOrderQty: 6, supplier: 'Irish Cleaning Supplies' }
      ]);
      return;
    }

    try {
      const accessToken = localStorage.getItem('mygiene_access_token');
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-5325782b/cleaning-products`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setCleaningProducts(data.products || []);
      } else {
        toast.error('Failed to load cleaning products');
      }
    } catch (error) {
      console.error('Cleaning products fetch error:', error);
      toast.error('Error loading cleaning products');
    }
  };

  useEffect(() => {
    fetchDashboardData();
    fetchCleaningProducts();
  }, []);

  // Add product to order
  const addToOrder = (productId: string) => {
    const existingItem = orderItems.find(item => item.productId === productId);
    if (existingItem) {
      setOrderItems(orderItems.map(item => 
        item.productId === productId 
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setOrderItems([...orderItems, { productId, quantity: 1 }]);
    }
  };

  // Remove product from order
  const removeFromOrder = (productId: string) => {
    setOrderItems(orderItems.filter(item => item.productId !== productId));
  };

  // Update quantity in order
  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromOrder(productId);
      return;
    }
    
    setOrderItems(orderItems.map(item => 
      item.productId === productId 
        ? { ...item, quantity }
        : item
    ));
  };

  // Calculate order total
  const calculateOrderTotal = () => {
    return orderItems.reduce((total, item) => {
      const product = cleaningProducts.find(p => p.id === item.productId);
      return total + (product ? product.price * item.quantity : 0);
    }, 0);
  };

  // Submit cleaning product order
  const submitOrder = async () => {
    if (orderItems.length === 0) {
      toast.error('Please add at least one product to your order');
      return;
    }

    if (isDemoMode) {
      toast.success('Demo mode: Order would be submitted successfully');
      setShowOrderForm(false);
      setOrderItems([]);
      setOrderAddress('');
      setOrderNotes('');
      return;
    }

    try {
      const accessToken = localStorage.getItem('mygiene_access_token');
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-5325782b/cleaning-orders`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          products: orderItems,
          deliveryAddress: orderAddress,
          notes: orderNotes
        })
      });

      if (response.ok) {
        toast.success('Order placed successfully');
        setShowOrderForm(false);
        setOrderItems([]);
        setOrderAddress('');
        setOrderNotes('');
        fetchDashboardData(); // Refresh data
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to place order');
      }
    } catch (error) {
      console.error('Order submission error:', error);
      toast.error('Error placing order');
    }
  };

  // Export data function
  const exportData = (dataType: string) => {
    let data: any[] = [];
    let filename = '';
    let headers: string[] = [];

    switch (dataType) {
      case 'temperature':
        data = temperatureLogs;
        headers = ['Date', 'Business', 'User', 'Zone', 'Equipment', 'Temperature', 'Compliant', 'Notes'];
        filename = 'temperature-logs';
        break;
      case 'progress':
        data = progressLogs;
        headers = ['Date', 'User', 'Business', 'Level', 'Module', 'Completed', 'Quiz Score'];
        filename = 'training-progress';
        break;
      case 'orders':
        data = cleaningOrders;
        headers = ['Order Date', 'Business', 'User', 'Total Cost', 'Status', 'Expected Delivery'];
        filename = 'cleaning-orders';
        break;
      default:
        return;
    }

    if (data.length === 0) {
      toast.error('No data to export');
      return;
    }

    const csvContent = [
      headers.join(','),
      ...data.map(row => {
        switch (dataType) {
          case 'temperature':
            const tempLog = row as TemperatureLog;
            const business = businesses.find(b => b.id === tempLog.businessId);
            return [
              new Date(tempLog.date).toLocaleString(),
              business?.name || 'Unknown',
              tempLog.userName,
              tempLog.zone,
              tempLog.equipmentType,
              tempLog.temperature.toString(),
              tempLog.isCompliant ? 'Yes' : 'No',
              tempLog.notes || ''
            ].join(',');
          case 'progress':
            const progLog = row as ProgressLog;
            const progBusiness = businesses.find(b => b.id === progLog.businessId);
            return [
              new Date(progLog.timestamp).toLocaleString(),
              progLog.userName,
              progBusiness?.name || 'Unknown',
              progLog.level,
              progLog.moduleId,
              progLog.completed ? 'Yes' : 'No',
              progLog.quizScore?.toString() || 'N/A'
            ].join(',');
          case 'orders':
            const order = row as CleaningOrder;
            const orderBusiness = businesses.find(b => b.id === order.businessId);
            return [
              new Date(order.orderDate).toLocaleString(),
              orderBusiness?.name || 'Unknown',
              order.userName,
              '€' + order.totalCost.toFixed(2),
              order.status,
              new Date(order.expectedDelivery).toLocaleString()
            ].join(',');
          default:
            return '';
        }
      })
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${filename}-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    
    toast.success('Data exported successfully');
  };

  const filteredBusinesses = businesses.filter(b => 
    b.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredUsers = users.filter(u =>
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.company?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
          <p className="text-muted-foreground">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="mb-2">HACCP+ System Administration</h1>
              <p className="text-muted-foreground">
                Comprehensive platform management and analytics
              </p>
            </div>
            {isDemoMode && (
              <Badge variant="outline" className="bg-blue-50 text-blue-600">
                Demo Mode
              </Badge>
            )}
          </div>
        </div>

        {/* System Overview Cards */}
        <div className="grid md:grid-cols-5 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Businesses</CardTitle>
              <Building2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalStats.totalBusinesses}</div>
              <p className="text-xs text-muted-foreground">
                Active businesses
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalStats.totalUsers}</div>
              <p className="text-xs text-muted-foreground">
                Platform users
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Temperature Logs</CardTitle>
              <Thermometer className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalStats.totalTemperatureLogs}</div>
              <p className="text-xs text-muted-foreground">
                Total recorded checks
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Cleaning Orders</CardTitle>
              <ShoppingCart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalStats.totalOrders}</div>
              <p className="text-xs text-muted-foreground">
                Product orders placed
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">System Compliance</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${totalStats.complianceRate >= 95 ? 'text-green-600' : totalStats.complianceRate >= 80 ? 'text-yellow-600' : 'text-red-600'}`}>
                {totalStats.complianceRate}%
              </div>
              <p className="text-xs text-muted-foreground">
                Overall compliance rate
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex space-x-3">
            <Button onClick={onNavigateToBusinessOnboarding} className="bg-green-600 hover:bg-green-700">
              <Building2 className="w-4 h-4 mr-2" />
              Onboard New Business
            </Button>
            {onNavigateToBilling && (
              <Button onClick={onNavigateToBilling} variant="outline">
                <CreditCard className="w-4 h-4 mr-2" />
                Billing Management
              </Button>
            )}
            <Button onClick={() => setShowOrderForm(true)} variant="outline" className="border-orange-200 text-orange-600 hover:bg-orange-50">
              <CleaningServices className="w-4 h-4 mr-2" />
              Order Cleaning Products
            </Button>
          </div>
        </div>

        {/* Tabs for different admin views */}
        <Tabs value={selectedTab} onValueChange={setSelectedTab}>
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="businesses">Businesses</TabsTrigger>
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="temperature">Temperature Logs</TabsTrigger>
            <TabsTrigger value="progress">Training Progress</TabsTrigger>
            <TabsTrigger value="cleaning">Cleaning Orders</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Recent Activity Dashboard */}
            <div className="grid lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Recent Temperature Logs</CardTitle>
                      <CardDescription>Latest compliance monitoring activity</CardDescription>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => exportData('temperature')}>
                      <Download className="w-4 h-4 mr-1" />
                      Export
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {temperatureLogs.slice(0, 5).map((log) => {
                      const business = businesses.find(b => b.id === log.businessId);
                      return (
                        <div key={log.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center space-x-3">
                            <div className={`w-3 h-3 rounded-full ${log.isCompliant ? 'bg-green-500' : 'bg-red-500'}`} />
                            <div>
                              <p className="font-medium">{log.userName} - {log.zone}</p>
                              <p className="text-sm text-muted-foreground">
                                {business?.name || 'Unknown Business'}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className={`font-bold ${log.isCompliant ? 'text-green-600' : 'text-red-600'}`}>
                              {log.temperature.toFixed(1)}°C
                            </div>
                            <Badge variant={log.isCompliant ? 'default' : 'destructive'} className={log.isCompliant ? 'bg-green-600 text-xs' : 'text-xs'}>
                              {log.isCompliant ? 'Compliant' : 'Non-Compliant'}
                            </Badge>
                          </div>
                        </div>
                      );
                    })}
                    {temperatureLogs.length === 0 && (
                      <p className="text-center text-muted-foreground py-8">
                        No temperature logs recorded yet
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Recent Training Activity</CardTitle>
                      <CardDescription>Latest progress across all users</CardDescription>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => exportData('progress')}>
                      <Download className="w-4 h-4 mr-1" />
                      Export
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {progressLogs.slice(0, 5).map((log) => {
                      const business = businesses.find(b => b.id === log.businessId);
                      return (
                        <div key={log.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center space-x-3">
                            <Award className="w-5 h-5 text-blue-600" />
                            <div>
                              <p className="font-medium">{log.userName}</p>
                              <p className="text-sm text-muted-foreground">
                                {business?.name || 'Unknown Business'}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-medium text-blue-600">
                              {log.level.toUpperCase()} - {log.moduleId}
                            </div>
                            <Badge className="bg-blue-600 text-xs">
                              {log.completed ? 'Completed' : 'In Progress'}
                            </Badge>
                          </div>
                        </div>
                      );
                    })}
                    {progressLogs.length === 0 && (
                      <p className="text-center text-muted-foreground py-8">
                        No training activity recorded yet
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="businesses" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Business Management</CardTitle>
                    <CardDescription>Manage all businesses on the platform</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <Search className="w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Search businesses..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="max-w-md"
                    />
                  </div>
                  
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Business Name</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead>Owner</TableHead>
                          <TableHead>Subscription</TableHead>
                          <TableHead>Created</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredBusinesses.map((business) => {
                          const owner = users.find(u => u.id === business.ownerId);
                          return (
                            <TableRow key={business.id}>
                              <TableCell className="font-medium">{business.name}</TableCell>
                              <TableCell className="capitalize">{business.type}</TableCell>
                              <TableCell>{owner?.fullName || 'Unknown'}</TableCell>
                              <TableCell>
                                <Badge variant="outline">
                                  Level {business.subscription?.level || 1}
                                </Badge>
                              </TableCell>
                              <TableCell>{new Date(business.createdAt).toLocaleDateString()}</TableCell>
                              <TableCell>
                                <Badge className="bg-green-600">
                                  {business.subscription?.status || 'active'}
                                </Badge>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="users" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>User Management</CardTitle>
                    <CardDescription>Monitor all platform users</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <Search className="w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Search users..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="max-w-md"
                    />
                  </div>
                  
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead>Email</TableHead>
                          <TableHead>Business</TableHead>
                          <TableHead>Role</TableHead>
                          <TableHead>Training Progress</TableHead>
                          <TableHead>Last Activity</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredUsers.map((user) => {
                          const business = businesses.find(b => b.id === user.businessId);
                          const progress = user.trainingProgress;
                          const totalProgress = progress ? 
                            Math.round(((progress.level1?.completed || 0) + (progress.level2?.completed || 0) + (progress.level3?.completed || 0)) / 
                            ((progress.level1?.total || 6) + (progress.level2?.total || 8) + (progress.level3?.total || 12)) * 100) : 0;
                          
                          return (
                            <TableRow key={user.id}>
                              <TableCell className="font-medium">{user.name}</TableCell>
                              <TableCell>{user.email}</TableCell>
                              <TableCell>{business?.name || user.company || 'Unknown'}</TableCell>
                              <TableCell>
                                <Badge variant="outline" className="capitalize">
                                  {user.role.replace('-', ' ')}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center space-x-2">
                                  <div className="w-16 bg-gray-200 rounded-full h-2">
                                    <div 
                                      className="bg-green-600 h-2 rounded-full" 
                                      style={{ width: `${totalProgress}%` }}
                                    ></div>
                                  </div>
                                  <span className="text-sm">{totalProgress}%</span>
                                </div>
                              </TableCell>
                              <TableCell>
                                Never
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="temperature" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Temperature Monitoring Database</CardTitle>
                    <CardDescription>Live HACCP+ temperature compliance records</CardDescription>
                  </div>
                  <Button onClick={() => exportData('temperature')} className="bg-green-600 hover:bg-green-700">
                    <Download className="w-4 h-4 mr-2" />
                    Export Data
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date & Time</TableHead>
                        <TableHead>Business</TableHead>
                        <TableHead>User</TableHead>
                        <TableHead>Zone</TableHead>
                        <TableHead>Equipment</TableHead>
                        <TableHead>Temperature</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {temperatureLogs.slice(0, 50).map((log) => {
                        const business = businesses.find(b => b.id === log.businessId);
                        return (
                          <TableRow key={log.id}>
                            <TableCell>
                              <div>
                                <div className="font-medium">
                                  {new Date(log.date).toLocaleDateString()}
                                </div>
                                <div className="text-sm text-muted-foreground">
                                  {new Date(log.date).toLocaleTimeString()}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>{business?.name || 'Unknown'}</TableCell>
                            <TableCell>{log.userName}</TableCell>
                            <TableCell>{log.zone}</TableCell>
                            <TableCell className="capitalize">{log.equipmentType}</TableCell>
                            <TableCell>
                              <span className={`font-medium ${log.isCompliant ? 'text-green-600' : 'text-red-600'}`}>
                                {log.temperature.toFixed(1)}°C
                              </span>
                            </TableCell>
                            <TableCell>
                              <Badge variant={log.isCompliant ? 'default' : 'destructive'} className={log.isCompliant ? 'bg-green-600' : ''}>
                                {log.isCompliant ? 'Compliant' : 'Non-Compliant'}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                      {temperatureLogs.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                            No temperature logs found
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="progress" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Training Progress Database</CardTitle>
                    <CardDescription>Live user learning analytics and completion tracking</CardDescription>
                  </div>
                  <Button onClick={() => exportData('progress')} className="bg-blue-600 hover:bg-blue-700">
                    <Download className="w-4 h-4 mr-2" />
                    Export Data
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date & Time</TableHead>
                        <TableHead>User</TableHead>
                        <TableHead>Business</TableHead>
                        <TableHead>Level</TableHead>
                        <TableHead>Module</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Quiz Score</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {progressLogs.slice(0, 50).map((log) => {
                        const business = businesses.find(b => b.id === log.businessId);
                        return (
                          <TableRow key={log.id}>
                            <TableCell>
                              <div>
                                <div className="font-medium">
                                  {new Date(log.timestamp).toLocaleDateString()}
                                </div>
                                <div className="text-sm text-muted-foreground">
                                  {new Date(log.timestamp).toLocaleTimeString()}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>{log.userName}</TableCell>
                            <TableCell>{business?.name || 'Unknown'}</TableCell>
                            <TableCell>
                              <Badge variant="outline" className="uppercase">
                                {log.level}
                              </Badge>
                            </TableCell>
                            <TableCell>{log.moduleId}</TableCell>
                            <TableCell>
                              <Badge className={log.completed ? 'bg-green-600' : 'bg-yellow-600'}>
                                {log.completed ? 'Completed' : 'In Progress'}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {log.quizScore ? `${log.quizScore}%` : 'N/A'}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                      {progressLogs.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                            No progress logs found
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="cleaning" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Cleaning Product Orders</CardTitle>
                    <CardDescription>Live order management and fulfillment tracking</CardDescription>
                  </div>
                  <div className="flex space-x-2">
                    <Button onClick={() => setShowOrderForm(true)} className="bg-orange-600 hover:bg-orange-700">
                      <Plus className="w-4 h-4 mr-2" />
                      New Order
                    </Button>
                    <Button onClick={() => exportData('orders')} variant="outline">
                      <Download className="w-4 h-4 mr-2" />
                      Export Data
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Order Date</TableHead>
                        <TableHead>Business</TableHead>
                        <TableHead>Ordered By</TableHead>
                        <TableHead>Items</TableHead>
                        <TableHead>Total Cost</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Expected Delivery</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {cleaningOrders.map((order) => {
                        const business = businesses.find(b => b.id === order.businessId);
                        return (
                          <TableRow key={order.id}>
                            <TableCell>
                              <div>
                                <div className="font-medium">
                                  {new Date(order.orderDate).toLocaleDateString()}
                                </div>
                                <div className="text-sm text-muted-foreground">
                                  {new Date(order.orderDate).toLocaleTimeString()}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>{business?.name || 'Unknown'}</TableCell>
                            <TableCell>{order.userName}</TableCell>
                            <TableCell>
                              <div className="text-sm">
                                {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                                <div className="text-muted-foreground">
                                  {order.items[0]?.productName}
                                  {order.items.length > 1 && ` +${order.items.length - 1} more`}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className="font-medium">€{order.totalCost.toFixed(2)}</TableCell>
                            <TableCell>
                              <Badge 
                                variant={order.status === 'delivered' ? 'default' : order.status === 'pending' ? 'secondary' : 'outline'}
                                className={order.status === 'delivered' ? 'bg-green-600' : order.status === 'shipped' ? 'bg-blue-600 text-white' : ''}
                              >
                                {order.status}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {new Date(order.expectedDelivery).toLocaleDateString()}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                      {cleaningOrders.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                            No cleaning orders found
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Cleaning Product Order Modal */}
        {showOrderForm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
              <CardHeader>
                <CardTitle>Order Cleaning Products</CardTitle>
                <CardDescription>
                  Select products for your HACCP+ compliance needs
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Product Catalog */}
                <div>
                  <h3 className="font-medium mb-4">Available Products</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    {cleaningProducts.map((product) => (
                      <div key={product.id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h4 className="font-medium">{product.name}</h4>
                            <p className="text-sm text-muted-foreground">{product.brand} - {product.size}</p>
                            <p className="text-xs text-muted-foreground mt-1">{product.description}</p>
                          </div>
                          <Badge className="capitalize">{product.category}</Badge>
                        </div>
                        <div className="flex justify-between items-center mt-3">
                          <div>
                            <span className="text-lg font-bold">€{product.price}</span>
                            <p className="text-xs text-muted-foreground">Min. qty: {product.minOrderQty}</p>
                          </div>
                          <Button 
                            onClick={() => addToOrder(product.id)}
                            size="sm"
                            className="bg-orange-600 hover:bg-orange-700"
                          >
                            <Plus className="w-4 h-4 mr-1" />
                            Add
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Order Summary */}
                {orderItems.length > 0 && (
                  <div>
                    <h3 className="font-medium mb-4">Order Summary</h3>
                    <div className="border rounded-lg p-4 space-y-3">
                      {orderItems.map((item) => {
                        const product = cleaningProducts.find(p => p.id === item.productId);
                        if (!product) return null;
                        
                        return (
                          <div key={item.productId} className="flex justify-between items-center">
                            <div>
                              <p className="font-medium">{product.name}</p>
                              <p className="text-sm text-muted-foreground">€{product.price} each</p>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                              >
                                -
                              </Button>
                              <span className="w-8 text-center">{item.quantity}</span>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                              >
                                +
                              </Button>
                              <span className="ml-4 font-medium">€{(product.price * item.quantity).toFixed(2)}</span>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => removeFromOrder(item.productId)}
                              >
                                Remove
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                      
                      <div className="border-t pt-3 mt-3">
                        <div className="flex justify-between items-center font-bold text-lg">
                          <span>Total:</span>
                          <span>€{calculateOrderTotal().toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Delivery Details */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Delivery Address (Optional)</label>
                    <Input
                      placeholder="Leave blank to use business address"
                      value={orderAddress}
                      onChange={(e) => setOrderAddress(e.target.value)}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">Order Notes (Optional)</label>
                    <Input
                      placeholder="Special delivery instructions or notes"
                      value={orderNotes}
                      onChange={(e) => setOrderNotes(e.target.value)}
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="flex justify-end space-x-3 pt-4 border-t">
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setShowOrderForm(false);
                      setOrderItems([]);
                      setOrderAddress('');
                      setOrderNotes('');
                    }}
                  >
                    Cancel
                  </Button>
                  <Button 
                    onClick={submitOrder}
                    className="bg-green-600 hover:bg-green-700"
                    disabled={orderItems.length === 0}
                  >
                    <ShoppingCart className="w-4 h-4 mr-2" />
                    Place Order (€{calculateOrderTotal().toFixed(2)})
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}