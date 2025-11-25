import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Badge } from "./ui/badge";
import { 
  Users, 
  MapPin, 
  Building2,
  Plus,
  ArrowLeft,
  Settings,
  Thermometer,
  UserPlus,
  Edit3,
  Trash2,
  RefreshCw,
  Bell,
  Euro,
  Copy,
  Mail,
  X,
  CheckCircle2,
  AlertTriangle,
  Save,
  Refrigerator,
  Snowflake
} from 'lucide-react';
import { HACCPZoneSetup } from './HACCPZoneSetup';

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

interface User {
  id: string;
  name: string;
  email: string;
  role: 'employee' | 'manager' | 'admin' | 'business-admin' | 'super-admin';
  company?: string;
  businessId?: string;
}

interface BusinessDetailViewProps {
  business: Business;
  user: User;
  onBack: () => void;
  onUpdateBusiness?: (business: Business) => void;
}

export function BusinessDetailView({ business, user, onBack, onUpdateBusiness }: BusinessDetailViewProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isEmployeeDialogOpen, setIsEmployeeDialogOpen] = useState(false);
  const [invitationDetails, setInvitationDetails] = useState<{
    link?: string;
    email?: string;
    name?: string;
  } | null>(null);

  const [newEmployee, setNewEmployee] = useState({
    name: '',
    email: '',
    role: 'employee' as const,
    subscriptionLevel: 1 as 1 | 2 | 3
  });

  const [formErrors, setFormErrors] = useState({
    name: '',
    email: ''
  });

  // Load business employees
  useEffect(() => {
    loadBusinessEmployees();
  }, [business.id]);

  const loadBusinessEmployees = async () => {
    setIsLoading(true);
    try {
      // Simulate loading employees for this specific business
      // In real implementation, this would be an API call filtered by businessId
      const savedEmployees = localStorage.getItem(`business_employees_${business.id}`);
      if (savedEmployees) {
        setEmployees(JSON.parse(savedEmployees));
      }
      setSuccess('Business employees loaded successfully');
      setTimeout(() => setSuccess(null), 2000);
    } catch (error) {
      console.error('Error loading business employees:', error);
      setError('Failed to load business employees');
    } finally {
      setIsLoading(false);
    }
  };

  const validateEmployeeForm = () => {
    const errors = { name: '', email: '' };
    let isValid = true;

    if (!newEmployee.name.trim()) {
      errors.name = 'Full name is required';
      isValid = false;
    } else if (newEmployee.name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters';
      isValid = false;
    }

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

    setFormErrors(errors);
    return isValid;
  };

  const addEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setError(null);
    setSuccess(null);
    
    if (!validateEmployeeForm()) {
      return;
    }

    setIsLoading(true);

    try {
      // Create new employee for this business
      const newEmployeeRecord: Employee = {
        id: Date.now().toString(),
        name: newEmployee.name.trim(),
        fullName: newEmployee.name.trim(),
        email: newEmployee.email.trim().toLowerCase(),
        role: newEmployee.role,
        businessId: business.id,
        businessName: business.name,
        trainingProgress: {
          level1: { completed: 0, total: 6, percentage: 0 },
          level2: { completed: 0, total: 8, percentage: 0 },
          level3: { completed: 0, total: 12, percentage: 0 }
        },
        lastLogin: 'Never',
        createdAt: new Date().toISOString()
      };

      const updatedEmployees = [...employees, newEmployeeRecord];
      setEmployees(updatedEmployees);
      
      // Save to localStorage (in real app, this would be an API call)
      localStorage.setItem(`business_employees_${business.id}`, JSON.stringify(updatedEmployees));
      
      setSuccess(`Employee invitation sent successfully to ${newEmployee.email}!`);
      setInvitationDetails({
        link: `${window.location.origin}/onboarding?token=mock_${newEmployeeRecord.id}&business=${business.id}`,
        email: newEmployee.email,
        name: newEmployee.name
      });
      
      // Reset form
      setNewEmployee({ name: '', email: '', role: 'employee', subscriptionLevel: 1 });
      setFormErrors({ name: '', email: '' });
      setIsEmployeeDialogOpen(false);
      
    } catch (error) {
      console.error('Add employee error:', error);
      setError(`Failed to add employee: ${error}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmployeeDialogChange = (open: boolean) => {
    setIsEmployeeDialogOpen(open);
    if (!open) {
      setNewEmployee({ name: '', email: '', role: 'employee', subscriptionLevel: 1 });
      setFormErrors({ name: '', email: '' });
    }
  };

  const deleteEmployee = async (employeeId: string) => {
    try {
      const updatedEmployees = employees.filter(e => e.id !== employeeId);
      setEmployees(updatedEmployees);
      localStorage.setItem(`business_employees_${business.id}`, JSON.stringify(updatedEmployees));
      setSuccess('Employee removed successfully');
      setTimeout(() => setSuccess(null), 2000);
    } catch (error) {
      setError('Failed to remove employee');
    }
  };

  return (
    <div className="container mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" onClick={onBack} className="flex items-center space-x-1">
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Businesses</span>
          </Button>
          <div className="h-8 border-l border-border"></div>
          <div className="flex items-center space-x-3">
            <Building2 className="h-6 w-6 text-green-600" />
            <div>
              <h1 className="text-2xl font-bold">{business.name}</h1>
              <p className="text-muted-foreground">{business.type}</p>
            </div>
          </div>
        </div>
        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
          Level {business.subscription.level} • {business.subscription.status}
        </Badge>
      </div>

      {/* Status Messages */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="h-4 w-4" />
            <span>{error}</span>
          </div>
          <Button variant="ghost" size="sm" onClick={() => setError(null)}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="h-4 w-4" />
            <span>{success}</span>
          </div>
          <Button variant="ghost" size="sm" onClick={() => setSuccess(null)}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Manual Invitation Link Display */}
      {invitationDetails && (
        <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-3 rounded-lg">
          <div className="flex justify-between items-start">
            <div className="flex items-start space-x-2">
              <Mail className="h-5 w-5 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <p className="font-medium">Employee Invitation Link</p>
                <p className="text-sm mt-1">
                  Send this link to {invitationDetails.name} ({invitationDetails.email}):
                </p>
                <div className="mt-2 p-2 bg-yellow-100 rounded text-xs font-mono break-all">
                  {invitationDetails.link}
                </div>
                <div className="mt-2 flex space-x-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      if (invitationDetails.link) {
                        navigator.clipboard.writeText(invitationDetails.link);
                      }
                    }}
                  >
                    <Copy className="h-3 w-3 mr-1" />
                    Copy Link
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      if (invitationDetails.link && invitationDetails.email) {
                        const subject = 'HACCP+ Account Invitation';
                        const body = `Hi ${invitationDetails.name},\n\nYou have been invited to join ${business.name} on HACCP+. Please click the following link to set up your account:\n\n${invitationDetails.link}\n\nWelcome to HACCP+!`;
                        window.open(`mailto:${invitationDetails.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
                      }
                    }}
                  >
                    <Mail className="h-3 w-3 mr-1" />
                    Send Email
                  </Button>
                </div>
              </div>
            </div>
            <button 
              onClick={() => setInvitationDetails(null)} 
              className="text-yellow-800 hover:text-yellow-900"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="employees">Employees ({employees.length})</TabsTrigger>
          <TabsTrigger value="haccp-zones">HACCP Zones</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Users className="h-5 w-5 text-blue-600" />
                  <span>Employees</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-blue-600">{employees.length}</div>
                <p className="text-sm text-muted-foreground">Active team members</p>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="mt-3"
                  onClick={() => setActiveTab('employees')}
                >
                  Manage Employees
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <MapPin className="h-5 w-5 text-green-600" />
                  <span>HACCP Zones</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-600">
                  {localStorage.getItem(`haccp_zones_${business.id}`) ? 
                    JSON.parse(localStorage.getItem(`haccp_zones_${business.id}`) || '[]').length : 0}
                </div>
                <p className="text-sm text-muted-foreground">Monitoring zones</p>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="mt-3"
                  onClick={() => setActiveTab('haccp-zones')}
                >
                  Setup Zones
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Settings className="h-5 w-5 text-purple-600" />
                  <span>Subscription</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-purple-600">Level {business.subscription.level}</div>
                <p className="text-sm text-muted-foreground">
                  €{business.subscription.level === 1 ? '15' : business.subscription.level === 2 ? '25' : '100'}/employee/month
                </p>
                <Badge className="mt-3" variant="outline">
                  {business.subscription.status}
                </Badge>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Business Information</CardTitle>
              <CardDescription>Details about this business</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Business Name</Label>
                  <p className="text-sm text-muted-foreground">{business.name}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Business Type</Label>
                  <p className="text-sm text-muted-foreground">{business.type}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Created Date</Label>
                  <p className="text-sm text-muted-foreground">
                    {new Date(business.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Business ID</Label>
                  <p className="text-sm text-muted-foreground font-mono">{business.id}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Employees Tab */}
        <TabsContent value="employees" className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-semibold">Employee Management</h3>
              <p className="text-muted-foreground">
                Manage employees for {business.name} ({employees.length} employees)
              </p>
            </div>
            <Dialog open={isEmployeeDialogOpen} onOpenChange={handleEmployeeDialogChange}>
              <DialogTrigger asChild>
                <Button className="bg-green-600 hover:bg-green-700">
                  <UserPlus className="h-4 w-4 mr-2" />
                  Invite Employee
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                  <DialogTitle>Invite Employee to {business.name}</DialogTitle>
                  <DialogDescription>
                    Send a passwordless invitation email to join this business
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

                  <div className="grid grid-cols-2 gap-4">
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
                      <Label htmlFor="emp-subscription">Subscription Level *</Label>
                      <Select 
                        value={newEmployee.subscriptionLevel.toString()} 
                        onValueChange={(value) => setNewEmployee({...newEmployee, subscriptionLevel: parseInt(value) as 1 | 2 | 3})}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">Level 1 - €15/mo</SelectItem>
                          <SelectItem value="2">Level 2 - €25/mo</SelectItem>
                          <SelectItem value="3">Level 3 - €100/mo</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="bg-blue-50 border border-blue-200 p-3 rounded-lg">
                    <div className="flex items-start space-x-2">
                      <Euro className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                      <div className="text-sm text-blue-700">
                        <p className="font-medium">Subscription Level {newEmployee.subscriptionLevel}</p>
                        <p>Monthly cost: €{newEmployee.subscriptionLevel === 1 ? '15' : newEmployee.subscriptionLevel === 2 ? '25' : '100'} per employee</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex justify-end space-x-2">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => handleEmployeeDialogChange(false)}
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
                          Sending...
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

          {employees.length === 0 ? (
            <Card className="border-dashed border-2">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Users className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Employees Yet</h3>
                <p className="text-muted-foreground text-center mb-4">
                  Start building your team by inviting employees to {business.name}
                </p>
                <Button onClick={() => setIsEmployeeDialogOpen(true)}>
                  <UserPlus className="h-4 w-4 mr-2" />
                  Invite First Employee
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {employees.map((employee) => (
                <Card key={employee.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="pt-6">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                            <Users className="h-5 w-5 text-green-600" />
                          </div>
                          <div>
                            <h4 className="font-semibold">{employee.name}</h4>
                            <p className="text-sm text-muted-foreground">{employee.email}</p>
                          </div>
                          <Badge variant="outline" className="capitalize">
                            {employee.role.replace('-', ' ')}
                          </Badge>
                        </div>
                        
                        <div className="grid md:grid-cols-3 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground">Training Progress</p>
                            <p className="font-medium">
                              {Math.round((employee.trainingProgress.level1.percentage + 
                                          employee.trainingProgress.level2.percentage + 
                                          employee.trainingProgress.level3.percentage) / 3)}% Complete
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Last Login</p>
                            <p className="font-medium">{employee.lastLogin}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Joined</p>
                            <p className="font-medium">{new Date(employee.createdAt).toLocaleDateString()}</p>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex space-x-2">
                        <Button variant="ghost" size="sm">
                          <Edit3 className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => deleteEmployee(employee.id)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* HACCP Zones Tab */}
        <TabsContent value="haccp-zones">
          <HACCPZoneSetup 
            user={{
              ...user,
              businessId: business.id
            }}
            business={{
              id: business.id,
              name: business.name,
              type: business.type
            }}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}