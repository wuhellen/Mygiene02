import React, { useState } from 'react';
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Textarea } from "./ui/textarea";
import { ArrowLeft, Package, AlertTriangle, TrendingDown, Plus, Camera, CheckCircle } from "lucide-react";
import { Alert, AlertDescription } from "./ui/alert";
import { User, Business, CleaningProduct, CleaningStock, CleaningUsageLog, StockAlert } from '../types';

interface CleaningManagementProps {
  user: User;
  business?: Business;
  cleaningProducts: CleaningProduct[];
  cleaningStock: CleaningStock[];
  cleaningUsage: CleaningUsageLog[];
  stockAlerts: StockAlert[];
  onLogUsage: (usage: Omit<CleaningUsageLog, 'id' | 'userId' | 'userName' | 'businessId'>) => void;
  onCreateAlert: (alert: Omit<StockAlert, 'id' | 'businessId' | 'createdAt'>) => void;
  onBack: () => void;
}

export function CleaningManagement({
  user,
  business,
  cleaningProducts,
  cleaningStock,
  cleaningUsage,
  stockAlerts,
  onLogUsage,
  onCreateAlert,
  onBack
}: CleaningManagementProps) {
  const [usageForm, setUsageForm] = useState({
    productId: '',
    zone: '',
    quantityUsed: 0,
    usageType: 'routine_cleaning' as 'routine_cleaning' | 'deep_clean' | 'incident_response' | 'sanitization',
    notes: ''
  });

  // Get business zones for dropdown
  const businessZones = business?.customZones.map(zone => zone.name) || [
    'Kitchen Area', 'Dining Area', 'Storage', 'Restrooms', 'Reception'
  ];

  // Filter data for current business
  const businessProducts = cleaningProducts.filter(p => p.id); // In real app, filter by business
  const businessStock = cleaningStock.filter(s => s.businessId === (user.businessId || 'default'));
  const businessUsage = cleaningUsage.filter(u => u.businessId === (user.businessId || 'default'));
  const businessAlerts = stockAlerts.filter(a => a.businessId === (user.businessId || 'default') && a.status === 'pending');

  // Get today's usage
  const today = new Date();
  const todayUsage = businessUsage.filter(usage => {
    const usageDate = new Date(usage.date);
    return usageDate.toDateString() === today.toDateString();
  });

  // Get low stock items
  const lowStockItems = businessStock.filter(stock => {
    return stock.currentStock <= stock.minimumThreshold;
  });

  const handleUsageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!usageForm.productId || !usageForm.zone || usageForm.quantityUsed <= 0) return;

    onLogUsage({
      productId: usageForm.productId,
      zone: usageForm.zone,
      quantityUsed: usageForm.quantityUsed,
      usageType: usageForm.usageType,
      date: new Date(),
      notes: usageForm.notes || undefined
    });

    // Check if this usage puts stock below threshold
    const stockItem = businessStock.find(s => s.productId === usageForm.productId);
    if (stockItem) {
      const newStock = stockItem.currentStock - usageForm.quantityUsed;
      if (newStock <= stockItem.minimumThreshold) {
        const product = businessProducts.find(p => p.id === usageForm.productId);
        onCreateAlert({
          productId: usageForm.productId,
          alertType: 'low_stock',
          currentStock: newStock,
          threshold: stockItem.minimumThreshold,
          status: 'pending'
        });
      }
    }

    // Reset form
    setUsageForm({
      productId: '',
      zone: '',
      quantityUsed: 0,
      usageType: 'routine_cleaning',
      notes: ''
    });
  };

  const getProductName = (productId: string) => {
    const product = businessProducts.find(p => p.id === productId);
    return product ? `${product.brand} ${product.name}` : 'Unknown Product';
  };

  const getStockLevel = (productId: string) => {
    const stock = businessStock.find(s => s.productId === productId);
    return stock ? stock.currentStock : 0;
  };

  const getStockStatus = (productId: string) => {
    const stock = businessStock.find(s => s.productId === productId);
    if (!stock) return 'unknown';
    
    const percentage = (stock.currentStock / stock.maximumCapacity) * 100;
    if (stock.currentStock <= stock.minimumThreshold) return 'critical';
    if (percentage <= 25) return 'low';
    if (percentage <= 50) return 'medium';
    return 'good';
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-6">
          <Button 
            variant="ghost" 
            onClick={onBack}
            className="p-0 h-auto font-normal text-muted-foreground hover:text-foreground mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
          <h1 className="mb-2">Cleaning & Sanitation Management</h1>
          <p className="text-muted-foreground">
            Track cleaning product usage, stock levels, and maintain compliance records
          </p>
        </div>

        {/* Alerts */}
        {businessAlerts.length > 0 && (
          <Alert className="mb-6 border-yellow-200 bg-yellow-50">
            <AlertTriangle className="h-4 w-4 text-yellow-600" />
            <AlertDescription className="text-yellow-800">
              You have {businessAlerts.length} stock alert(s) requiring attention. 
              {lowStockItems.length > 0 && ` ${lowStockItems.length} item(s) are running low.`}
            </AlertDescription>
          </Alert>
        )}

        {/* Quick Stats */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Today's Usage</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{todayUsage.length}</div>
              <p className="text-xs text-muted-foreground">
                Cleaning activities logged
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Low Stock Items</CardTitle>
              <TrendingDown className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${lowStockItems.length > 0 ? 'text-red-600' : 'text-green-600'}`}>
                {lowStockItems.length}
              </div>
              <p className="text-xs text-muted-foreground">
                Require restocking
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Products</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{businessStock.length}</div>
              <p className="text-xs text-muted-foreground">
                In inventory
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Alerts</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${businessAlerts.length > 0 ? 'text-yellow-600' : 'text-green-600'}`}>
                {businessAlerts.length}
              </div>
              <p className="text-xs text-muted-foreground">
                Need attention
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="log-usage" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="log-usage">Log Usage</TabsTrigger>
            <TabsTrigger value="stock-levels">Stock Levels</TabsTrigger>
            <TabsTrigger value="usage-history">Usage History</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="log-usage" className="space-y-6">
            {/* Usage Logging Form */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Plus className="w-5 h-5" />
                  <span>Log Cleaning Activity</span>
                </CardTitle>
                <CardDescription>
                  Record cleaning product usage for compliance and inventory tracking
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleUsageSubmit} className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="product">Cleaning Product *</Label>
                      <Select value={usageForm.productId} onValueChange={(value) => setUsageForm({ ...usageForm, productId: value })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a cleaning product" />
                        </SelectTrigger>
                        <SelectContent>
                          {businessProducts.map((product) => (
                            <SelectItem key={product.id} value={product.id}>
                              {product.brand} {product.name} ({product.unitSize})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="zone">Area/Zone *</Label>
                      <Select value={usageForm.zone} onValueChange={(value) => setUsageForm({ ...usageForm, zone: value })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select area" />
                        </SelectTrigger>
                        <SelectContent>
                          {businessZones.map((zone) => (
                            <SelectItem key={zone} value={zone}>
                              {zone}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="quantity">Quantity Used *</Label>
                      <Input
                        id="quantity"
                        type="number"
                        step="0.1"
                        min="0"
                        value={usageForm.quantityUsed}
                        onChange={(e) => setUsageForm({ ...usageForm, quantityUsed: parseFloat(e.target.value) || 0 })}
                        placeholder="Amount used (ml, units, etc.)"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="usage-type">Usage Type *</Label>
                      <Select value={usageForm.usageType} onValueChange={(value) => setUsageForm({ ...usageForm, usageType: value as any })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="routine_cleaning">Routine Cleaning</SelectItem>
                          <SelectItem value="deep_clean">Deep Clean</SelectItem>
                          <SelectItem value="incident_response">Incident Response</SelectItem>
                          <SelectItem value="sanitization">Sanitization</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="notes">Notes (Optional)</Label>
                    <Textarea
                      id="notes"
                      value={usageForm.notes}
                      onChange={(e) => setUsageForm({ ...usageForm, notes: e.target.value })}
                      placeholder="Additional details about the cleaning activity..."
                      rows={3}
                    />
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full bg-green-600 hover:bg-green-700"
                    disabled={!usageForm.productId || !usageForm.zone || usageForm.quantityUsed <= 0}
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Log Cleaning Activity
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Today's Activities */}
            <Card>
              <CardHeader>
                <CardTitle>Today's Cleaning Activities</CardTitle>
                <CardDescription>
                  {todayUsage.length} activities logged today
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {todayUsage.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">
                      No cleaning activities logged today
                    </p>
                  ) : (
                    todayUsage
                      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                      .map((usage) => (
                        <div key={usage.id} className="border rounded-lg p-4 space-y-2">
                          <div className="flex items-center justify-between">
                            <div>
                              <h4 className="font-medium">{getProductName(usage.productId)}</h4>
                              <p className="text-sm text-muted-foreground">
                                {usage.zone} • {usage.quantityUsed} units • {new Date(usage.date).toLocaleTimeString()}
                              </p>
                            </div>
                            <Badge variant="outline" className="capitalize">
                              {usage.usageType.replace('_', ' ')}
                            </Badge>
                          </div>
                          
                          {usage.notes && (
                            <div className="pt-2 border-t">
                              <p className="text-sm text-muted-foreground">
                                <strong>Notes:</strong> {usage.notes}
                              </p>
                            </div>
                          )}
                        </div>
                      ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="stock-levels" className="space-y-6">
            {/* Stock Overview */}
            <Card>
              <CardHeader>
                <CardTitle>Current Stock Levels</CardTitle>
                <CardDescription>
                  Monitor cleaning product inventory and stock alerts
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Product</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Current Stock</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead>Last Restocked</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {businessStock.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                            No stock items found
                          </TableCell>
                        </TableRow>
                      ) : (
                        businessStock.map((stock) => {
                          const product = businessProducts.find(p => p.id === stock.productId);
                          const status = getStockStatus(stock.productId);
                          
                          return (
                            <TableRow key={stock.id}>
                              <TableCell>
                                <div>
                                  <p className="font-medium">{product?.brand} {product?.name}</p>
                                  <p className="text-sm text-muted-foreground">{product?.unitSize}</p>
                                </div>
                              </TableCell>
                              <TableCell className="capitalize">{product?.category}</TableCell>
                              <TableCell>
                                <div>
                                  <p className="font-medium">{stock.currentStock}</p>
                                  <p className="text-sm text-muted-foreground">
                                    Min: {stock.minimumThreshold} | Max: {stock.maximumCapacity}
                                  </p>
                                </div>
                              </TableCell>
                              <TableCell>
                                <Badge 
                                  variant={
                                    status === 'critical' ? 'destructive' : 
                                    status === 'low' ? 'secondary' : 
                                    'default'
                                  }
                                  className={
                                    status === 'good' ? 'bg-green-600' : 
                                    status === 'medium' ? 'bg-blue-600' : ''
                                  }
                                >
                                  {status === 'critical' ? 'Critical' : 
                                   status === 'low' ? 'Low' : 
                                   status === 'medium' ? 'Medium' : 'Good'}
                                </Badge>
                              </TableCell>
                              <TableCell>{stock.location}</TableCell>
                              <TableCell>{new Date(stock.lastRestocked).toLocaleDateString()}</TableCell>
                            </TableRow>
                          );
                        })
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="usage-history" className="space-y-6">
            {/* Usage History */}
            <Card>
              <CardHeader>
                <CardTitle>Cleaning Usage History</CardTitle>
                <CardDescription>
                  Complete record of cleaning product usage
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date & Time</TableHead>
                        <TableHead>Staff Member</TableHead>
                        <TableHead>Product</TableHead>
                        <TableHead>Zone</TableHead>
                        <TableHead>Quantity</TableHead>
                        <TableHead>Type</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {businessUsage.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                            No usage records found
                          </TableCell>
                        </TableRow>
                      ) : (
                        businessUsage
                          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                          .slice(0, 50)
                          .map((usage) => (
                            <TableRow key={usage.id}>
                              <TableCell>
                                <div>
                                  <div className="font-medium">
                                    {new Date(usage.date).toLocaleDateString()}
                                  </div>
                                  <div className="text-sm text-muted-foreground">
                                    {new Date(usage.date).toLocaleTimeString()}
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell>{usage.userName}</TableCell>
                              <TableCell>{getProductName(usage.productId)}</TableCell>
                              <TableCell>{usage.zone}</TableCell>
                              <TableCell>{usage.quantityUsed} units</TableCell>
                              <TableCell>
                                <Badge variant="outline" className="capitalize">
                                  {usage.usageType.replace('_', ' ')}
                                </Badge>
                              </TableCell>
                            </TableRow>
                          ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            {/* Usage Analytics */}
            <div className="grid lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Usage by Zone</CardTitle>
                  <CardDescription>
                    Cleaning activity breakdown by area
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {businessZones.map(zone => {
                      const zoneUsage = businessUsage.filter(u => u.zone === zone);
                      const totalQuantity = zoneUsage.reduce((sum, u) => sum + u.quantityUsed, 0);
                      
                      return (
                        <div key={zone} className="flex items-center justify-between p-3 border rounded">
                          <div>
                            <p className="font-medium">{zone}</p>
                            <p className="text-sm text-muted-foreground">
                              {zoneUsage.length} activities
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold">{totalQuantity.toFixed(1)} units</p>
                            <p className="text-sm text-muted-foreground">Total used</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Most Used Products</CardTitle>
                  <CardDescription>
                    Top cleaning products by usage volume
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {businessProducts
                      .map(product => {
                        const productUsage = businessUsage.filter(u => u.productId === product.id);
                        const totalQuantity = productUsage.reduce((sum, u) => sum + u.quantityUsed, 0);
                        return { product, totalQuantity, usageCount: productUsage.length };
                      })
                      .sort((a, b) => b.totalQuantity - a.totalQuantity)
                      .slice(0, 5)
                      .map(({ product, totalQuantity, usageCount }) => (
                        <div key={product.id} className="flex items-center justify-between p-3 border rounded">
                          <div>
                            <p className="font-medium">{product.brand} {product.name}</p>
                            <p className="text-sm text-muted-foreground">
                              {usageCount} uses
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold">{totalQuantity.toFixed(1)} units</p>
                            <p className="text-sm text-muted-foreground">Total used</p>
                          </div>
                        </div>
                      ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}