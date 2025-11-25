import React, { useState } from 'react';
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { CheckCircle, ArrowLeft } from "lucide-react";
import { useLanguage } from '../utils/languageContext';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'employee' | 'manager' | 'admin' | 'super-admin' | 'business-admin';
  company?: string;
  businessId?: string;
}

interface Supplier {
  id: string;
  name: string;
  contact: string;
  phone: string;
  email: string;
  address: string;
  businessId: string;
  isActive: boolean;
  createdAt: Date;
}

interface Product {
  id: string;
  name: string;
  category: 'meat' | 'dairy' | 'produce' | 'frozen' | 'dry-goods' | 'beverages' | 'other';
  supplierId: string;
  unitCost: number;
  unitSize: string;
  shelfLife: number;
  temperatureRange: {
    min: number;
    max: number;
  };
  businessId: string;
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

interface DeliveryLoggingProps {
  user: User;
  onNavigate: (view: string) => void;
  deliveries: any[];
  setDeliveries: (deliveries: any[]) => void;
}

export const DeliveryLogging: React.FC<DeliveryLoggingProps> = ({
  user,
  onNavigate,
  deliveries,
  setDeliveries
}) => {
  // Demo data for suppliers and products
  const suppliers: Supplier[] = [
    { id: 'sup-1', name: 'Irish Farm Fresh Ltd', contact: 'John Murphy', phone: '+353 1 234 5678', email: 'orders@irishfarm.ie', address: 'Dublin, Ireland', businessId: user.businessId || '', isActive: true, createdAt: new Date() },
    { id: 'sup-2', name: 'Atlantic Seafood Co', contact: 'Mary O\'Sullivan', phone: '+353 21 987 6543', email: 'sales@atlanticseafood.ie', address: 'Cork, Ireland', businessId: user.businessId || '', isActive: true, createdAt: new Date() }
  ];

  const products: Product[] = [
    { id: 'prod-1', name: 'Fresh Chicken Breast', category: 'meat', supplierId: 'sup-1', unitCost: 12.50, unitSize: 'kg', shelfLife: 3, temperatureRange: { min: 0, max: 4 }, businessId: user.businessId || '' },
    { id: 'prod-2', name: 'Atlantic Salmon Fillet', category: 'meat', supplierId: 'sup-2', unitCost: 18.00, unitSize: 'kg', shelfLife: 2, temperatureRange: { min: -2, max: 2 }, businessId: user.businessId || '' }
  ];

  const onLogDelivery = (delivery: any) => {
    const newDelivery = {
      ...delivery,
      id: `del-${Date.now()}`,
      userId: user.id,
      userName: user.name,
      businessId: user.businessId || ''
    };
    setDeliveries([...deliveries, newDelivery]);
  };
  const { t } = useLanguage();
  const [deliveryForm, setDeliveryForm] = useState({
    supplierId: '',
    productId: '',
    deliveryNumber: '',
    batchCode: '',
    quantity: 0,
    temperature: 0,
    expiryDate: '',
    notes: '',
    signature: user.name,
    status: 'accepted' as 'accepted' | 'rejected' | 'partial',
    rejectionReason: '',
    wasteAmount: 0
  });

  const selectedProduct = products.find(p => p.id === deliveryForm.productId);
  const isCompliant = selectedProduct ? 
    deliveryForm.temperature >= selectedProduct.temperatureRange.min && 
    deliveryForm.temperature <= selectedProduct.temperatureRange.max : false;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deliveryForm.supplierId || !deliveryForm.productId || !deliveryForm.deliveryNumber) return;

    const unitCost = selectedProduct?.unitCost || 0;
    const totalCost = unitCost * deliveryForm.quantity;
    const wasteCost = deliveryForm.status === 'rejected' ? totalCost : 
                     deliveryForm.status === 'partial' ? (deliveryForm.wasteAmount * unitCost) : 0;

    onLogDelivery({
      supplierId: deliveryForm.supplierId,
      productId: deliveryForm.productId,
      deliveryNumber: deliveryForm.deliveryNumber,
      batchCode: deliveryForm.batchCode,
      deliveryDate: new Date(),
      quantity: deliveryForm.quantity,
      unitCost,
      totalCost,
      temperature: deliveryForm.temperature,
      isCompliant,
      expiryDate: new Date(deliveryForm.expiryDate),
      notes: deliveryForm.notes,
      signature: deliveryForm.signature,
      status: deliveryForm.status,
      rejectionReason: deliveryForm.status === 'rejected' ? deliveryForm.rejectionReason : undefined,
      wasteAmount: deliveryForm.wasteAmount,
      wasteCost
    });

    // Reset form
    setDeliveryForm({
      supplierId: '',
      productId: '',
      deliveryNumber: '',
      batchCode: '',
      quantity: 0,
      temperature: 0,
      expiryDate: '',
      notes: '',
      signature: user.name,
      status: 'accepted',
      rejectionReason: '',
      wasteAmount: 0
    });
  };

  const todayDeliveries = deliveries.filter(d => {
    const deliveryDate = new Date(d.deliveryDate);
    const today = new Date();
    return deliveryDate.toDateString() === today.toDateString();
  });

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <Button 
            variant="ghost" 
            onClick={() => onNavigate('main-dashboard')} 
            className="p-0 h-auto font-normal text-muted-foreground hover:text-foreground mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            {t('dashboard.backToDashboard')}
          </Button>
          <div className="flex items-center justify-between">
            <div>
              <h1>{t('delivery.deliveryLogging')}</h1>
              <p className="text-muted-foreground">{t('delivery.recordVerify')}</p>
            </div>
            {user.role === 'admin' && (
              <Badge variant="default" className="bg-blue-600">
                Admin View
              </Badge>
            )}
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          <Card>
            <CardHeader>
              <CardTitle>{t('delivery.logNewDelivery')}</CardTitle>
              <CardDescription>{t('delivery.recordDetails')}</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">
                      {t('delivery.supplier')} {t('general.required')}
                    </label>
                    <select 
                      value={deliveryForm.supplierId}
                      onChange={(e) => setDeliveryForm({ ...deliveryForm, supplierId: e.target.value })}
                      className="w-full px-3 py-2 border border-border rounded-md bg-background"
                      required
                    >
                      <option value="">{t('delivery.selectSupplier')}</option>
                      {suppliers.map(supplier => (
                        <option key={supplier.id} value={supplier.id}>{supplier.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">
                      {t('delivery.product')} {t('general.required')}
                    </label>
                    <select 
                      value={deliveryForm.productId}
                      onChange={(e) => setDeliveryForm({ ...deliveryForm, productId: e.target.value })}
                      className="w-full px-3 py-2 border border-border rounded-md bg-background"
                      required
                    >
                      <option value="">{t('delivery.selectProduct')}</option>
                      {products
                        .filter(product => product.supplierId === deliveryForm.supplierId)
                        .map(product => (
                          <option key={product.id} value={product.id}>
                            {product.name} ({product.category})
                          </option>
                        ))}
                    </select>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">
                      {t('delivery.deliveryNumber')} {t('general.required')}
                    </label>
                    <input
                      type="text"
                      value={deliveryForm.deliveryNumber}
                      onChange={(e) => setDeliveryForm({ ...deliveryForm, deliveryNumber: e.target.value })}
                      placeholder="DEL-2025-001"
                      className="w-full px-3 py-2 border border-border rounded-md bg-background"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">{t('delivery.batchCode')}</label>
                    <input
                      type="text"
                      value={deliveryForm.batchCode}
                      onChange={(e) => setDeliveryForm({ ...deliveryForm, batchCode: e.target.value })}
                      placeholder="BATCH-ABC123"
                      className="w-full px-3 py-2 border border-border rounded-md bg-background"
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">
                      {t('delivery.quantity')} {t('general.required')}
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.1"
                      value={deliveryForm.quantity}
                      onChange={(e) => setDeliveryForm({ ...deliveryForm, quantity: parseFloat(e.target.value) || 0 })}
                      placeholder={t('delivery.amountDelivered')}
                      className="w-full px-3 py-2 border border-border rounded-md bg-background"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">
                      {t('delivery.temperature')} {t('general.required')}
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={deliveryForm.temperature}
                      onChange={(e) => setDeliveryForm({ ...deliveryForm, temperature: parseFloat(e.target.value) || 0 })}
                      placeholder={t('delivery.deliveryTemperature')}
                      className="w-full px-3 py-2 border border-border rounded-md bg-background"
                      required
                    />
                    {selectedProduct && (
                      <p className={`text-xs ${isCompliant ? 'text-green-600' : 'text-red-600'}`}>
                        {t('delivery.expected')} {selectedProduct.temperatureRange.min}°C to {selectedProduct.temperatureRange.max}°C
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    {t('delivery.expiryDate')} {t('general.required')}
                  </label>
                  <input
                    type="date"
                    value={deliveryForm.expiryDate}
                    onChange={(e) => setDeliveryForm({ ...deliveryForm, expiryDate: e.target.value })}
                    className="w-full px-3 py-2 border border-border rounded-md bg-background"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    {t('delivery.deliveryStatus')} {t('general.required')}
                  </label>
                  <select
                    value={deliveryForm.status}
                    onChange={(e) => setDeliveryForm({ ...deliveryForm, status: e.target.value as any })}
                    className="w-full px-3 py-2 border border-border rounded-md bg-background"
                  >
                    <option value="accepted">{t('delivery.accepted')}</option>
                    <option value="partial">{t('delivery.partial')}</option>
                    <option value="rejected">{t('delivery.rejected')}</option>
                  </select>
                </div>

                {deliveryForm.status === 'rejected' && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium">
                      {t('delivery.rejectionReason')} {t('general.required')}
                    </label>
                    <textarea
                      value={deliveryForm.rejectionReason}
                      onChange={(e) => setDeliveryForm({ ...deliveryForm, rejectionReason: e.target.value })}
                      placeholder={t('delivery.explainRejection')}
                      className="w-full px-3 py-2 border border-border rounded-md bg-background"
                      rows={3}
                      required
                    />
                  </div>
                )}

                {deliveryForm.status === 'partial' && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium">{t('delivery.wasteAmount')}</label>
                    <input
                      type="number"
                      min="0"
                      step="0.1"
                      value={deliveryForm.wasteAmount}
                      onChange={(e) => setDeliveryForm({ ...deliveryForm, wasteAmount: parseFloat(e.target.value) || 0 })}
                      placeholder={t('delivery.amountWasted')}
                      className="w-full px-3 py-2 border border-border rounded-md bg-background"
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <label className="text-sm font-medium">{t('delivery.notes')}</label>
                  <textarea
                    value={deliveryForm.notes}
                    onChange={(e) => setDeliveryForm({ ...deliveryForm, notes: e.target.value })}
                    placeholder={t('delivery.additionalNotes')}
                    className="w-full px-3 py-2 border border-border rounded-md bg-background"
                    rows={3}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    {t('delivery.digitalSignature')} {t('general.required')}
                  </label>
                  <input
                    type="text"
                    value={deliveryForm.signature}
                    onChange={(e) => setDeliveryForm({ ...deliveryForm, signature: e.target.value })}
                    placeholder={t('delivery.yourFullName')}
                    className="w-full px-3 py-2 border border-border rounded-md bg-background"
                    required
                  />
                </div>

                <Button 
                  type="submit" 
                  className="w-full bg-green-600 hover:bg-green-700"
                  disabled={!deliveryForm.supplierId || !deliveryForm.productId || !deliveryForm.deliveryNumber}
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  {t('delivery.logDelivery')}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t('delivery.todaysDeliveries')}</CardTitle>
              <CardDescription>
                {todayDeliveries.length} {t('delivery.deliveriesLogged')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {todayDeliveries.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">
                    {t('delivery.noDeliveries')}
                  </p>
                ) : (
                  todayDeliveries
                    .sort((a, b) => new Date(b.deliveryDate).getTime() - new Date(a.deliveryDate).getTime())
                    .map((delivery) => {
                      const supplier = suppliers.find(s => s.id === delivery.supplierId);
                      const product = products.find(p => p.id === delivery.productId);
                      
                      return (
                        <div key={delivery.id} className="border rounded-lg p-4 space-y-3 hover:shadow-sm transition-shadow">
                          <div className="flex items-center justify-between">
                            <div>
                              <h4 className="font-medium">{product?.name}</h4>
                              <p className="text-sm text-muted-foreground">
                                {supplier?.name} • #{delivery.deliveryNumber}
                              </p>
                            </div>
                            <div className="text-right">
                              <Badge 
                                variant={
                                  delivery.status === 'accepted' ? 'default' : 
                                  delivery.status === 'partial' ? 'secondary' : 
                                  'destructive'
                                }
                                className={delivery.status === 'accepted' ? 'bg-green-600' : ''}
                              >
                                {t(`delivery.${delivery.status}`)}
                              </Badge>
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <p className="text-muted-foreground">{t('delivery.temperature')}</p>
                              <p className={`font-medium ${delivery.isCompliant ? 'text-green-600' : 'text-red-600'}`}>
                                {delivery.temperature}°C
                              </p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">{t('delivery.quantity')}</p>
                              <p className="font-medium">{delivery.quantity} {product?.unitSize}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">{t('delivery.totalCost')}</p>
                              <p className="font-medium">€{delivery.totalCost.toFixed(2)}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">{t('delivery.time')}</p>
                              <p className="font-medium">{new Date(delivery.deliveryDate).toLocaleTimeString()}</p>
                            </div>
                          </div>

                          {delivery.wasteCost && delivery.wasteCost > 0 && (
                            <div className="pt-2 border-t bg-red-50 p-2 rounded">
                              <p className="text-sm text-red-800">
                                <strong>{t('delivery.wasteCost')}</strong> €{delivery.wasteCost.toFixed(2)}
                              </p>
                            </div>
                          )}
                        </div>
                      );
                    })
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default DeliveryLogging;