import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Progress } from "./ui/progress";
import { 
  Users, 
  Eye, 
  Edit,
  Calendar,
  Mail,
  Building2,
  Award,
  BookOpen,
  Clock,
  TrendingUp,
  User,
  Shield,
  Euro,
  CheckCircle2
} from 'lucide-react';

interface Employee {
  id: string;
  name: string;
  fullName?: string;
  email: string;
  role: string;
  businessId: string;
  businessName: string;
  subscriptionLevel?: 1 | 2 | 3;
  trainingProgress: {
    level1: { completed: number; total: number; percentage: number };
    level2: { completed: number; total: number; percentage: number };
    level3: { completed: number; total: number; percentage: number };
  };
  lastLogin: string;
  createdAt: string;
}

interface InteractiveEmployeesTableProps {
  employees: Employee[];
}

export function InteractiveEmployeesTableWithBilling({ employees }: InteractiveEmployeesTableProps) {
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);

  const handleEmployeeClick = (employee: Employee) => {
    setSelectedEmployee(employee);
    setIsDetailDialogOpen(true);
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin':
      case 'super-admin':
        return 'bg-red-100 text-red-800';
      case 'business-admin':
        return 'bg-purple-100 text-purple-800';
      case 'manager':
        return 'bg-blue-100 text-blue-800';
      case 'employee':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'admin':
      case 'super-admin':
        return <Shield className="h-3 w-3" />;
      case 'business-admin':
        return <Building2 className="h-3 w-3" />;
      case 'manager':
        return <Users className="h-3 w-3" />;
      case 'employee':
        return <User className="h-3 w-3" />;
      default:
        return <User className="h-3 w-3" />;
    }
  };

  const getSubscriptionLevelInfo = (level?: 1 | 2 | 3) => {
    if (!level) level = 1; // Default to level 1
    switch (level) {
      case 1:
        return { label: 'Level 1', cost: '€15/mo', color: 'bg-blue-100 text-blue-800' };
      case 2:
        return { label: 'Level 2', cost: '€25/mo', color: 'bg-purple-100 text-purple-800' };
      case 3:
        return { label: 'Level 3', cost: '€100/mo', color: 'bg-orange-100 text-orange-800' };
      default:
        return { label: 'Level 1', cost: '€15/mo', color: 'bg-blue-100 text-blue-800' };
    }
  };

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return 'Invalid date';
    }
  };

  const getOverallProgress = (trainingProgress: Employee['trainingProgress']) => {
    const totalCompleted = trainingProgress.level1.completed + 
                          trainingProgress.level2.completed + 
                          trainingProgress.level3.completed;
    const totalModules = trainingProgress.level1.total + 
                        trainingProgress.level2.total + 
                        trainingProgress.level3.total;
    return totalModules > 0 ? Math.round((totalCompleted / totalModules) * 100) : 0;
  };

  if (employees.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <Users className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium mb-2">No Employees Found</h3>
          <p className="text-muted-foreground text-center">
            There are no employees registered in the system yet. Use the "Invite Employee" button to add new team members.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <div className="space-y-4">
        {/* Desktop Table View */}
        <div className="hidden md:block">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Users className="h-5 w-5" />
                <span>Employee Directory ({employees.length})</span>
              </CardTitle>
              <CardDescription>
                Click on any employee to view their detailed information and subscription billing
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-4 font-medium">Employee</th>
                      <th className="text-left py-3 px-4 font-medium">Role</th>
                      <th className="text-left py-3 px-4 font-medium">Subscription</th>
                      <th className="text-left py-3 px-4 font-medium">Business</th>
                      <th className="text-left py-3 px-4 font-medium">Training Progress</th>
                      <th className="text-left py-3 px-4 font-medium">Last Active</th>
                      <th className="text-left py-3 px-4 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {employees.map((employee) => {
                      const overallProgress = getOverallProgress(employee.trainingProgress);
                      const subscriptionInfo = getSubscriptionLevelInfo(employee.subscriptionLevel);
                      return (
                        <tr 
                          key={employee.id} 
                          className="border-b border-border hover:bg-muted/50 cursor-pointer transition-colors"
                          onClick={() => handleEmployeeClick(employee)}
                        >
                          <td className="py-3 px-4">
                            <div className="flex items-center space-x-3">
                              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                                <User className="h-5 w-5 text-green-600" />
                              </div>
                              <div>
                                <div className="font-medium">{employee.name}</div>
                                <div className="text-sm text-muted-foreground">{employee.email}</div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <Badge className={`${getRoleColor(employee.role)} flex items-center space-x-1 w-fit`}>
                              {getRoleIcon(employee.role)}
                              <span className="capitalize">{employee.role.replace('-', ' ')}</span>
                            </Badge>
                          </td>
                          <td className="py-3 px-4">
                            <Badge className={`${subscriptionInfo.color} flex items-center space-x-1 w-fit`}>
                              <span>{subscriptionInfo.label}</span>
                            </Badge>
                          </td>
                          <td className="py-3 px-4">
                            <div className="text-sm">{employee.businessName}</div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center space-x-2">
                              <div className="w-24">
                                <Progress value={overallProgress} className="h-2" />
                              </div>
                              <span className="text-sm font-medium">{overallProgress}%</span>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="text-sm text-muted-foreground">
                              {formatDate(employee.lastLogin)}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <Button 
                              size="sm" 
                              variant="outline"
                              className="h-8 px-3"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleEmployeeClick(employee);
                              }}
                            >
                              <Eye className="h-3 w-3 mr-1" />
                              View
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Mobile Card View */}
        <div className="md:hidden space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium">Employees ({employees.length})</h3>
          </div>
          {employees.map((employee) => {
            const overallProgress = getOverallProgress(employee.trainingProgress);
            const subscriptionInfo = getSubscriptionLevelInfo(employee.subscriptionLevel);
            return (
              <Card 
                key={employee.id}
                className="cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => handleEmployeeClick(employee)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3 flex-1">
                      <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                        <User className="h-5 w-5 text-green-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium truncate">{employee.name}</div>
                        <div className="text-sm text-muted-foreground truncate">{employee.email}</div>
                        <div className="flex items-center space-x-2 mt-2">
                          <Badge className={`${getRoleColor(employee.role)} text-xs flex items-center space-x-1`}>
                            {getRoleIcon(employee.role)}
                            <span className="capitalize">{employee.role.replace('-', ' ')}</span>
                          </Badge>
                          <Badge className={`${subscriptionInfo.color} text-xs`}>
                            <span>{subscriptionInfo.label}</span>
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <Button size="sm" variant="outline" className="ml-2">
                      <Eye className="h-3 w-3" />
                    </Button>
                  </div>
                  <div className="mt-3 space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Training Progress</span>
                      <span className="font-medium">{overallProgress}%</span>
                    </div>
                    <Progress value={overallProgress} className="h-2" />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Employee Detail Dialog */}
      <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <User className="h-5 w-5" />
              <span>{selectedEmployee?.name}</span>
            </DialogTitle>
            <DialogDescription>
              Detailed employee information, subscription billing, and training progress
            </DialogDescription>
          </DialogHeader>

          {selectedEmployee && (
            <Tabs defaultValue="overview" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="billing">Billing</TabsTrigger>
                <TabsTrigger value="training">Training</TabsTrigger>
                <TabsTrigger value="activity">Activity</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base flex items-center space-x-2">
                        <Mail className="h-4 w-4" />
                        <span>Contact Information</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Full Name</label>
                        <p>{selectedEmployee.name}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Email</label>
                        <p className="flex items-center space-x-2">
                          <Mail className="h-3 w-3" />
                          <span>{selectedEmployee.email}</span>
                        </p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Role</label>
                        <div className="mt-1">
                          <Badge className={`${getRoleColor(selectedEmployee.role)} flex items-center space-x-1 w-fit`}>
                            {getRoleIcon(selectedEmployee.role)}
                            <span className="capitalize">{selectedEmployee.role.replace('-', ' ')}</span>
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base flex items-center space-x-2">
                        <Building2 className="h-4 w-4" />
                        <span>Business Information</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Business</label>
                        <p>{selectedEmployee.businessName}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Business ID</label>
                        <p className="text-xs font-mono bg-muted px-2 py-1 rounded">{selectedEmployee.businessId}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Member Since</label>
                        <p className="flex items-center space-x-2">
                          <Calendar className="h-3 w-3" />
                          <span>{formatDate(selectedEmployee.createdAt)}</span>
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="billing" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Euro className="h-4 w-4" />
                      <span>Subscription & Billing</span>
                    </CardTitle>
                    <CardDescription>
                      Employee subscription level and monthly billing information
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {(() => {
                      const subscriptionInfo = getSubscriptionLevelInfo(selectedEmployee.subscriptionLevel);
                      return (
                        <div className="space-y-4">
                          <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/30">
                            <div>
                              <h4 className="font-medium">Current Subscription</h4>
                              <p className="text-sm text-muted-foreground mt-1">
                                {selectedEmployee.subscriptionLevel === 1 && 'Basic HACCP training and core food safety features'}
                                {selectedEmployee.subscriptionLevel === 2 && 'Advanced HACCP training with enhanced tools and reporting'}
                                {(selectedEmployee.subscriptionLevel === 3 || !selectedEmployee.subscriptionLevel) && 'Premium HACCP+ with complete solution and priority support'}
                              </p>
                            </div>
                            <Badge className={`${subscriptionInfo.color} flex items-center space-x-2`}>
                              <Euro className="h-4 w-4" />
                              <div className="text-center">
                                <div className="font-medium">{subscriptionInfo.label}</div>
                                <div className="text-sm font-mono">{subscriptionInfo.cost}</div>
                              </div>
                            </Badge>
                          </div>

                          <div className="grid grid-cols-3 gap-4">
                            <div className="text-center p-3 border rounded-lg">
                              <div className="text-2xl font-bold text-blue-600">1</div>
                              <div className="text-sm text-muted-foreground">Level 1</div>
                              <div className="text-xs font-mono">€15/mo</div>
                            </div>
                            <div className="text-center p-3 border rounded-lg">
                              <div className="text-2xl font-bold text-purple-600">2</div>
                              <div className="text-sm text-muted-foreground">Level 2</div>
                              <div className="text-xs font-mono">€25/mo</div>
                            </div>
                            <div className="text-center p-3 border rounded-lg">
                              <div className="text-2xl font-bold text-orange-600">3</div>
                              <div className="text-sm text-muted-foreground">Level 3</div>
                              <div className="text-xs font-mono">€100/mo</div>
                            </div>
                          </div>

                          <div className="p-4 border rounded-lg bg-green-50">
                            <div className="flex items-center space-x-2 mb-2">
                              <CheckCircle2 className="h-4 w-4 text-green-600" />
                              <span className="font-medium text-green-800">Irish VAT Compliance</span>
                            </div>
                            <p className="text-sm text-green-700">
                              All subscription fees include 23% VAT as required by Irish tax law. 
                              Monthly billing amount: {subscriptionInfo.cost} + VAT = €{((parseFloat(subscriptionInfo.cost.replace('€', '').replace('/mo', '')) * 1.23).toFixed(2))}/mo total
                            </p>
                          </div>
                        </div>
                      );
                    })()}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="training" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <BookOpen className="h-4 w-4" />
                      <span>Training Progress</span>
                    </CardTitle>
                    <CardDescription>
                      Overall completion: {getOverallProgress(selectedEmployee.trainingProgress)}%
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {Object.entries(selectedEmployee.trainingProgress).map(([level, progress]) => (
                      <div key={level} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <Award className="h-4 w-4 text-muted-foreground" />
                            <span className="font-medium capitalize">{level.replace('level', 'Level ')}</span>
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {progress.completed} / {progress.total} modules
                          </div>
                        </div>
                        <Progress value={progress.percentage} className="h-3" />
                        <div className="text-right text-sm font-medium">
                          {progress.percentage}% complete
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="activity" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Clock className="h-4 w-4" />
                      <span>Recent Activity</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-3">
                      <div className="flex items-center space-x-3 p-3 border rounded-lg">
                        <TrendingUp className="h-4 w-4 text-green-600" />
                        <div className="flex-1">
                          <p className="text-sm font-medium">Last Login</p>
                          <p className="text-sm text-muted-foreground">{formatDate(selectedEmployee.lastLogin)}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3 p-3 border rounded-lg">
                        <Calendar className="h-4 w-4 text-blue-600" />
                        <div className="flex-1">
                          <p className="text-sm font-medium">Account Created</p>
                          <p className="text-sm text-muted-foreground">{formatDate(selectedEmployee.createdAt)}</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}