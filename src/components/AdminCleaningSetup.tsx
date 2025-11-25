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
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { ArrowLeft, Package, Settings, Plus, Trash2, AlertCircle, BarChart3, TrendingUp, ShoppingCart, CheckCircle } from "lucide-react";
import { Alert, AlertDescription } from "./ui/alert";
import { ImageWithFallback } from './figma/ImageWithFallback';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'employee' | 'manager' | 'admin' | 'super-admin' | 'business-admin';
  company?: string;
  businessId?: string;
}

interface CleaningProduct {
  id: string;
  businessId: string;
  name: string;
  brand: string;
  category: 'disinfectant' | 'degreaser' | 'sanitizer' | 'general_cleaner' | 'floor_cleaner' | 'glass_cleaner' | 'other';
  unitSize: string;
  costPerUnit: number;
  supplierInfo: string;
  safetyNotes: string;
  assignedZones: string[];
  minimumStock: number;
  currentStock: number;
  reorderLevel: number;
  lastOrderDate?: Date;
  consumptionRate?: number;
  isActive: boolean;
}

interface BusinessZone {
  id: string;
  businessId: string;
  name: string;
  equipmentTypes: ('fridge' | 'freezer')[];
  isCustom: boolean;
  description?: string;
  assignedCleaningProducts: string[];
}

interface SmartOrderRecommendation {
  productId: string;
  currentStock: number;
  recommendedOrderQuantity: number;
  predictedRunOutDate: Date;
  confidence: number;
  basedOnData: {
    averageWeeklyUsage: number;
    seasonalAdjustment: number;
    lastOrderQuantity: number;
  };
}

interface AdminCleaningSetupProps {
  user: User;
  onBack: () => void;
}

export function AdminCleaningSetup({ user, onBack }: AdminCleaningSetupProps) {
  const [selectedTab, setSelectedTab] = useState('products');
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [showOrderRecommendations, setShowOrderRecommendations] = useState(false);

  // Mock data - in real app this would come from props/API
  const [businessZones] = useState<BusinessZone[]>([
    { id: 'zone-1', businessId: user.businessId || 'default', name: 'Kitchen Area', equipmentTypes: ['fridge', 'freezer'], isCustom: false, description: 'Main cooking and prep area', assignedCleaningProducts: ['cp-1', 'cp-2'] },
    { id: 'zone-2', businessId: user.businessId || 'default', name: 'Dining Area', equipmentTypes: [], isCustom: false, description: 'Customer seating area', assignedCleaningProducts: ['cp-3'] },
    { id: 'zone-3', businessId: user.businessId || 'default', name: 'Storage Area', equipmentTypes: ['fridge'], isCustom: false, description: 'Food storage and pantry', assignedCleaningProducts: ['cp-1'] },
    { id: 'zone-4', businessId: user.businessId || 'default', name: 'Restrooms', equipmentTypes: [], isCustom: false, description: 'Customer and staff facilities', assignedCleaningProducts: ['cp-4'] },
  ]);

  const [cleaningProducts, setCleaningProducts] = useState<CleaningProduct[]>([
    {
      id: 'cp-1',
      businessId: user.businessId || 'default',
      name: 'Industrial Degreaser',
      brand: 'CleanPro',
      category: 'degreaser',
      unitSize: '1L bottle',
      costPerUnit: 12.50,
      supplierInfo: 'Dublin Chemical Supplies - Order #DCS001',
      safetyNotes: 'Wear gloves and ensure good ventilation. Do not mix with bleach.',
      assignedZones: ['zone-1', 'zone-3'],
      minimumStock: 5,
      currentStock: 3,
      reorderLevel: 8,
      lastOrderDate: new Date('2024-01-15'),
      consumptionRate: 2.5,
      isActive: true
    },
    {
      id: 'cp-2',
      businessId: user.businessId || 'default',
      name: 'Food Safe Sanitizer',
      brand: 'SafeClean',
      category: 'sanitizer',
      unitSize: '500ml spray',
      costPerUnit: 8.75,
      supplierInfo: 'Dublin Chemical Supplies - Order #DCS002',
      safetyNotes: 'Food contact safe when used as directed. Allow to air dry.',
      assignedZones: ['zone-1'],
      minimumStock: 10,
      currentStock: 12,
      reorderLevel: 15,
      lastOrderDate: new Date('2024-01-20'),
      consumptionRate: 4.2,
      isActive: true
    },
    {
      id: 'cp-3',
      businessId: user.businessId || 'default',
      name: 'Multi-Surface Cleaner',
      brand: 'CleanPro',
      category: 'general_cleaner',
      unitSize: '750ml spray',
      costPerUnit: 6.25,
      supplierInfo: 'Local Supplies Ltd - Order #LSL445',
      safetyNotes: 'Safe for most surfaces. Test on inconspicuous area first.',
      assignedZones: ['zone-2'],
      minimumStock: 8,
      currentStock: 15,
      reorderLevel: 12,
      lastOrderDate: new Date('2024-01-25'),
      consumptionRate: 3.1,
      isActive: true
    },
    {
      id: 'cp-4',
      businessId: user.businessId || 'default',
      name: 'Disinfectant Cleaner',
      brand: 'HygieneMax',
      category: 'disinfectant',
      unitSize: '1L concentrate',
      costPerUnit: 15.00,
      supplierInfo: 'HygieneMax Direct - Order #HMD789',
      safetyNotes: 'Dilute as per instructions. Wear protective equipment.',
      assignedZones: ['zone-4'],
      minimumStock: 3,
      currentStock: 1,
      reorderLevel: 5,
      lastOrderDate: new Date('2024-01-10'),
      consumptionRate: 1.8,
      isActive: true
    }
  ]);

  const [newProduct, setNewProduct] = useState<Partial<CleaningProduct>>({
    name: '',
    brand: '',
    category: 'general_cleaner',
    unitSize: '',
    costPerUnit: 0,
    supplierInfo: '',
    safetyNotes: '',
    assignedZones: [],
    minimumStock: 5,
    currentStock: 0,
    reorderLevel: 10,
    isActive: true
  });

  // Generate smart order recommendations based on consumption patterns
  const generateOrderRecommendations = (): SmartOrderRecommendation[] => {
    return cleaningProducts
      .filter(product => product.currentStock <= product.reorderLevel)
      .map(product => {
        const weeklyUsage = product.consumptionRate || 2;
        const weeksUntilRunOut = Math.max(1, product.currentStock / weeklyUsage);
        const recommendedQuantity = Math.ceil(weeklyUsage * 4); // 4 weeks supply
        
        return {
          productId: product.id,
          currentStock: product.currentStock,
          recommendedOrderQuantity: recommendedQuantity,
          predictedRunOutDate: new Date(Date.now() + (weeksUntilRunOut * 7 * 24 * 60 * 60 * 1000)),
          confidence: 85,
          basedOnData: {
            averageWeeklyUsage: weeklyUsage,
            seasonalAdjustment: 1.1,
            lastOrderQuantity: product.reorderLevel
          }
        };
      });
  };

  const orderRecommendations = generateOrderRecommendations();
  const lowStockProducts = cleaningProducts.filter(p => p.currentStock <= p.minimumStock);

  const handleAddProduct = () => {
    if (!newProduct.name || !newProduct.brand || !newProduct.unitSize) return;

    const product: CleaningProduct = {
      id: `cp-${Date.now()}`,
      businessId: user.businessId || 'default',
      name: newProduct.name!,
      brand: newProduct.brand!,
      category: newProduct.category!,
      unitSize: newProduct.unitSize!,
      costPerUnit: newProduct.costPerUnit || 0,
      supplierInfo: newProduct.supplierInfo || '',
      safetyNotes: newProduct.safetyNotes || '',
      assignedZones: newProduct.assignedZones || [],
      minimumStock: newProduct.minimumStock || 5,
      currentStock: newProduct.currentStock || 0,
      reorderLevel: newProduct.reorderLevel || 10,
      consumptionRate: 2,
      isActive: true
    };

    setCleaningProducts(prev => [...prev, product]);
    setNewProduct({
      name: '',
      brand: '',
      category: 'general_cleaner',
      unitSize: '',
      costPerUnit: 0,
      supplierInfo: '',
      safetyNotes: '',
      assignedZones: [],
      minimumStock: 5,
      currentStock: 0,
      reorderLevel: 10,
      isActive: true
    });
    setShowAddProduct(false);
  };

  const getProductName = (productId: string) => {
    const product = cleaningProducts.find(p => p.id === productId);
    return product ? `${product.brand} ${product.name}` : 'Unknown Product';
  };

  const getZoneProducts = (zoneId: string) => {
    return cleaningProducts.filter(p => p.assignedZones.includes(zoneId));
  };

  const getStockStatus = (product: CleaningProduct) => {
    if (product.currentStock <= product.minimumStock) return 'critical';
    if (product.currentStock <= product.reorderLevel) return 'low';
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
          
          <div className="flex items-center justify-between">
            <div>
              <h1 className="mb-2">HACCP+ Cleaning Management Setup</h1>
              <p className="text-muted-foreground">
                Configure cleaning products by zone and enable smart ordering recommendations
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="relative">
                <ImageWithFallback 
                  src="https://images.unsplash.com/photo-1695048441307-d081dbd2b5a8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0ZW1wZXJhdHVyZSUyMG1vbml0b3JpbmclMjBmb29kJTIwc2FmZXR5JTIwZXF1aXBtZW50fGVufDF8fHx8MTc1NjMzMTI5NHww&ixlib=rb-4.1.0&q=80&w=1080"
                  alt="Smart cleaning management system"
                  className="w-24 h-16 object-cover rounded-lg"
                />
                <Badge className="absolute -top-2 -right-2 bg-green-600 text-white">
                  AI-Powered
                </Badge>
              </div>
            </div>
          </div>
        </div>

        {/* Alerts */}
        {lowStockProducts.length > 0 && (
          <Alert className="mb-6 border-orange-200 bg-orange-50">
            <AlertCircle className="h-4 w-4 text-orange-600" />
            <AlertDescription className="text-orange-800">
              <div className="flex items-center justify-between">
                <span>
                  {lowStockProducts.length} cleaning product(s) are running low and need restocking.
                </span>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setShowOrderRecommendations(true)}
                  className="border-orange-300 text-orange-700 hover:bg-orange-100"
                >
                  <ShoppingCart className="w-3 h-3 mr-1" />
                  View Smart Orders
                </Button>
              </div>
            </AlertDescription>
          </Alert>
        )}

        {/* Quick Stats */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Products</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{cleaningProducts.length}</div>
              <p className="text-xs text-muted-foreground">
                Across {businessZones.length} zones
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Low Stock Items</CardTitle>
              <AlertCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${lowStockProducts.length > 0 ? 'text-orange-600' : 'text-green-600'}`}>
                {lowStockProducts.length}
              </div>
              <p className="text-xs text-muted-foreground">
                Need attention
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Smart Orders</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{orderRecommendations.length}</div>
              <p className="text-xs text-muted-foreground">
                AI recommendations ready
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Monthly Cost</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">€{(cleaningProducts.reduce((sum, p) => sum + (p.consumptionRate || 0) * p.costPerUnit * 4, 0)).toFixed(0)}</div>
              <p className="text-xs text-muted-foreground">
                Estimated spend
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="products">Product Inventory</TabsTrigger>
            <TabsTrigger value="zones">Zone Assignment</TabsTrigger>
            <TabsTrigger value="smart-ordering">Smart Ordering</TabsTrigger>
          </TabsList>

          <TabsContent value="products" className="space-y-6">
            {/* Product Management */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Cleaning Product Inventory</CardTitle>
                    <CardDescription>
                      Manage your cleaning products, stock levels, and supplier information
                    </CardDescription>
                  </div>
                  <Dialog open={showAddProduct} onOpenChange={setShowAddProduct}>
                    <DialogTrigger asChild>
                      <Button className="bg-green-600 hover:bg-green-700">
                        <Plus className="w-4 h-4 mr-2" />
                        Add Product
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                      <DialogHeader>
                        <DialogTitle>Add New Cleaning Product</DialogTitle>
                        <DialogDescription>
                          Add a new cleaning product to your inventory management system
                        </DialogDescription>
                      </DialogHeader>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="product-name">Product Name *</Label>
                          <Input
                            id="product-name"
                            value={newProduct.name || ''}
                            onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                            placeholder="e.g., Industrial Degreaser"
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="brand">Brand *</Label>
                          <Input
                            id="brand"
                            value={newProduct.brand || ''}
                            onChange={(e) => setNewProduct({ ...newProduct, brand: e.target.value })}
                            placeholder="e.g., CleanPro"
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="category">Category</Label>
                          <Select value={newProduct.category} onValueChange={(value) => setNewProduct({ ...newProduct, category: value as any })}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="disinfectant">Disinfectant</SelectItem>
                              <SelectItem value="degreaser">Degreaser</SelectItem>
                              <SelectItem value="sanitizer">Sanitizer</SelectItem>
                              <SelectItem value="general_cleaner">General Cleaner</SelectItem>
                              <SelectItem value="floor_cleaner">Floor Cleaner</SelectItem>
                              <SelectItem value="glass_cleaner">Glass Cleaner</SelectItem>
                              <SelectItem value="other">Other</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="unit-size">Unit Size *</Label>
                          <Input
                            id="unit-size"
                            value={newProduct.unitSize || ''}
                            onChange={(e) => setNewProduct({ ...newProduct, unitSize: e.target.value })}
                            placeholder="e.g., 1L bottle, 500ml spray"
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="cost">Cost per Unit (€)</Label>
                          <Input
                            id="cost"
                            type="number"
                            step="0.01"
                            value={newProduct.costPerUnit || ''}
                            onChange={(e) => setNewProduct({ ...newProduct, costPerUnit: parseFloat(e.target.value) || 0 })}
                            placeholder="0.00"
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="current-stock">Current Stock</Label>
                          <Input
                            id="current-stock"
                            type="number"
                            value={newProduct.currentStock || ''}
                            onChange={(e) => setNewProduct({ ...newProduct, currentStock: parseInt(e.target.value) || 0 })}
                            placeholder="0"
                          />
                        </div>
                        
                        <div className="col-span-2 space-y-2">
                          <Label htmlFor="supplier">Supplier Information</Label>
                          <Input
                            id="supplier"
                            value={newProduct.supplierInfo || ''}
                            onChange={(e) => setNewProduct({ ...newProduct, supplierInfo: e.target.value })}
                            placeholder="e.g., Dublin Chemical Supplies - Order #DCS001"
                          />
                        </div>
                        
                        <div className="col-span-2 space-y-2">
                          <Label htmlFor="safety">Safety Notes</Label>
                          <Textarea
                            id="safety"
                            value={newProduct.safetyNotes || ''}
                            onChange={(e) => setNewProduct({ ...newProduct, safetyNotes: e.target.value })}
                            placeholder="Safety instructions and precautions..."
                            rows={3}
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="min-stock">Minimum Stock</Label>
                          <Input
                            id="min-stock"
                            type="number"
                            value={newProduct.minimumStock || ''}
                            onChange={(e) => setNewProduct({ ...newProduct, minimumStock: parseInt(e.target.value) || 5 })}
                            placeholder="5"
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="reorder-level">Reorder Level</Label>
                          <Input
                            id="reorder-level"
                            type="number"
                            value={newProduct.reorderLevel || ''}
                            onChange={(e) => setNewProduct({ ...newProduct, reorderLevel: parseInt(e.target.value) || 10 })}
                            placeholder="10"
                          />
                        </div>
                      </div>
                      
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setShowAddProduct(false)}>
                          Cancel
                        </Button>
                        <Button onClick={handleAddProduct} className="bg-green-600 hover:bg-green-700">
                          Add Product
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Product</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Stock Status</TableHead>
                        <TableHead>Cost/Unit</TableHead>
                        <TableHead>Assigned Zones</TableHead>
                        <TableHead>Supplier</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {cleaningProducts.map((product) => {
                        const status = getStockStatus(product);
                        return (
                          <TableRow key={product.id}>
                            <TableCell>
                              <div>
                                <p className="font-medium">{product.brand} {product.name}</p>
                                <p className="text-sm text-muted-foreground">{product.unitSize}</p>
                              </div>
                            </TableCell>
                            <TableCell className="capitalize">{product.category.replace('_', ' ')}</TableCell>
                            <TableCell>
                              <div className="flex items-center space-x-2">
                                <Badge 
                                  variant={status === 'critical' ? 'destructive' : status === 'low' ? 'secondary' : 'default'}
                                  className={status === 'good' ? 'bg-green-600' : ''}
                                >
                                  {product.currentStock} units
                                </Badge>
                                {status === 'critical' && <AlertCircle className="w-4 h-4 text-red-500" />}
                              </div>
                            </TableCell>
                            <TableCell>€{product.costPerUnit.toFixed(2)}</TableCell>
                            <TableCell>
                              <div className="flex flex-wrap gap-1">
                                {product.assignedZones.map(zoneId => {
                                  const zone = businessZones.find(z => z.id === zoneId);
                                  return zone ? (
                                    <Badge key={zoneId} variant="outline" className="text-xs">
                                      {zone.name}
                                    </Badge>
                                  ) : null;
                                })}
                              </div>
                            </TableCell>
                            <TableCell>
                              <p className="text-sm">{product.supplierInfo || 'Not specified'}</p>
                            </TableCell>
                            <TableCell>
                              <Button variant="ghost" size="sm">
                                <Settings className="w-4 h-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="zones" className="space-y-6">
            {/* Zone Management */}
            <div className="grid lg:grid-cols-2 gap-6">
              {businessZones.map((zone) => {
                const zoneProducts = getZoneProducts(zone.id);
                return (
                  <Card key={zone.id}>
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        <span>{zone.name}</span>
                        <Badge variant="outline">{zoneProducts.length} products</Badge>
                      </CardTitle>
                      <CardDescription>{zone.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-3">
                        {zoneProducts.length === 0 ? (
                          <p className="text-sm text-muted-foreground py-4 text-center">
                            No cleaning products assigned to this zone
                          </p>
                        ) : (
                          zoneProducts.map((product) => {
                            const status = getStockStatus(product);
                            return (
                              <div key={product.id} className="flex items-center justify-between p-3 border rounded-lg">
                                <div>
                                  <p className="font-medium">{product.brand} {product.name}</p>
                                  <p className="text-sm text-muted-foreground">
                                    {product.category.replace('_', ' ')} • {product.unitSize}
                                  </p>
                                </div>
                                <div className="text-right">
                                  <Badge 
                                    variant={status === 'critical' ? 'destructive' : status === 'low' ? 'secondary' : 'default'}
                                    className={status === 'good' ? 'bg-green-600' : ''}
                                  >
                                    {product.currentStock} units
                                  </Badge>
                                  <p className="text-xs text-muted-foreground mt-1">
                                    Weekly usage: {product.consumptionRate || 'N/A'}
                                  </p>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                      
                      <Button variant="outline" className="w-full">
                        <Plus className="w-4 h-4 mr-2" />
                        Assign Products to {zone.name}
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="smart-ordering" className="space-y-6">
            {/* Smart Ordering */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <TrendingUp className="w-5 h-5 text-blue-600" />
                  <span>AI-Powered Smart Ordering Recommendations</span>
                </CardTitle>
                <CardDescription>
                  Machine learning analysis of consumption patterns to optimize your cleaning product orders
                </CardDescription>
              </CardHeader>
              <CardContent>
                {orderRecommendations.length === 0 ? (
                  <div className="text-center py-8">
                    <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-4" />
                    <h3 className="font-medium mb-2">All products are well stocked!</h3>
                    <p className="text-muted-foreground">No immediate orders required based on current usage patterns.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orderRecommendations.map((rec) => {
                      const product = cleaningProducts.find(p => p.id === rec.productId)!;
                      return (
                        <div key={rec.productId} className="border rounded-lg p-4 space-y-3">
                          <div className="flex items-center justify-between">
                            <div>
                              <h4 className="font-medium">{product.brand} {product.name}</h4>
                              <p className="text-sm text-muted-foreground">
                                Current stock: {rec.currentStock} units • Predicted run out: {rec.predictedRunOutDate.toLocaleDateString()}
                              </p>
                            </div>
                            <Badge className="bg-orange-100 text-orange-800">
                              {rec.confidence}% confidence
                            </Badge>
                          </div>
                          
                          <div className="grid grid-cols-3 gap-4 text-sm">
                            <div>
                              <p className="text-muted-foreground">Recommended Order</p>
                              <p className="font-medium">{rec.recommendedOrderQuantity} units</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Weekly Usage</p>
                              <p className="font-medium">{rec.basedOnData.averageWeeklyUsage} units</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Estimated Cost</p>
                              <p className="font-medium">€{(rec.recommendedOrderQuantity * product.costPerUnit).toFixed(2)}</p>
                            </div>
                          </div>
                          
                          <div className="flex justify-end space-x-2">
                            <Button variant="outline" size="sm">
                              Adjust Order
                            </Button>
                            <Button size="sm" className="bg-green-600 hover:bg-green-700">
                              <ShoppingCart className="w-3 h-3 mr-1" />
                              Order Now
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                    
                    <div className="pt-4 border-t">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">Total Recommended Order Value</p>
                          <p className="text-sm text-muted-foreground">
                            {orderRecommendations.length} products • Based on 4-week supply forecast
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-green-600">
                            €{orderRecommendations.reduce((sum, rec) => {
                              const product = cleaningProducts.find(p => p.id === rec.productId)!;
                              return sum + (rec.recommendedOrderQuantity * product.costPerUnit);
                            }, 0).toFixed(2)}
                          </p>
                          <Button className="mt-2 bg-blue-600 hover:bg-blue-700">
                            <ShoppingCart className="w-4 h-4 mr-2" />
                            Order All Recommendations
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}