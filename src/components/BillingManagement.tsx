import React, { useState } from 'react';
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { ArrowLeft, CreditCard, FileText, Send, Download, AlertCircle, CheckCircle, Euro } from "lucide-react";
import { Alert, AlertDescription } from "./ui/alert";
import { User, Business, Invoice, InvoiceLineItem, BillingInfo } from '../types';

interface BillingManagementProps {
  user: User;
  businesses: Business[];
  invoices: Invoice[];
  onGenerateInvoice: (businessId: string) => void;
  onSendInvoice: (invoiceId: string) => void;
  onUpdateBilling: (businessId: string, billingInfo: BillingInfo) => void;
  onBack: () => void;
}

export function BillingManagement({
  user,
  businesses,
  invoices,
  onGenerateInvoice,
  onSendInvoice,
  onUpdateBilling,
  onBack
}: BillingManagementProps) {
  const [selectedBusiness, setSelectedBusiness] = useState<string>('');

  // Calculate billing statistics
  const totalRevenue = invoices
    .filter(inv => inv.status === 'paid')
    .reduce((sum, inv) => sum + inv.totalAmount, 0);

  const outstandingAmount = invoices
    .filter(inv => inv.status === 'sent' || inv.status === 'overdue')
    .reduce((sum, inv) => sum + inv.totalAmount, 0);

  const overdueInvoices = invoices.filter(inv => {
    if (inv.status !== 'sent') return false;
    return new Date(inv.dueDate) < new Date();
  });

  const thisMonthInvoices = invoices.filter(inv => {
    const invoiceDate = new Date(inv.issueDate);
    const now = new Date();
    return invoiceDate.getMonth() === now.getMonth() && 
           invoiceDate.getFullYear() === now.getFullYear();
  });

  const getBusinessName = (businessId: string) => {
    const business = businesses.find(b => b.id === businessId);
    return business?.name || 'Unknown Business';
  };

  const calculateMonthlyFee = (business: Business) => {
    const tierPricing = {
      level1: 30, // €30 per user per month
      level2: 45, // €45 per user per month  
      level3: 125 // €125 per user per month
    };
    
    return tierPricing[business.subscriptionTier] * business.employeeCount;
  };

  const generateInvoiceForBusiness = (businessId: string) => {
    const business = businesses.find(b => b.id === businessId);
    if (!business) return;

    onGenerateInvoice(businessId);
  };

  const exportInvoice = (invoice: Invoice) => {
    // In a real app, this would generate and download a PDF
    const business = businesses.find(b => b.id === invoice.businessId);
    const invoiceData = {
      invoice,
      business,
      exportedAt: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(invoiceData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `invoice-${invoice.invoiceNumber}.json`;
    link.click();
    URL.revokeObjectURL(url);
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
            Back to Admin
          </Button>
          <h1 className="mb-2">Billing & Invoice Management</h1>
          <p className="text-muted-foreground">
            Manage automated billing, invoices, and payment tracking
          </p>
        </div>

        {/* Alerts */}
        {overdueInvoices.length > 0 && (
          <Alert className="mb-6 border-red-200 bg-red-50">
            <AlertCircle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-800">
              {overdueInvoices.length} invoice(s) are overdue. Total amount: €{overdueInvoices.reduce((sum, inv) => sum + inv.totalAmount, 0).toFixed(2)}
            </AlertDescription>
          </Alert>
        )}

        {/* Quick Stats */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <Euro className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">€{totalRevenue.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">
                From paid invoices
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Outstanding</CardTitle>
              <AlertCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${outstandingAmount > 0 ? 'text-yellow-600' : 'text-green-600'}`}>
                €{outstandingAmount.toFixed(2)}
              </div>
              <p className="text-xs text-muted-foreground">
                Pending payment
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">This Month</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{thisMonthInvoices.length}</div>
              <p className="text-xs text-muted-foreground">
                Invoices generated
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Overdue</CardTitle>
              <AlertCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${overdueInvoices.length > 0 ? 'text-red-600' : 'text-green-600'}`}>
                {overdueInvoices.length}
              </div>
              <p className="text-xs text-muted-foreground">
                Need attention
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="invoices" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="invoices">Invoices</TabsTrigger>
            <TabsTrigger value="generate">Generate Invoice</TabsTrigger>
            <TabsTrigger value="businesses">Client Billing</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="invoices" className="space-y-6">
            {/* Invoice List */}
            <Card>
              <CardHeader>
                <CardTitle>All Invoices</CardTitle>
                <CardDescription>
                  Manage and track all generated invoices
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Invoice #</TableHead>
                        <TableHead>Business</TableHead>
                        <TableHead>Issue Date</TableHead>
                        <TableHead>Due Date</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {invoices.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                            No invoices found
                          </TableCell>
                        </TableRow>
                      ) : (
                        invoices
                          .sort((a, b) => new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime())
                          .map((invoice) => (
                            <TableRow key={invoice.id}>
                              <TableCell className="font-medium">{invoice.invoiceNumber}</TableCell>
                              <TableCell>{getBusinessName(invoice.businessId)}</TableCell>
                              <TableCell>{new Date(invoice.issueDate).toLocaleDateString()}</TableCell>
                              <TableCell>
                                <div className={new Date(invoice.dueDate) < new Date() && invoice.status === 'sent' ? 'text-red-600' : ''}>
                                  {new Date(invoice.dueDate).toLocaleDateString()}
                                </div>
                              </TableCell>
                              <TableCell>€{invoice.totalAmount.toFixed(2)}</TableCell>
                              <TableCell>
                                <Badge 
                                  variant={
                                    invoice.status === 'paid' ? 'default' : 
                                    invoice.status === 'overdue' ? 'destructive' : 
                                    invoice.status === 'sent' ? 'secondary' : 
                                    'outline'
                                  }
                                  className={invoice.status === 'paid' ? 'bg-green-600' : ''}
                                >
                                  {invoice.status === 'overdue' ? 'Overdue' :
                                   invoice.status === 'paid' ? 'Paid' :
                                   invoice.status === 'sent' ? 'Sent' :
                                   'Draft'}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <div className="flex space-x-2">
                                  {invoice.status === 'draft' && (
                                    <Button 
                                      size="sm" 
                                      variant="outline"
                                      onClick={() => onSendInvoice(invoice.id)}
                                    >
                                      <Send className="w-4 h-4 mr-1" />
                                      Send
                                    </Button>
                                  )}
                                  <Button 
                                    size="sm" 
                                    variant="ghost"
                                    onClick={() => exportInvoice(invoice)}
                                  >
                                    <Download className="w-4 h-4" />
                                  </Button>
                                </div>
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

          <TabsContent value="generate" className="space-y-6">
            {/* Generate Invoice */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <FileText className="w-5 h-5" />
                  <span>Generate New Invoice</span>
                </CardTitle>
                <CardDescription>
                  Create invoices for businesses based on their subscription
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="business-select">Select Business</Label>
                    <Select value={selectedBusiness} onValueChange={setSelectedBusiness}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a business to invoice" />
                      </SelectTrigger>
                      <SelectContent>
                        {businesses.map((business) => (
                          <SelectItem key={business.id} value={business.id}>
                            {business.name} - {business.subscriptionTier.toUpperCase()} ({business.employeeCount} users)
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {selectedBusiness && (
                    <div className="p-4 border rounded-lg bg-muted/30">
                      <h4 className="font-medium mb-3">Invoice Preview</h4>
                      {(() => {
                        const business = businesses.find(b => b.id === selectedBusiness);
                        if (!business) return null;
                        
                        const monthlyFee = calculateMonthlyFee(business);
                        const taxRate = 0.23; // 23% VAT in Ireland
                        const taxAmount = monthlyFee * taxRate;
                        const total = monthlyFee + taxAmount;
                        
                        return (
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span>HACCP+ {business.subscriptionTier.toUpperCase()} Subscription</span>
                              <span>€{monthlyFee.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Users: {business.employeeCount}</span>
                              <span></span>
                            </div>
                            <div className="flex justify-between border-t pt-2">
                              <span>Subtotal</span>
                              <span>€{monthlyFee.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>VAT (23%)</span>
                              <span>€{taxAmount.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between font-medium border-t pt-2">
                              <span>Total</span>
                              <span>€{total.toFixed(2)}</span>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  )}

                  <Button 
                    onClick={() => selectedBusiness && generateInvoiceForBusiness(selectedBusiness)}
                    disabled={!selectedBusiness}
                    className="w-full bg-green-600 hover:bg-green-700"
                  >
                    <FileText className="w-4 h-4 mr-2" />
                    Generate Invoice
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="businesses" className="space-y-6">
            {/* Business Billing Info */}
            <Card>
              <CardHeader>
                <CardTitle>Client Billing Information</CardTitle>
                <CardDescription>
                  Manage billing details and subscription information for each client
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Business Name</TableHead>
                        <TableHead>Subscription</TableHead>
                        <TableHead>Users</TableHead>
                        <TableHead>Monthly Fee</TableHead>
                        <TableHead>Next Billing</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {businesses.map((business) => {
                        const monthlyFee = calculateMonthlyFee(business);
                        const nextBilling = business.billingInfo?.nextBillingDate || new Date();
                        
                        return (
                          <TableRow key={business.id}>
                            <TableCell>
                              <div>
                                <p className="font-medium">{business.name}</p>
                                <p className="text-sm text-muted-foreground">{business.contactEmail}</p>
                              </div>
                            </TableCell>
                            <TableCell className="uppercase">{business.subscriptionTier}</TableCell>
                            <TableCell>{business.employeeCount}</TableCell>
                            <TableCell>€{monthlyFee.toFixed(2)}</TableCell>
                            <TableCell>{nextBilling.toLocaleDateString()}</TableCell>
                            <TableCell>
                              <Badge variant={business.status === 'active' ? 'default' : 'secondary'} className={business.status === 'active' ? 'bg-green-600' : ''}>
                                {business.status}
                              </Badge>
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

          <TabsContent value="analytics" className="space-y-6">
            {/* Revenue Analytics */}
            <div className="grid lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Revenue by Subscription Tier</CardTitle>
                  <CardDescription>
                    Monthly recurring revenue breakdown
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {['level1', 'level2', 'level3'].map(tier => {
                      const tierBusinesses = businesses.filter(b => b.subscriptionTier === tier);
                      const tierRevenue = tierBusinesses.reduce((sum, b) => sum + calculateMonthlyFee(b), 0);
                      
                      return (
                        <div key={tier} className="flex items-center justify-between p-3 border rounded">
                          <div>
                            <p className="font-medium uppercase">{tier}</p>
                            <p className="text-sm text-muted-foreground">
                              {tierBusinesses.length} businesses
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold">€{tierRevenue.toFixed(2)}</p>
                            <p className="text-sm text-muted-foreground">Monthly</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Payment Status Overview</CardTitle>
                  <CardDescription>
                    Current payment status across all invoices
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {[
                      { status: 'paid', label: 'Paid', color: 'text-green-600' },
                      { status: 'sent', label: 'Pending', color: 'text-yellow-600' },
                      { status: 'overdue', label: 'Overdue', color: 'text-red-600' },
                      { status: 'draft', label: 'Draft', color: 'text-gray-600' }
                    ].map(({ status, label, color }) => {
                      const statusInvoices = invoices.filter(inv => 
                        status === 'overdue' 
                          ? inv.status === 'sent' && new Date(inv.dueDate) < new Date()
                          : inv.status === status
                      );
                      const statusAmount = statusInvoices.reduce((sum, inv) => sum + inv.totalAmount, 0);
                      
                      return (
                        <div key={status} className="flex items-center justify-between p-3 border rounded">
                          <div>
                            <p className="font-medium">{label}</p>
                            <p className="text-sm text-muted-foreground">
                              {statusInvoices.length} invoices
                            </p>
                          </div>
                          <div className="text-right">
                            <p className={`font-bold ${color}`}>€{statusAmount.toFixed(2)}</p>
                            <p className="text-sm text-muted-foreground">Total</p>
                          </div>
                        </div>
                      );
                    })}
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