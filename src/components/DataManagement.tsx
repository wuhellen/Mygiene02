import React, { useState, useEffect } from 'react';
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { 
  Database, 
  Download, 
  Upload, 
  Calendar,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Filter,
  Search,
  BarChart3,
  FileText,
  Server,
  HardDrive,
  Cloud
} from "lucide-react";
import { useLanguage } from '../utils/languageContext';

interface TemperatureLog {
  id: string;
  userId: string;
  userName: string;
  businessId: string;
  date: Date;
  zone: string;
  equipmentType: 'fridge' | 'freezer';
  temperature: number;
  isCompliant: boolean;
  action?: 'rerecord' | 'notify_manager' | 'none';
  notes?: string;
}

interface DeliveryLog {
  id: string;
  userId: string;
  userName: string;
  businessId: string;
  supplierId: string;
  productId: string;
  deliveryNumber: string;
  batchCode: string;
  deliveryDate: Date;
  quantity: number;
  unitCost: number;
  totalCost: number;
  temperature: number;
  isCompliant: boolean;
  expiryDate: Date;
  notes?: string;
  signature: string;
  photos?: string[];
  status: 'accepted' | 'rejected' | 'partial';
  rejectionReason?: string;
  wasteAmount?: number;
  wasteCost?: number;
}

interface DataManagementProps {
  user: any;
  temperatureLogs: TemperatureLog[];
  deliveryLogs: DeliveryLog[];
  onBack: () => void;
}

const DataManagement: React.FC<DataManagementProps> = ({ 
  user, 
  temperatureLogs = [], 
  deliveryLogs = [], 
  onBack 
}) => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState('overview');
  const [dateRange, setDateRange] = useState('7days');
  const [exportFormat, setExportFormat] = useState<'csv' | 'excel' | 'pdf'>('csv');

  // Demo data for illustration
  const [demoTemperatureLogs] = useState<TemperatureLog[]>([
    {
      id: '1',
      userId: user.id,
      userName: user.name,
      businessId: user.businessId || 'demo-business',
      date: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
      zone: 'Kitchen Fridge',
      equipmentType: 'fridge',
      temperature: 4.2,
      isCompliant: true,
      notes: 'Regular check'
    },
    {
      id: '2',
      userId: user.id,
      userName: user.name,
      businessId: user.businessId || 'demo-business',
      date: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
      zone: 'Walk-in Freezer',
      equipmentType: 'freezer',
      temperature: -18.5,
      isCompliant: true
    },
    {
      id: '3',
      userId: user.id,
      userName: user.name,
      businessId: user.businessId || 'demo-business',
      date: new Date(Date.now() - 12 * 60 * 60 * 1000), // 12 hours ago
      zone: 'Display Fridge',
      equipmentType: 'fridge',
      temperature: 6.8,
      isCompliant: false,
      action: 'notify_manager',
      notes: 'Temperature above acceptable range - maintenance required'
    }
  ]);

  const [demoDeliveryLogs] = useState<DeliveryLog[]>([
    {
      id: '1',
      userId: user.id,
      userName: user.name,
      businessId: user.businessId || 'demo-business',
      supplierId: '1',
      productId: '1',
      deliveryNumber: 'DEL-2024-001',
      batchCode: 'SF240127A',
      deliveryDate: new Date(Date.now() - 24 * 60 * 60 * 1000), // Yesterday
      quantity: 5,
      unitCost: 12.50,
      totalCost: 62.50,
      temperature: 2.1,
      isCompliant: true,
      expiryDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      signature: 'J.Smith',
      status: 'accepted'
    },
    {
      id: '2',
      userId: user.id,
      userName: user.name,
      businessId: user.businessId || 'demo-business',
      supplierId: '2',
      productId: '2',
      deliveryNumber: 'DEL-2024-002',
      batchCode: 'OL240128B',
      deliveryDate: new Date(Date.now() - 12 * 60 * 60 * 1000), // 12 hours ago
      quantity: 20,
      unitCost: 2.50,
      totalCost: 50.00,
      temperature: 8.5,
      isCompliant: false,
      expiryDate: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000),
      signature: 'J.Smith',
      status: 'rejected',
      rejectionReason: 'Temperature too high',
      wasteAmount: 20,
      wasteCost: 50.00
    }
  ]);

  // Use demo data if no real data provided
  const allTemperatureLogs = temperatureLogs.length > 0 ? temperatureLogs : demoTemperatureLogs;
  const allDeliveryLogs = deliveryLogs.length > 0 ? deliveryLogs : demoDeliveryLogs;

  // Storage location information
  const getStorageInfo = () => {
    return {
      current: 'Browser Memory + LocalStorage',
      recommended: 'Supabase Database',
      backup: 'AWS S3 + PostgreSQL',
      realTime: 'WebSocket connections',
      capacity: {
        temperatureLogs: allTemperatureLogs.length,
        deliveryLogs: allDeliveryLogs.length,
        totalRecords: allTemperatureLogs.length + allDeliveryLogs.length
      }
    };
  };

  // Export functionality
  const handleExport = (dataType: 'temperature' | 'delivery' | 'all', format: 'csv' | 'excel' | 'pdf') => {
    const data = dataType === 'temperature' ? allTemperatureLogs : 
                 dataType === 'delivery' ? allDeliveryLogs : 
                 [...allTemperatureLogs, ...allDeliveryLogs];

    // Convert data to CSV format (simplified example)
    if (format === 'csv') {
      const headers = dataType === 'temperature' 
        ? ['Date', 'Zone', 'Equipment', 'Temperature', 'Compliant', 'Notes']
        : ['Date', 'Delivery Number', 'Product', 'Quantity', 'Temperature', 'Status', 'Cost'];
      
      const csvContent = [
        headers.join(','),
        ...data.map(row => {
          if (dataType === 'temperature' && 'zone' in row) {
            return [
              new Date(row.date).toISOString(),
              row.zone,
              row.equipmentType,
              row.temperature,
              row.isCompliant,
              row.notes || ''
            ].join(',');
          } else if (dataType === 'delivery' && 'deliveryNumber' in row) {
            return [
              new Date(row.deliveryDate).toISOString(),
              row.deliveryNumber,
              row.productId,
              row.quantity,
              row.temperature,
              row.status,
              row.totalCost
            ].join(',');
          }
          return '';
        })
      ].join('\n');

      // Create and download CSV file
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${dataType}_data_${new Date().toISOString().split('T')[0]}.${format}`;
      a.click();
      window.URL.revokeObjectURL(url);
    }
  };

  const storageInfo = getStorageInfo();

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <Button 
            variant="ghost" 
            onClick={onBack} 
            className="p-0 h-auto font-normal text-muted-foreground hover:text-foreground mb-4"
          >
            ← Back to Dashboard
          </Button>
          <div className="flex items-center justify-between">
            <div>
              <h1>Data Management & Storage</h1>
              <p className="text-muted-foreground">
                Access, export, and manage your HACCP compliance data
              </p>
            </div>
            <Badge variant="outline" className="px-4 py-2">
              <Database className="w-4 h-4 mr-2" />
              {storageInfo.capacity.totalRecords} Total Records
            </Badge>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Storage Overview</TabsTrigger>
            <TabsTrigger value="temperature">Temperature Data</TabsTrigger>
            <TabsTrigger value="deliveries">Delivery Data</TabsTrigger>
            <TabsTrigger value="export">Export & Access</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card className="border-l-4 border-l-blue-500">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Current Storage</CardTitle>
                  <HardDrive className="h-4 w-4 text-blue-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-blue-700">{storageInfo.current}</div>
                  <p className="text-xs text-blue-600 mt-1">
                    Data stored locally in browser
                  </p>
                </CardContent>
              </Card>

              <Card className="border-l-4 border-l-green-500">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Temperature Logs</CardTitle>
                  <BarChart3 className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-700">{storageInfo.capacity.temperatureLogs}</div>
                  <p className="text-xs text-green-600 mt-1">
                    Active temperature records
                  </p>
                </CardContent>
              </Card>

              <Card className="border-l-4 border-l-orange-500">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Delivery Logs</CardTitle>
                  <FileText className="h-4 w-4 text-orange-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-orange-700">{storageInfo.capacity.deliveryLogs}</div>
                  <p className="text-xs text-orange-600 mt-1">
                    Recorded delivery entries
                  </p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Server className="w-5 h-5" />
                  <span>Data Storage Architecture</span>
                </CardTitle>
                <CardDescription>
                  Current and recommended storage solutions for your HACCP data
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium mb-3 text-red-600">⚠️ Current Implementation</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Storage Type:</span>
                        <Badge variant="destructive">Browser Memory</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span>Persistence:</span>
                        <Badge variant="destructive">Temporary</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span>Backup:</span>
                        <Badge variant="destructive">None</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span>Multi-Device:</span>
                        <Badge variant="destructive">No</Badge>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-3 text-green-600">✅ Production Ready</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Storage Type:</span>
                        <Badge className="bg-green-600">PostgreSQL Database</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span>Persistence:</span>
                        <Badge className="bg-green-600">Permanent</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span>Backup:</span>
                        <Badge className="bg-green-600">Automated</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span>Multi-Device:</span>
                        <Badge className="bg-green-600">Yes</Badge>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <h4 className="font-medium mb-2">Upgrade to Production Storage</h4>
                  <p className="text-sm text-muted-foreground mb-3">
                    Connect to Supabase for permanent, secure, and compliant data storage
                  </p>
                  <Button className="bg-green-600 hover:bg-green-700">
                    <Cloud className="w-4 h-4 mr-2" />
                    Connect to Supabase
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="temperature" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Temperature Monitoring Data</CardTitle>
                <CardDescription>
                  All temperature logs recorded across your business zones
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {allTemperatureLogs.map((log) => (
                    <div key={log.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className={`w-3 h-3 rounded-full ${log.isCompliant ? 'bg-green-500' : 'bg-red-500'}`} />
                        <div>
                          <p className="font-medium">{log.zone}</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(log.date).toLocaleString()} • {log.equipmentType}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`font-bold ${log.isCompliant ? 'text-green-600' : 'text-red-600'}`}>
                          {log.temperature}°C
                        </p>
                        <Badge variant={log.isCompliant ? 'default' : 'destructive'} className="text-xs">
                          {log.isCompliant ? 'Compliant' : 'Alert'}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="deliveries" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Delivery Management Data</CardTitle>
                <CardDescription>
                  All delivery records with supplier and product information
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {allDeliveryLogs.map((log) => (
                    <div key={log.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className={`w-3 h-3 rounded-full ${
                          log.status === 'accepted' ? 'bg-green-500' : 
                          log.status === 'rejected' ? 'bg-red-500' : 'bg-yellow-500'
                        }`} />
                        <div>
                          <p className="font-medium">{log.deliveryNumber}</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(log.deliveryDate).toLocaleDateString()} • Batch: {log.batchCode}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">€{log.totalCost.toFixed(2)}</p>
                        <Badge 
                          variant={log.status === 'accepted' ? 'default' : 'destructive'}
                          className="text-xs"
                        >
                          {log.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="export" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Download className="w-5 h-5" />
                    <span>Export Data</span>
                  </CardTitle>
                  <CardDescription>
                    Download your HACCP compliance data for reporting and analysis
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Export Format</label>
                    <select 
                      value={exportFormat} 
                      onChange={(e) => setExportFormat(e.target.value as 'csv' | 'excel' | 'pdf')}
                      className="w-full px-3 py-2 border border-border rounded-md bg-background"
                    >
                      <option value="csv">CSV (Excel Compatible)</option>
                      <option value="excel">Excel Workbook</option>
                      <option value="pdf">PDF Report</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Date Range</label>
                    <select 
                      value={dateRange} 
                      onChange={(e) => setDateRange(e.target.value)}
                      className="w-full px-3 py-2 border border-border rounded-md bg-background"
                    >
                      <option value="7days">Last 7 days</option>
                      <option value="30days">Last 30 days</option>
                      <option value="3months">Last 3 months</option>
                      <option value="all">All time</option>
                    </select>
                  </div>

                  <div className="space-y-3">
                    <Button 
                      onClick={() => handleExport('temperature', exportFormat)}
                      className="w-full justify-start"
                      variant="outline"
                    >
                      <BarChart3 className="w-4 h-4 mr-2" />
                      Export Temperature Data
                    </Button>
                    <Button 
                      onClick={() => handleExport('delivery', exportFormat)}
                      className="w-full justify-start"
                      variant="outline"
                    >
                      <FileText className="w-4 h-4 mr-2" />
                      Export Delivery Data
                    </Button>
                    <Button 
                      onClick={() => handleExport('all', exportFormat)}
                      className="w-full justify-start bg-green-600 hover:bg-green-700"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Export All Data
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Upload className="w-5 h-5" />
                    <span>Data Access Methods</span>
                  </CardTitle>
                  <CardDescription>
                    Ways to access your compliance data
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <Database className="w-4 h-4 text-blue-600" />
                        <span className="font-medium">Live Dashboard</span>
                      </div>
                      <Badge className="bg-green-600">Active</Badge>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <FileText className="w-4 h-4 text-orange-600" />
                        <span className="font-medium">Scheduled Reports</span>
                      </div>
                      <Badge variant="outline">Available</Badge>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <Server className="w-4 h-4 text-purple-600" />
                        <span className="font-medium">API Access</span>
                      </div>
                      <Badge variant="outline">Pro Plan</Badge>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <Cloud className="w-4 h-4 text-teal-600" />
                        <span className="font-medium">Cloud Backup</span>
                      </div>
                      <Badge variant="outline">Enterprise</Badge>
                    </div>
                  </div>

                  <div className="pt-4 border-t">
                    <p className="text-sm text-muted-foreground mb-3">
                      Need advanced data access? Contact support for API documentation and enterprise features.
                    </p>
                    <Button variant="outline" className="w-full">
                      Contact Support
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default DataManagement;