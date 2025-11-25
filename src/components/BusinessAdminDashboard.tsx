import React, { useState } from 'react';
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Building2, Users, Mail, UserPlus, TrendingUp, Thermometer, Award, Settings, MapPin, Phone } from "lucide-react";

interface User {
  id: string;
  name: string;
  email: string;
  role: 'employee' | 'manager' | 'admin' | 'super-admin' | 'business-admin';
  businessId?: string;
}

interface Business {
  id: string;
  name: string;
  businessType: 'restaurant' | 'cafe' | 'hotel' | 'manufacturer' | 'retail' | 'healthcare' | 'other';
  address: string;
  contactEmail: string;
  contactPhone: string;
  customZones: BusinessZone[];
  subscriptionTier: 'level1' | 'level2' | 'level3';
  employeeCount: number;
}

interface BusinessZone {
  id: string;
  businessId: string;
  name: string;
  equipmentTypes: ('fridge' | 'freezer')[];
  isCustom: boolean;
  description?: string;
}

interface TemperatureLog {
  id: string;
  userId: string;
  userName: string;
  businessId: string;
  date: Date;
  zone: string;
  equipmentType: 'fridge' | 'freezer';
  temperature: number;
  isCompliant: boolean;
  action?: 'rerecord' | 'notify_manager' | 'none';
  notes?: string;
}

interface StaffInvitation {
  id: string;
  businessId: string;
  email: string;
  name: string;
  role: 'employee' | 'manager' | 'business-admin';
  invitedBy: string;
  invitedAt: Date;
  status: 'pending' | 'accepted' | 'expired';
  token: string;
}

interface BusinessAdminDashboardProps {
  user: User;
  business: Business;
  temperatureLogs: TemperatureLog[];
  staffInvitations: StaffInvitation[];
  onInviteStaff: (invitation: { businessId: string; email: string; name: string; role: 'employee' | 'manager' | 'business-admin'; invitedBy: string }) => void;
}

export function BusinessAdminDashboard({ 
  user, 
  business, 
  temperatureLogs, 
  staffInvitations, 
  onInviteStaff 
}: BusinessAdminDashboardProps) {
  const [inviteForm, setInviteForm] = useState({
    name: '',
    email: '',
    role: 'employee' as 'employee' | 'manager' | 'business-admin'
  });

  // Calculate statistics
  const totalLogs = temperatureLogs.length;
  const complianceRate = totalLogs > 0 
    ? Math.round((temperatureLogs.filter(log => log.isCompliant).length / totalLogs) * 100)
    : 100;

  const today = new Date();
  const todayLogs = temperatureLogs.filter(log => {
    const logDate = new Date(log.date);
    return logDate.toDateString() === today.toDateString();
  });

  const pendingInvitations = staffInvitations.filter(inv => inv.status === 'pending');
  const acceptedInvitations = staffInvitations.filter(inv => inv.status === 'accepted');

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inviteForm.name && inviteForm.email) {
      onInviteStaff({
        businessId: business.id,
        email: inviteForm.email,
        name: inviteForm.name,
        role: inviteForm.role,
        invitedBy: user.id
      });
      
      setInviteForm({ name: '', email: '', role: 'employee' });
    }
  };

  const getRecentLogs = () => {
    return temperatureLogs
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 10);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-2">
            <Building2 className="w-6 h-6 text-green-600" />
            <h1>{business.name} - Admin Dashboard</h1>
          </div>
          <p className="text-muted-foreground">
            Manage your business HACCP+ system, staff, and compliance
          </p>
        </div>

        {/* Overview Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Staff Members</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{acceptedInvitations.length}</div>
              <p className="text-xs text-muted-foreground">
                {pendingInvitations.length} pending invitations
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">HACCP Zones</CardTitle>
              <MapPin className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{business.customZones.length}</div>
              <p className="text-xs text-muted-foreground">
                {business.customZones.filter(z => z.isCustom).length} custom zones
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Today's Logs</CardTitle>
              <Thermometer className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{todayLogs.length}</div>
              <p className="text-xs text-muted-foreground">
                Temperature checks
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
                Overall compliance
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="staff">Staff Management</TabsTrigger>
            <TabsTrigger value="zones">HACCP Zones</TabsTrigger>
            <TabsTrigger value="logs">Temperature Logs</TabsTrigger>
            <TabsTrigger value="settings">Business Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Temperature Logs</CardTitle>
                <CardDescription>Latest temperature checks from your staff</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {getRecentLogs().length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">
                      No temperature logs recorded yet
                    </p>
                  ) : (
                    getRecentLogs().map((log) => (
                      <div key={log.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                          <div className="flex items-center space-x-3">
                            <div className={`w-3 h-3 rounded-full ${log.isCompliant ? 'bg-green-500' : 'bg-red-500'}`} />
                            <div>
                              <p className="font-medium">{log.userName} - {log.zone}</p>
                              <p className="text-sm text-muted-foreground">
                                {log.equipmentType} • {new Date(log.date).toLocaleString()}
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className={`font-bold ${log.isCompliant ? 'text-green-600' : 'text-red-600'}`}>
                            {log.temperature.toFixed(1)}°C
                          </div>
                          <Badge variant={log.isCompliant ? 'default' : 'destructive'} className={log.isCompliant ? 'bg-green-600 text-xs' : 'text-xs'}>
                            {log.isCompliant ? 'Compliant' : 'Non-Compliant'}
                          </Badge>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="staff" className="space-y-6">
            {/* Invite Staff */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <UserPlus className="w-5 h-5" />
                  <span>Invite New Staff Member</span>
                </CardTitle>
                <CardDescription>
                  Send email invitations to new staff members to join your HACCP+ system
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleInviteSubmit} className="space-y-4">
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="invite-name">Full Name</Label>
                      <Input
                        id="invite-name"
                        value={inviteForm.name}
                        onChange={(e) => setInviteForm({ ...inviteForm, name: e.target.value })}
                        placeholder="John Smith"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="invite-email">Email Address</Label>
                      <Input
                        id="invite-email"
                        type="email"
                        value={inviteForm.email}
                        onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
                        placeholder="john@business.com"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="invite-role">Role</Label>
                      <Select 
                        value={inviteForm.role} 
                        onValueChange={(value) => setInviteForm({ ...inviteForm, role: value as any })}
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
                  </div>
                  <Button type="submit" className="bg-green-600 hover:bg-green-700">
                    <Mail className="w-4 h-4 mr-2" />
                    Send Invitation
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Staff Invitations */}
            <Card>
              <CardHeader>
                <CardTitle>Staff Invitations</CardTitle>
                <CardDescription>
                  Manage pending and accepted staff invitations
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Invited</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {staffInvitations.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                            No staff invitations sent yet
                          </TableCell>
                        </TableRow>
                      ) : (
                        staffInvitations
                          .sort((a, b) => new Date(b.invitedAt).getTime() - new Date(a.invitedAt).getTime())
                          .map((invitation) => (
                            <TableRow key={invitation.id}>
                              <TableCell className="font-medium">{invitation.name}</TableCell>
                              <TableCell>{invitation.email}</TableCell>
                              <TableCell>
                                <Badge variant="outline" className="capitalize">
                                  {invitation.role.replace('-', ' ')}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <Badge 
                                  variant={invitation.status === 'accepted' ? 'default' : invitation.status === 'pending' ? 'secondary' : 'destructive'}
                                  className={invitation.status === 'accepted' ? 'bg-green-600' : ''}
                                >
                                  {invitation.status}
                                </Badge>
                              </TableCell>
                              <TableCell>{new Date(invitation.invitedAt).toLocaleDateString()}</TableCell>
                            </TableRow>
                          ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="zones" className="space-y-6">
            {/* HACCP Zones */}
            <Card>
              <CardHeader>
                <CardTitle>HACCP Critical Control Points</CardTitle>
                <CardDescription>
                  Configured zones for temperature monitoring in your business
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4">
                  {business.customZones.map((zone) => (
                    <Card key={zone.id} className="p-4">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium">{zone.name}</h4>
                          <Badge variant={zone.isCustom ? 'secondary' : 'outline'}>
                            {zone.isCustom ? 'Custom' : 'Standard'}
                          </Badge>
                        </div>
                        
                        {zone.description && (
                          <p className="text-sm text-muted-foreground">{zone.description}</p>
                        )}
                        
                        {zone.equipmentTypes.length > 0 && (
                          <div className="flex space-x-2">
                            {zone.equipmentTypes.map(type => (
                              <span key={type} className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded capitalize">
                                {type}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </Card>
                  ))}
                </div>
                
                {business.customZones.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">
                    No HACCP zones configured for this business
                  </p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="logs" className="space-y-6">
            {/* Temperature Logs */}
            <Card>
              <CardHeader>
                <CardTitle>All Temperature Logs</CardTitle>
                <CardDescription>
                  Complete history of temperature checks from your staff
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date & Time</TableHead>
                        <TableHead>Staff Member</TableHead>
                        <TableHead>Zone</TableHead>
                        <TableHead>Equipment</TableHead>
                        <TableHead>Temperature</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {temperatureLogs.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                            No temperature logs recorded yet
                          </TableCell>
                        </TableRow>
                      ) : (
                        temperatureLogs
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
                            </TableRow>
                          ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            {/* Business Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Settings className="w-5 h-5" />
                  <span>Business Information</span>
                </CardTitle>
                <CardDescription>
                  View and manage your business details
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <Label>Business Name</Label>
                      <Input value={business.name} disabled />
                    </div>
                    <div>
                      <Label>Business Type</Label>
                      <Input value={business.businessType} disabled className="capitalize" />
                    </div>
                    <div>
                      <Label>Contact Email</Label>
                      <Input value={business.contactEmail} disabled />
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <Label>Contact Phone</Label>
                      <Input value={business.contactPhone} disabled />
                    </div>
                    <div>
                      <Label>Subscription Tier</Label>
                      <Input value={`Level ${business.subscriptionTier.slice(-1)}`} disabled />
                    </div>
                    <div>
                      <Label>Employee Count</Label>
                      <Input value={business.employeeCount.toString()} disabled />
                    </div>
                  </div>
                </div>
                <div>
                  <Label>Business Address</Label>
                  <textarea 
                    className="w-full p-2 border rounded-md bg-gray-50 text-gray-600" 
                    rows={3} 
                    value={business.address} 
                    disabled 
                  />
                </div>
                <p className="text-sm text-muted-foreground">
                  To update business information, please contact your system administrator.
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}