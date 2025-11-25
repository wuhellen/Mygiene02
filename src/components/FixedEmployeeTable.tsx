import React from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { Button } from "./ui/button";
import { Eye, Edit, Trash2 } from 'lucide-react';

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

interface FixedEmployeeTableProps {
  employees: Employee[];
}

export function FixedEmployeeTable({ employees }: FixedEmployeeTableProps) {
  console.log('FixedEmployeeTable received employees:', employees);

  if (employees.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">No employees found. Invite some employees to get started!</p>
      </div>
    );
  }

  return (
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
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {employees.map((employee) => {
            // Fix name field with multiple fallbacks
            const displayName = employee.name || employee.fullName || 'Unknown User';
            const averageProgress = Math.round(
              (employee.trainingProgress.level1.percentage + 
               employee.trainingProgress.level2.percentage + 
               employee.trainingProgress.level3.percentage) / 3
            );

            console.log(`Employee ${employee.id} - name: "${employee.name}", fullName: "${employee.fullName}", displayName: "${displayName}"`);

            return (
              <TableRow key={employee.id}>
                <TableCell>
                  <div>
                    <p className="font-medium">{displayName}</p>
                    {displayName === 'Unknown User' && (
                      <p className="text-xs text-orange-600">Name missing - check data</p>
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
                <TableCell className="text-right">
                  <div className="flex justify-end space-x-2">
                    <Button variant="outline" size="sm">
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm">
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}