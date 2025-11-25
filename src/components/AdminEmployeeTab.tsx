import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Plus, Bell } from 'lucide-react';
import { FixedEmployeeTable } from './FixedEmployeeTable';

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

interface Business {
  id: string;
  name: string;
}

interface AdminEmployeeTabProps {
  employees: Employee[];
  businesses: Business[];
  newEmployee: {
    name: string;
    email: string;
    role: string;
    businessId: string;
  };
  setNewEmployee: (employee: any) => void;
  onAddEmployee: (e: React.FormEvent) => void;
  isLoading: boolean;
}

export function AdminEmployeeTab({ 
  employees, 
  businesses, 
  newEmployee, 
  setNewEmployee, 
  onAddEmployee, 
  isLoading 
}: AdminEmployeeTabProps) {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold">Employee Management</h3>
          <p className="text-muted-foreground">Manage employee accounts and training progress ({employees.length} employees)</p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button size="sm" className="bg-green-600 hover:bg-green-700">
              <Plus className="h-4 w-4 mr-2" />
              Invite Employee
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Invite New Employee</DialogTitle>
              <DialogDescription>Send an invitation email to a new employee to join HACCP+</DialogDescription>
            </DialogHeader>
            <form onSubmit={onAddEmployee} className="space-y-4">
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
              <div className="bg-blue-50 border border-blue-200 p-3 rounded-lg">
                <div className="flex items-center space-x-2">
                  <Bell className="h-4 w-4 text-blue-600" />
                  <p className="text-sm text-blue-700">
                    <strong>Passwordless Invitation:</strong> The new employee will receive an email invitation to set up their account and choose their own password.
                  </p>
                </div>
              </div>
              <div>
                <Label htmlFor="emp-role">Role</Label>
                <Select value={newEmployee.role} onValueChange={(value: any) => setNewEmployee({...newEmployee, role: value})}>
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
                    <SelectValue placeholder="Select a business" />
                  </SelectTrigger>
                  <SelectContent>
                    {businesses.map((business) => (
                      <SelectItem key={business.id} value={business.id}>{business.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end space-x-2">
                <DialogTrigger asChild>
                  <Button type="button" variant="outline">Cancel</Button>
                </DialogTrigger>
                <Button type="submit" className="bg-green-600 hover:bg-green-700" disabled={isLoading}>
                  {isLoading ? 'Sending Invitation...' : 'Send Invitation'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Debug info */}
      {employees.length > 0 && (
        <div className="bg-gray-100 p-3 rounded text-xs">
          <p><strong>Debug:</strong> Found {employees.length} employees</p>
          <p>First employee: {JSON.stringify(employees[0], null, 2)}</p>
        </div>
      )}

      {/* Employee Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Employees</CardTitle>
          <CardDescription>Complete list of employees across all businesses</CardDescription>
        </CardHeader>
        <CardContent>
          <FixedEmployeeTable employees={employees} />
        </CardContent>
      </Card>
    </div>
  );
}