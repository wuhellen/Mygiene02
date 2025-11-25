import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Badge } from "./ui/badge";
import { Alert, AlertDescription } from "./ui/alert";
import { 
  Euro, 
  FileText, 
  Download, 
  Send, 
  AlertCircle, 
  CheckCircle2,
  Calendar,
  Building2,
  Users,
  TrendingUp,
  Clock
} from 'lucide-react';
import { projectId } from '../utils/supabase/info';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'employee' | 'manager' | 'admin' | 'business-admin' | 'super-admin';
  company?: string;
  businessId?: string;
}

interface BillingData {
  businessId: string;
  businessName: string;
  contactEmail: string;
  employees: number;
  subtotal: number;
  vatRate: number;
  vatAmount: number;
  total: number;
  levelBreakdown: {
    level1: number;
    level2: number;
    level3: number;
  };
}

interface Invoice {
  id: string;
  invoiceNumber: string;
  businessId: string;
  businessName: string;
  issueDate: string;
  dueDate: string;
  billingPeriod: string;
  lineItems: Array<{
    description: string;
    quantity: number;
    unitPrice: number;
    amount: number;
  }>;
  subtotal: number;
  vatRate: number;
  vatAmount: number;
  totalAmount: number;
  status: 'draft' | 'sent' | 'paid' | 'overdue';
  paidDate?: string;
  paymentReference?: string;
  createdAt: string;
}

interface ComprehensiveBillingDashboardProps {
  user: User;
}

export function ComprehensiveBillingDashboard({ user }: ComprehensiveBillingDashboardProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'invoices' | 'generate'>('overview');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [billingData, setBillingData] = useState<BillingData[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [selectedBusiness, setSelectedBusiness] = useState<string>('');

  // API helper function
  const makeRequest = async (endpoint: string, options: RequestInit = {}) => {
    const accessToken = localStorage.getItem('haccp_access_token');
    
    if (!accessToken) {
      throw new Error('Authentication required');
    }

    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`,
      ...options.headers,
    };

    const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-5325782b${endpoint}`, {
      ...options,
      headers,
    });

    const responseData = await response.json();
    
    if (!response.ok) {
      throw new Error(responseData.error || `HTTP ${response.status}`);
    }

    return responseData;
  };

  // Load billing data
  const loadBillingData = async () => {
    try {
      const response = await makeRequest('/admin/billing');
      setBillingData(response.billing || []);
    } catch (error) {
      console.error('Error loading billing data:', error);
      setError(`Failed to load billing data: ${error}`);
    }
  };

  // Load invoices
  const loadInvoices = async () => {
    try {
      const response = await makeRequest('/admin/invoices');
      setInvoices(response.invoices || []);
    } catch (error) {
      console.error('Error loading invoices:', error);
      setError(`Failed to load invoices: ${error}`);
    }
  };

  // Load all data
  const loadAllData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      await Promise.all([
        loadBillingData(),
        loadInvoices()
      ]);
    } catch (error) {
      console.error('Error loading data:', error);
      setError(`Failed to load data: ${error}`);
    } finally {
      setIsLoading(false);
    }
  };

  // Generate invoice
  const generateInvoice = async (businessId: string) => {
    if (!businessId) return;
    
    setIsLoading(true);
    try {
      const response = await makeRequest('/admin/invoices', {
        method: 'POST',
        body: JSON.stringify({
          businessId,
          billingPeriod: new Date().toISOString().slice(0, 7)
        })
      });

      if (response.success) {
        await loadInvoices(); // Reload invoices
        setSelectedBusiness('');
        alert(`Invoice ${response.invoice.invoiceNumber} generated successfully!`);
      }
    } catch (error) {
      setError(`Failed to generate invoice: ${error}`);
    } finally {
      setIsLoading(false);
    }
  };

  // Update invoice status
  const updateInvoiceStatus = async (invoiceId: string, status: string, paymentReference?: string) => {
    try {
      await makeRequest(`/admin/invoices/${invoiceId}`, {
        method: 'PUT',
        body: JSON.stringify({ status, paymentReference })
      });
      
      await loadInvoices(); // Reload invoices
    } catch (error) {
      setError(`Failed to update invoice: ${error}`);
    }
  };

  // Export invoice
  const exportInvoice = (invoice: Invoice) => {
    const invoiceData = {
      invoice,
      exportedAt: new Date().toISOString(),
      exportedBy: user.email
    };
    
    const blob = new Blob([JSON.stringify(invoiceData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${invoice.invoiceNumber}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // Calculate statistics
  const totalRevenue = invoices
    .filter(inv => inv.status === 'paid')
    .reduce((sum, inv) => sum + inv.totalAmount, 0);

  const outstandingAmount = invoices
    .filter(inv => inv.status === 'sent' || (inv.status === 'sent' && new Date(inv.dueDate) < new Date()))
    .reduce((sum, inv) => sum + inv.totalAmount, 0);

  const overdueInvoices = invoices.filter(inv => 
    inv.status === 'sent' && new Date(inv.dueDate) < new Date()
  );

  const monthlyRecurringRevenue = billingData.reduce((sum, b) => sum + b.total, 0);

  return (
    <div className="container mx-auto px-4 py-6 space-y-6">
      {/* Error Display */}
      {error && (
        <Alert className="border-red-200 bg-red-50">
          <AlertCircle className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-800">
            {error}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setError(null)}
              className="ml-2 h-auto p-0 text-red-800 hover:text-red-900"
            >
              Dismiss
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Billing Management</h1>
          <p className="text-muted-foreground">
            Comprehensive billing and invoice management system
          </p>
        </div>
        <Button onClick={loadAllData} disabled={isLoading} variant="outline">
          {isLoading ? 'Loading...' : 'Refresh Data'}
        </Button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
            <Euro className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">€{monthlyRecurringRevenue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Recurring monthly</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Collected</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">€{totalRevenue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">From paid invoices</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Outstanding</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${outstandingAmount > 0 ? 'text-yellow-600' : 'text-green-600'}`}>
              €{outstandingAmount.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">Pending payment</p>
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
            <p className="text-xs text-muted-foreground">Need attention</p>
          </CardContent>
        </Card>
      </div>

      {/* Tab Navigation */}
      <div className="flex space-x-4 border-b">
        <button
          onClick={() => setActiveTab('overview')}
          className={`pb-2 px-1 border-b-2 ${
            activeTab === 'overview'
              ? 'border-green-600 text-green-600'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          Billing Overview
        </button>
        <button
          onClick={() => setActiveTab('invoices')}
          className={`pb-2 px-1 border-b-2 ${
            activeTab === 'invoices'
              ? 'border-green-600 text-green-600'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          All Invoices
        </button>
        <button
          onClick={() => setActiveTab('generate')}
          className={`pb-2 px-1 border-b-2 ${
            activeTab === 'generate'
              ? 'border-green-600 text-green-600'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          Generate Invoice
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Billing Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Building2 className="h-5 w-5" />
                <span>Business Billing Breakdown</span>
              </CardTitle>
              <CardDescription>Monthly subscription costs per business</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Business</TableHead>
                    <TableHead>Employees</TableHead>
                    <TableHead>Level 1</TableHead>
                    <TableHead>Level 2</TableHead>
                    <TableHead>Level 3</TableHead>
                    <TableHead>Subtotal</TableHead>
                    <TableHead>VAT (23%)</TableHead>
                    <TableHead>Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {billingData.map((business) => (
                    <TableRow key={business.businessId}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{business.businessName}</p>
                          <p className="text-sm text-muted-foreground">{business.contactEmail}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          <Users className="h-3 w-3 mr-1" />
                          {business.employees}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {business.levelBreakdown.level1 > 0 && (
                          <span className="text-sm">
                            {business.levelBreakdown.level1} × €15
                          </span>
                        )}
                      </TableCell>
                      <TableCell>
                        {business.levelBreakdown.level2 > 0 && (
                          <span className="text-sm">
                            {business.levelBreakdown.level2} × €25
                          </span>
                        )}
                      </TableCell>
                      <TableCell>
                        {business.levelBreakdown.level3 > 0 && (
                          <span className="text-sm">
                            {business.levelBreakdown.level3} × €100
                          </span>
                        )}
                      </TableCell>
                      <TableCell>€{business.subtotal.toFixed(2)}</TableCell>
                      <TableCell>€{business.vatAmount.toFixed(2)}</TableCell>
                      <TableCell className="font-medium">€{business.total.toFixed(2)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Subscription Level Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Level 1 Subscriptions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">
                  {billingData.reduce((sum, b) => sum + b.levelBreakdown.level1, 0)}
                </div>
                <p className="text-xs text-muted-foreground">€15/month each</p>
                <p className="text-sm font-medium mt-2">
                  Monthly: €{billingData.reduce((sum, b) => sum + (b.levelBreakdown.level1 * 15), 0).toFixed(2)}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Level 2 Subscriptions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-purple-600">
                  {billingData.reduce((sum, b) => sum + b.levelBreakdown.level2, 0)}
                </div>
                <p className="text-xs text-muted-foreground">€25/month each</p>
                <p className="text-sm font-medium mt-2">
                  Monthly: €{billingData.reduce((sum, b) => sum + (b.levelBreakdown.level2 * 25), 0).toFixed(2)}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Level 3 Subscriptions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-600">
                  {billingData.reduce((sum, b) => sum + b.levelBreakdown.level3, 0)}
                </div>
                <p className="text-xs text-muted-foreground">€100/month each</p>
                <p className="text-sm font-medium mt-2">
                  Monthly: €{billingData.reduce((sum, b) => sum + (b.levelBreakdown.level3 * 100), 0).toFixed(2)}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {activeTab === 'invoices' && (
        <Card>
          <CardHeader>
            <CardTitle>All Invoices</CardTitle>
            <CardDescription>View and manage all generated invoices</CardDescription>
          </CardHeader>
          <CardContent>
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
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      No invoices found
                    </TableCell>
                  </TableRow>
                ) : (
                  invoices.map((invoice) => (
                    <TableRow key={invoice.id}>
                      <TableCell className="font-medium">{invoice.invoiceNumber}</TableCell>
                      <TableCell>{invoice.businessName}</TableCell>
                      <TableCell>{new Date(invoice.issueDate).toLocaleDateString()}</TableCell>
                      <TableCell
                        className={
                          new Date(invoice.dueDate) < new Date() && invoice.status === 'sent'
                            ? 'text-red-600'
                            : ''
                        }
                      >
                        {new Date(invoice.dueDate).toLocaleDateString()}
                      </TableCell>
                      <TableCell>€{invoice.totalAmount.toFixed(2)}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            invoice.status === 'paid' ? 'default' :
                            invoice.status === 'sent' && new Date(invoice.dueDate) < new Date() ? 'destructive' :
                            invoice.status === 'sent' ? 'secondary' :
                            'outline'
                          }
                          className={invoice.status === 'paid' ? 'bg-green-600' : ''}
                        >
                          {invoice.status === 'sent' && new Date(invoice.dueDate) < new Date()
                            ? 'Overdue'
                            : invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)
                          }
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          {invoice.status === 'draft' && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => updateInvoiceStatus(invoice.id, 'sent')}
                            >
                              <Send className="w-4 h-4 mr-1" />
                              Send
                            </Button>
                          )}
                          {invoice.status === 'sent' && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                const ref = prompt('Payment Reference (optional):');
                                updateInvoiceStatus(invoice.id, 'paid', ref || undefined);
                              }}
                            >
                              <CheckCircle2 className="w-4 h-4 mr-1" />
                              Mark Paid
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
          </CardContent>
        </Card>
      )}

      {activeTab === 'generate' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <FileText className="w-5 h-5" />
              <span>Generate New Invoice</span>
            </CardTitle>
            <CardDescription>Create a new invoice for a business</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label>Select Business</Label>
              <Select value={selectedBusiness} onValueChange={setSelectedBusiness}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a business to invoice" />
                </SelectTrigger>
                <SelectContent>
                  {billingData.map((business) => (
                    <SelectItem key={business.businessId} value={business.businessId}>
                      {business.businessName} - €{business.total.toFixed(2)}/month
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedBusiness && (
              <div className="p-4 border rounded-lg bg-muted/30">
                <h4 className="font-medium mb-3">Invoice Preview</h4>
                {(() => {
                  const business = billingData.find(b => b.businessId === selectedBusiness);
                  if (!business) return null;
                  
                  return (
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Business:</span>
                        <span className="font-medium">{business.businessName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Total Employees:</span>
                        <span>{business.employees}</span>
                      </div>
                      {business.levelBreakdown.level1 > 0 && (
                        <div className="flex justify-between">
                          <span>Level 1 ({business.levelBreakdown.level1} × €15):</span>
                          <span>€{(business.levelBreakdown.level1 * 15).toFixed(2)}</span>
                        </div>
                      )}
                      {business.levelBreakdown.level2 > 0 && (
                        <div className="flex justify-between">
                          <span>Level 2 ({business.levelBreakdown.level2} × €25):</span>
                          <span>€{(business.levelBreakdown.level2 * 25).toFixed(2)}</span>
                        </div>
                      )}
                      {business.levelBreakdown.level3 > 0 && (
                        <div className="flex justify-between">
                          <span>Level 3 ({business.levelBreakdown.level3} × €100):</span>
                          <span>€{(business.levelBreakdown.level3 * 100).toFixed(2)}</span>
                        </div>
                      )}
                      <div className="flex justify-between border-t pt-2">
                        <span>Subtotal:</span>
                        <span>€{business.subtotal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>VAT (23%):</span>
                        <span>€{business.vatAmount.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between font-medium border-t pt-2">
                        <span>Total:</span>
                        <span>€{business.total.toFixed(2)}</span>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            <Button
              onClick={() => selectedBusiness && generateInvoice(selectedBusiness)}
              disabled={!selectedBusiness || isLoading}
              className="w-full bg-green-600 hover:bg-green-700"
            >
              <FileText className="w-4 h-4 mr-2" />
              Generate Invoice
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}