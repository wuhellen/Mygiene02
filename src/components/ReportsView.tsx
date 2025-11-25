import React, { useState } from 'react';
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Download, Calendar, TrendingUp, AlertTriangle, CheckCircle, Filter } from "lucide-react";

interface User {
  id: string;
  name: string;
  email: string;
  role: 'employee' | 'manager' | 'admin';
}

interface TemperatureLog {
  id: string;
  userId: string;
  userName: string;
  date: Date;
  zone: string;
  equipmentType: 'fridge' | 'freezer';
  temperature: number;
  isCompliant: boolean;
  action?: 'rerecord' | 'notify_manager' | 'none';
  notes?: string;
}

interface CourseProgress {
  moduleId: string;
  completed: boolean;
  quizScores: number[];
  completedAt?: Date;
}

interface ReportsViewProps {
  user: User;
  temperatureLogs: TemperatureLog[];
  courseProgress: CourseProgress[];
}

export function ReportsView({ user, temperatureLogs, courseProgress }: ReportsViewProps) {
  const [selectedTimeRange, setSelectedTimeRange] = useState<string>('7');
  const [selectedZone, setSelectedZone] = useState<string>('all');
  const [selectedCompliance, setSelectedCompliance] = useState<string>('all');

  // Calculate date range
  const getDateRange = (days: number) => {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    return { startDate, endDate };
  };

  const { startDate, endDate } = getDateRange(parseInt(selectedTimeRange));

  // Filter logs based on selected criteria
  const filteredLogs = temperatureLogs.filter(log => {
    const logDate = new Date(log.date);
    const inDateRange = logDate >= startDate && logDate <= endDate;
    const matchesZone = selectedZone === 'all' || log.zone === selectedZone;
    const matchesCompliance = selectedCompliance === 'all' || 
      (selectedCompliance === 'compliant' && log.isCompliant) ||
      (selectedCompliance === 'non-compliant' && !log.isCompliant);
    
    return inDateRange && matchesZone && matchesCompliance;
  });

  // Get unique zones for filter
  const zones = Array.from(new Set(temperatureLogs.map(log => log.zone)));

  // Calculate compliance statistics
  const totalLogs = filteredLogs.length;
  const compliantLogs = filteredLogs.filter(log => log.isCompliant).length;
  const complianceRate = totalLogs > 0 ? Math.round((compliantLogs / totalLogs) * 100) : 0;

  // Prepare chart data for daily compliance
  const chartData = [];
  for (let i = parseInt(selectedTimeRange) - 1; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dateString = date.toLocaleDateString();
    
    const dayLogs = temperatureLogs.filter(log => {
      const logDate = new Date(log.date);
      return logDate.toDateString() === date.toDateString();
    });
    
    const dayCompliant = dayLogs.filter(log => log.isCompliant).length;
    const dayTotal = dayLogs.length;
    const dayComplianceRate = dayTotal > 0 ? Math.round((dayCompliant / dayTotal) * 100) : 100;
    
    chartData.push({
      date: dateString,
      compliance: dayComplianceRate,
      total: dayTotal,
      compliant: dayCompliant,
      nonCompliant: dayTotal - dayCompliant
    });
  }

  // Zone breakdown
  const zoneStats = zones.map(zone => {
    const zoneLogs = filteredLogs.filter(log => log.zone === zone);
    const zoneCompliant = zoneLogs.filter(log => log.isCompliant).length;
    const zoneComplianceRate = zoneLogs.length > 0 ? Math.round((zoneCompliant / zoneLogs.length) * 100) : 0;
    
    return {
      zone,
      total: zoneLogs.length,
      compliant: zoneCompliant,
      nonCompliant: zoneLogs.length - zoneCompliant,
      complianceRate: zoneComplianceRate
    };
  }).sort((a, b) => b.total - a.total);

  const exportData = () => {
    const csvContent = [
      ['Date', 'Time', 'Employee', 'Zone', 'Equipment', 'Temperature', 'Compliant', 'Action', 'Notes'],
      ...filteredLogs.map(log => [
        new Date(log.date).toLocaleDateString(),
        new Date(log.date).toLocaleTimeString(),
        log.userName,
        log.zone,
        log.equipmentType,
        log.temperature.toString(),
        log.isCompliant ? 'Yes' : 'No',
        log.action || 'None',
        log.notes || ''
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `temperature-logs-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="mb-2">HACCP+ Reports</h1>
          <p className="text-muted-foreground">
            Monitor temperature compliance and employee training progress
          </p>
        </div>

        {/* Filters */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Filter className="w-5 h-5" />
              <span>Filters</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Time Range</label>
                <Select value={selectedTimeRange} onValueChange={setSelectedTimeRange}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="7">Last 7 days</SelectItem>
                    <SelectItem value="14">Last 14 days</SelectItem>
                    <SelectItem value="30">Last 30 days</SelectItem>
                    <SelectItem value="90">Last 90 days</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Zone</label>
                <Select value={selectedZone} onValueChange={setSelectedZone}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Zones</SelectItem>
                    {zones.map(zone => (
                      <SelectItem key={zone} value={zone}>{zone}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Compliance</label>
                <Select value={selectedCompliance} onValueChange={setSelectedCompliance}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Records</SelectItem>
                    <SelectItem value="compliant">Compliant Only</SelectItem>
                    <SelectItem value="non-compliant">Non-Compliant Only</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Export</label>
                <Button onClick={exportData} variant="outline" className="w-full">
                  <Download className="w-4 h-4 mr-2" />
                  Export CSV
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Key Metrics */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Checks</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalLogs}</div>
              <p className="text-xs text-muted-foreground">
                Last {selectedTimeRange} days
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Compliance Rate</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${complianceRate >= 95 ? 'text-green-600' : complianceRate >= 80 ? 'text-yellow-600' : 'text-red-600'}`}>
                {complianceRate}%
              </div>
              <p className="text-xs text-muted-foreground">
                {compliantLogs}/{totalLogs} compliant
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Compliant</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{compliantLogs}</div>
              <p className="text-xs text-muted-foreground">
                Within safe range
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Non-Compliant</CardTitle>
              <AlertTriangle className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{totalLogs - compliantLogs}</div>
              <p className="text-xs text-muted-foreground">
                Require attention
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          {/* Daily Compliance Trend */}
          <Card>
            <CardHeader>
              <CardTitle>Daily Compliance Trend</CardTitle>
              <CardDescription>
                Compliance rate over the last {selectedTimeRange} days
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="date" 
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  />
                  <YAxis domain={[0, 100]} />
                  <Tooltip 
                    formatter={(value, name) => [`${value}%`, 'Compliance Rate']}
                    labelFormatter={(label) => `Date: ${label}`}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="compliance" 
                    stroke="#16a34a" 
                    strokeWidth={2}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Zone Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle>Zone Performance</CardTitle>
              <CardDescription>
                Temperature checks by zone
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={zoneStats} layout="horizontal">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis 
                    dataKey="zone" 
                    type="category" 
                    width={100}
                    tick={{ fontSize: 11 }}
                  />
                  <Tooltip />
                  <Bar dataKey="compliant" stackId="a" fill="#16a34a" name="Compliant" />
                  <Bar dataKey="nonCompliant" stackId="a" fill="#dc2626" name="Non-Compliant" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Recent Temperature Logs Table */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Temperature Logs</CardTitle>
            <CardDescription>
              Showing {filteredLogs.length} records from the last {selectedTimeRange} days
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date & Time</TableHead>
                    <TableHead>Employee</TableHead>
                    <TableHead>Zone</TableHead>
                    <TableHead>Equipment</TableHead>
                    <TableHead>Temperature</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredLogs
                    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                    .slice(0, 50)
                    .map((log) => (
                    <TableRow key={log.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">
                            {new Date(log.date).toLocaleDateString()}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {new Date(log.date).toLocaleTimeString()}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{log.userName}</TableCell>
                      <TableCell>{log.zone}</TableCell>
                      <TableCell className="capitalize">{log.equipmentType}</TableCell>
                      <TableCell>
                        <span className={`font-medium ${log.isCompliant ? 'text-green-600' : 'text-red-600'}`}>
                          {log.temperature.toFixed(1)}°C
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge variant={log.isCompliant ? 'default' : 'destructive'} className={log.isCompliant ? 'bg-green-600' : ''}>
                          {log.isCompliant ? 'Compliant' : 'Non-Compliant'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {log.action && log.action !== 'none' && (
                          <span className="text-sm text-orange-600 capitalize">
                            {log.action.replace('_', ' ')}
                          </span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              
              {filteredLogs.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  No temperature logs found for the selected criteria
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}