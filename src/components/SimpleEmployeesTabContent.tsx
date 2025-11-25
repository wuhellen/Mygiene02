import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";

interface Employee {
  id: string;
  name?: string;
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

interface SimpleEmployeesTabContentProps {
  employees: Employee[];
}

export function SimpleEmployeesTabContent({ employees }: SimpleEmployeesTabContentProps) {
  console.log('SimpleEmployeesTabContent received employees:', employees);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold">Employee Management</h3>
        <p className="text-muted-foreground">All employees across the platform ({employees.length} total)</p>
      </div>

      {/* Debug info */}
      {employees.length > 0 && (
        <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
          <h4 className="font-medium text-yellow-800 mb-2">Debug Information</h4>
          <p className="text-sm text-yellow-700 mb-2">Found {employees.length} employees</p>
          <pre className="text-xs text-yellow-600 bg-yellow-100 p-2 rounded overflow-auto max-h-40">
            {JSON.stringify(employees[0], null, 2)}
          </pre>
        </div>
      )}

      {/* Employee Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Employees</CardTitle>
          <CardDescription>Complete list of employees across all businesses</CardDescription>
        </CardHeader>
        <CardContent>
          {employees.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No employees found.</p>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Business</TableHead>
                    <TableHead>Training Progress</TableHead>
                    <TableHead>Last Login</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {employees.map((employee) => {
                    // Fix name field with multiple fallbacks
                    const displayName = employee.name || employee.fullName || 'MISSING NAME';
                    const averageProgress = Math.round(
                      (employee.trainingProgress.level1.percentage + 
                       employee.trainingProgress.level2.percentage + 
                       employee.trainingProgress.level3.percentage) / 3
                    );

                    console.log(`Employee ${employee.id}:`, {
                      name: employee.name,
                      fullName: employee.fullName,
                      displayName: displayName,
                      email: employee.email
                    });

                    return (
                      <TableRow key={employee.id}>
                        <TableCell>
                          <div>
                            <p className={`font-medium ${displayName === 'MISSING NAME' ? 'text-red-600' : ''}`}>
                              {displayName}
                            </p>
                            {displayName === 'MISSING NAME' && (
                              <p className="text-xs text-orange-600">⚠️ Name field missing</p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>{employee.email}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="capitalize">
                            {employee.role.replace('-', ' ')}
                          </Badge>
                        </TableCell>
                        <TableCell>{employee.businessName}</TableCell>
                        <TableCell>
                          <div className="space-y-2">
                            <div className="flex items-center space-x-2">
                              <span className="text-sm font-medium">{averageProgress}%</span>
                              <Progress value={averageProgress} className="flex-1 h-2" />
                            </div>
                            <div className="grid grid-cols-3 gap-1 text-xs">
                              <span>L1: {employee.trainingProgress.level1.percentage}%</span>
                              <span>L2: {employee.trainingProgress.level2.percentage}%</span>
                              <span>L3: {employee.trainingProgress.level3.percentage}%</span>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            {new Date(employee.lastLogin).toLocaleDateString()}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}