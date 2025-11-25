import React, { useState } from 'react';
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { ArrowLeft, Building2, Users, MapPin, Plus, Edit3, Trash2, Mail, AlertTriangle, CheckCircle, Clock, Shield, BarChart3, TrendingUp } from "lucide-react";
import { useLanguage } from '../utils/languageContext';
import { ProgressCircle, MiniProgressCircle } from './ProgressCircle';
import { User, HACCPZone, Employee } from '../types';

interface MyBusinessProps {
  user: User;
  onNavigate: (view: string) => void;
}

export const MyBusiness: React.FC<MyBusinessProps> = ({ user, onNavigate }) => {
  const { t } = useLanguage();
  
  // Demo data
  const [zones, setZones] = useState<HACCPZone[]>([
    {
      id: '1',
      name: 'Walk-in Cooler',
      type: 'cold-storage',
      temperatureRange: { min: 1, max: 4 },
      equipment: ['Digital Thermometer', 'Temperature Logger'],
      lastCheck: new Date(),
      isCompliant: true,
      businessId: user.businessId || 'demo-business'
    },
    {
      id: '2',
      name: 'Prep Station',
      type: 'preparation',
      temperatureRange: { min: 0, max: 5 },
      equipment: ['Prep Tables', 'Hand Wash Station'],
      lastCheck: new Date(),
      isCompliant: true,
      businessId: user.businessId || 'demo-business'
    },
    {
      id: '3',
      name: 'Hot Food Display',
      type: 'hot-food',
      temperatureRange: { min: 60, max: 75 },
      equipment: ['Heat Lamps', 'Temperature Probe'],
      lastCheck: new Date(),
      isCompliant: false,
      businessId: user.businessId || 'demo-business'
    }
  ]);

  const [employees, setEmployees] = useState<Employee[]>([
    {
      id: '1',
      name: 'John Smith',
      email: 'john@restaurant.ie',
      role: 'employee',
      status: 'active',
      invitedAt: new Date('2024-01-15'),
      lastLogin: new Date('2025-01-27'),
      businessId: user.businessId || 'demo-business',
      trainingProgress: 75
    },
    {
      id: '2',
      name: 'Sarah Connor',
      email: 'sarah@restaurant.ie',
      role: 'manager',
      status: 'active',
      invitedAt: new Date('2024-01-10'),
      lastLogin: new Date('2025-01-27'),
      businessId: user.businessId || 'demo-business',
      trainingProgress: 100
    },
    {
      id: '3',
      name: 'Mike Johnson',
      email: 'mike@restaurant.ie',
      role: 'employee',
      status: 'pending',
      invitedAt: new Date('2025-01-25'),
      businessId: user.businessId || 'demo-business',
      trainingProgress: 0
    }
  ]);

  const [showZoneDialog, setShowZoneDialog] = useState(false);
  const [showEmployeeDialog, setShowEmployeeDialog] = useState(false);
  const [editingZone, setEditingZone] = useState<HACCPZone | null>(null);

  const [zoneForm, setZoneForm] = useState({
    name: '',
    type: 'preparation' as HACCPZone['type'],
    minTemp: 0,
    maxTemp: 5,
    equipment: ''
  });

  const [employeeForm, setEmployeeForm] = useState({
    name: '',
    email: '',
    role: 'employee' as Employee['role']
  });

  const handleAddZone = () => {
    const newZone: HACCPZone = {
      id: Date.now().toString(),
      name: zoneForm.name,
      type: zoneForm.type,
      temperatureRange: { min: zoneForm.minTemp, max: zoneForm.maxTemp },
      equipment: zoneForm.equipment.split(',').map(e => e.trim()).filter(Boolean),
      isCompliant: true,
      businessId: user.businessId || 'demo-business'
    };

    setZones([...zones, newZone]);
    setZoneForm({ name: '', type: 'preparation', minTemp: 0, maxTemp: 5, equipment: '' });
    setShowZoneDialog(false);
  };

  const handleInviteEmployee = () => {
    const newEmployee: Employee = {
      id: Date.now().toString(),
      name: employeeForm.name,
      email: employeeForm.email,
      role: employeeForm.role,
      status: 'pending',
      invitedAt: new Date(),
      businessId: user.businessId || 'demo-business',
      trainingProgress: 0
    };

    setEmployees([...employees, newEmployee]);
    setEmployeeForm({ name: '', email: '', role: 'employee' });
    setShowEmployeeDialog(false);
  };

  const getZoneTypeLabel = (type: HACCPZone['type']): string => {
    const types = {
      'cold-storage': 'Cold Storage',
      'hot-food': 'Hot Food Area',
      'preparation': 'Preparation Area',
      'storage': 'Dry Storage',
      'cleaning': 'Cleaning Station',
      'waste': 'Waste Management'
    };
    return types[type];
  };

  const getStatusColor = (status: Employee['status']): string => {
    const colors = {
      active: 'bg-green-600',
      pending: 'bg-yellow-600',
      suspended: 'bg-red-600'
    };
    return colors[status];
  };

  const activeEmployees = employees.filter(e => e.status === 'active');
  const pendingInvitations = employees.filter(e => e.status === 'pending');
  const complianceScore = Math.round((zones.filter(z => z.isCompliant).length / zones.length) * 100);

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
              <h1>{t('business.myBusiness')}</h1>
              <p className="text-muted-foreground">{t('business.businessManagement')}</p>
            </div>
            <Badge variant="default" className="bg-blue-600">
              {user.company}
            </Badge>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t('business.totalEmployees')}</CardTitle>
              <Users className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-4">
                <div>
                  <div className="text-2xl font-bold text-blue-700">{activeEmployees.length}</div>
                  <p className="text-xs text-blue-600">{pendingInvitations.length} {t('business.pending').toLowerCase()}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t('business.activeZones')}</CardTitle>
              <MapPin className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-700">{zones.length}</div>
              <p className="text-xs text-green-600">{zones.filter(z => z.isCompliant).length} {t('temp.compliant').toLowerCase()}</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-emerald-50 to-green-50 border-emerald-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t('business.complianceScore')}</CardTitle>
              <TrendingUp className="h-4 w-4 text-emerald-600" />
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-4">
                <MiniProgressCircle progress={complianceScore} color="#059669" />
                <div>
                  <div className="text-2xl font-bold text-emerald-700">{complianceScore}%</div>
                  <p className="text-xs text-emerald-600">{t('dashboard.lastSevenDays')}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-purple-50 to-indigo-50 border-purple-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t('business.monthlyReports')}</CardTitle>
              <BarChart3 className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-700">12</div>
              <p className="text-xs text-purple-600">Generated this year</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">{t('business.businessOverview')}</TabsTrigger>
            <TabsTrigger value="zones">{t('business.haccpZones')}</TabsTrigger>
            <TabsTrigger value="employees">{t('business.employeeManagement')}</TabsTrigger>
            <TabsTrigger value="data">{t('business.dataOverview')}</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid lg:grid-cols-2 gap-8">
              <Card>
                <CardHeader>
                  <CardTitle>{t('business.quickStats')}</CardTitle>
                  <CardDescription>{t('business.systemStatus')}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-3 border rounded-lg bg-green-50">
                    <div className="flex items-center space-x-3">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      <span className="font-medium">{t('business.allSystemsOperational')}</span>
                    </div>
                    <Badge className="bg-green-600">Online</Badge>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">{t('business.activeEmployees')}</span>
                      <span className="font-medium">{activeEmployees.length}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">{t('business.pendingInvitations')}</span>
                      <span className="font-medium">{pendingInvitations.length}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">{t('business.complianceScore')}</span>
                      <span className="font-medium text-green-600">{complianceScore}%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>{t('business.recentAlerts')}</CardTitle>
                  <CardDescription>{t('business.systemAlerts')}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {[
                    { type: 'warning', message: t('business.temperatureAlert'), time: '2h ago' },
                    { type: 'info', message: t('business.staffInvited'), time: '4h ago' },
                    { type: 'success', message: t('business.zoneAdded'), time: '1d ago' },
                    { type: 'info', message: t('business.reportGenerated'), time: '2d ago' }
                  ].map((alert, index) => (
                    <div key={index} className="flex items-center space-x-3 p-3 border rounded-lg">
                      {alert.type === 'warning' && <AlertTriangle className="w-4 h-4 text-yellow-600" />}
                      {alert.type === 'info' && <CheckCircle className="w-4 h-4 text-blue-600" />}
                      {alert.type === 'success' && <CheckCircle className="w-4 h-4 text-green-600" />}
                      <div className="flex-1">
                        <p className="text-sm font-medium">{alert.message}</p>
                        <p className="text-xs text-muted-foreground">{alert.time}</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>{t('business.recentActivity')}</CardTitle>
                <CardDescription>Latest actions in your business</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { user: 'John Smith', action: 'logged temperature check', zone: 'Walk-in Cooler', time: '10 minutes ago' },
                    { user: 'Sarah Connor', action: 'completed HACCP training module', zone: 'Level 1 - Module 3', time: '2 hours ago' },
                    { user: 'Mike Johnson', action: 'invited to team', zone: '', time: '1 day ago' },
                    { user: 'John Smith', action: 'recorded delivery', zone: 'Fresh Salmon - 5kg', time: '2 days ago' }
                  ].map((activity, index) => (
                    <div key={index} className="flex items-center space-x-4 pb-3 border-b last:border-b-0">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <Users className="w-4 h-4 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm">
                          <span className="font-medium">{activity.user}</span> {activity.action}
                          {activity.zone && <span className="text-muted-foreground"> in {activity.zone}</span>}
                        </p>
                        <p className="text-xs text-muted-foreground">{activity.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* HACCP Zones Tab */}
          <TabsContent value="zones" className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-medium">{t('business.haccpZones')}</h3>
                <p className="text-sm text-muted-foreground">{t('business.setupZones')}</p>
              </div>
              <Dialog open={showZoneDialog} onOpenChange={setShowZoneDialog}>
                <DialogTrigger asChild>
                  <Button className="bg-green-600 hover:bg-green-700">
                    <Plus className="w-4 h-4 mr-2" />
                    {t('business.addNewZone')}
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>{t('business.addNewZone')}</DialogTitle>
                    <DialogDescription>Configure a new HACCP zone for your business</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">{t('business.zoneName')} {t('general.required')}</label>
                      <input
                        type="text"
                        value={zoneForm.name}
                        onChange={(e) => setZoneForm({ ...zoneForm, name: e.target.value })}
                        placeholder="e.g., Walk-in Freezer"
                        className="w-full px-3 py-2 border border-border rounded-md bg-background"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">{t('business.zoneType')}</label>
                      <select
                        value={zoneForm.type}
                        onChange={(e) => setZoneForm({ ...zoneForm, type: e.target.value as HACCPZone['type'] })}
                        className="w-full px-3 py-2 border border-border rounded-md bg-background"
                      >
                        <option value="preparation">Preparation Area</option>
                        <option value="cold-storage">Cold Storage</option>
                        <option value="hot-food">Hot Food Area</option>
                        <option value="storage">Dry Storage</option>
                        <option value="cleaning">Cleaning Station</option>
                        <option value="waste">Waste Management</option>
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Min Temp (°C)</label>
                        <input
                          type="number"
                          value={zoneForm.minTemp}
                          onChange={(e) => setZoneForm({ ...zoneForm, minTemp: parseFloat(e.target.value) })}
                          className="w-full px-3 py-2 border border-border rounded-md bg-background"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Max Temp (°C)</label>
                        <input
                          type="number"
                          value={zoneForm.maxTemp}
                          onChange={(e) => setZoneForm({ ...zoneForm, maxTemp: parseFloat(e.target.value) })}
                          className="w-full px-3 py-2 border border-border rounded-md bg-background"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">{t('business.equipment')}</label>
                      <input
                        type="text"
                        value={zoneForm.equipment}
                        onChange={(e) => setZoneForm({ ...zoneForm, equipment: e.target.value })}
                        placeholder="Digital thermometer, Temperature logger (comma separated)"
                        className="w-full px-3 py-2 border border-border rounded-md bg-background"
                      />
                    </div>
                    <div className="flex space-x-2">
                      <Button onClick={handleAddZone} className="bg-green-600 hover:bg-green-700">
                        {t('business.addZone')}
                      </Button>
                      <Button variant="outline" onClick={() => setShowZoneDialog(false)}>
                        {t('general.cancel')}
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {zones.map((zone) => (
                <Card key={zone.id} className={`transition-all duration-300 ${zone.isCompliant ? 'border-green-200 bg-green-50/50' : 'border-red-200 bg-red-50/50'}`}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-lg">{zone.name}</CardTitle>
                        <CardDescription>{getZoneTypeLabel(zone.type)}</CardDescription>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant={zone.isCompliant ? 'default' : 'destructive'} className={zone.isCompliant ? 'bg-green-600' : ''}>
                          {zone.isCompliant ? t('temp.compliant') : t('temp.alert')}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-sm font-medium">{t('business.temperatureRange')}</p>
                      <p className="text-sm text-muted-foreground">{zone.temperatureRange.min}°C to {zone.temperatureRange.max}°C</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium">{t('business.equipment')}</p>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {zone.equipment.map((equipment, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {equipment}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm">
                        <Edit3 className="w-3 h-3 mr-1" />
                        {t('general.edit')}
                      </Button>
                      <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">
                        <Trash2 className="w-3 h-3 mr-1" />
                        {t('general.delete')}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Employee Management Tab */}
          <TabsContent value="employees" className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-medium">{t('business.employeeManagement')}</h3>
                <p className="text-sm text-muted-foreground">{t('business.manageStaff')}</p>
              </div>
              <Dialog open={showEmployeeDialog} onOpenChange={setShowEmployeeDialog}>
                <DialogTrigger asChild>
                  <Button className="bg-green-600 hover:bg-green-700">
                    <Mail className="w-4 h-4 mr-2" />
                    {t('business.inviteEmployee')}
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>{t('business.inviteEmployee')}</DialogTitle>
                    <DialogDescription>Send an invitation to join your team</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">{t('business.employeeName')} {t('general.required')}</label>
                      <input
                        type="text"
                        value={employeeForm.name}
                        onChange={(e) => setEmployeeForm({ ...employeeForm, name: e.target.value })}
                        placeholder="Full Name"
                        className="w-full px-3 py-2 border border-border rounded-md bg-background"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">{t('business.employeeEmail')} {t('general.required')}</label>
                      <input
                        type="email"
                        value={employeeForm.email}
                        onChange={(e) => setEmployeeForm({ ...employeeForm, email: e.target.value })}
                        placeholder="employee@restaurant.ie"
                        className="w-full px-3 py-2 border border-border rounded-md bg-background"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">{t('business.employeeRole')}</label>
                      <select
                        value={employeeForm.role}
                        onChange={(e) => setEmployeeForm({ ...employeeForm, role: e.target.value as Employee['role'] })}
                        className="w-full px-3 py-2 border border-border rounded-md bg-background"
                      >
                        <option value="employee">{t('business.employee')}</option>
                        <option value="manager">{t('business.manager')}</option>
                        <option value="admin">{t('business.admin')}</option>
                      </select>
                    </div>
                    <div className="flex space-x-2">
                      <Button onClick={handleInviteEmployee} className="bg-green-600 hover:bg-green-700">
                        {t('business.sendInvitation')}
                      </Button>
                      <Button variant="outline" onClick={() => setShowEmployeeDialog(false)}>
                        {t('general.cancel')}
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid lg:grid-cols-2 gap-8">
              <Card>
                <CardHeader>
                  <CardTitle>{t('business.activeEmployees')}</CardTitle>
                  <CardDescription>{activeEmployees.length} active team members</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {activeEmployees.map((employee) => (
                      <div key={employee.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <Users className="w-5 h-5 text-blue-600" />
                          </div>
                          <div>
                            <p className="font-medium">{employee.name}</p>
                            <p className="text-sm text-muted-foreground">{employee.email}</p>
                            <div className="flex items-center space-x-2 mt-1">
                              <Badge variant="outline">{t(`business.${employee.role}`)}</Badge>
                              <Badge className={getStatusColor(employee.status)}>{t(`business.${employee.status}`)}</Badge>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="flex items-center space-x-2 mb-2">
                            <MiniProgressCircle progress={employee.trainingProgress} size={20} />
                            <span className="text-sm font-medium">{employee.trainingProgress}%</span>
                          </div>
                          <div className="flex space-x-1">
                            <Button variant="outline" size="sm">
                              <Edit3 className="w-3 h-3" />
                            </Button>
                            <Button variant="outline" size="sm" className="text-red-600">
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>{t('business.pendingInvitations')}</CardTitle>
                  <CardDescription>{pendingInvitations.length} pending invitations</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {pendingInvitations.map((employee) => (
                      <div key={employee.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                            <Clock className="w-5 h-5 text-yellow-600" />
                          </div>
                          <div>
                            <p className="font-medium">{employee.name}</p>
                            <p className="text-sm text-muted-foreground">{employee.email}</p>
                            <div className="flex items-center space-x-2 mt-1">
                              <Badge variant="outline">{t(`business.${employee.role}`)}</Badge>
                              <Badge className="bg-yellow-600">{t('business.pending')}</Badge>
                            </div>
                          </div>
                        </div>
                        <div className="flex space-x-1">
                          <Button variant="outline" size="sm">
                            {t('business.resend')}
                          </Button>
                          <Button variant="outline" size="sm" className="text-red-600">
                            {t('business.cancel')}
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Data Overview Tab */}
          <TabsContent value="data" className="space-y-6">
            <div>
              <h3 className="text-lg font-medium">{t('business.dataOverview')}</h3>
              <p className="text-sm text-muted-foreground">{t('business.viewReports')}</p>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
              <Card className="cursor-pointer hover:shadow-lg transition-all duration-300 group">
                <CardHeader>
                  <div className="flex items-center space-x-4">
                    <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                      <BarChart3 className="w-8 h-8 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <CardTitle className="text-xl mb-2">Compliance Reports</CardTitle>
                      <CardDescription>
                        View detailed compliance analytics and trends
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Current Score:</span>
                      <span className="font-medium text-green-600">{complianceScore}%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Last 30 days</span>
                      <Badge variant="outline" className="group-hover:bg-blue-600 group-hover:text-white transition-colors">
                        {t('general.view')}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="cursor-pointer hover:shadow-lg transition-all duration-300 group">
                <CardHeader>
                  <div className="flex items-center space-x-4">
                    <div className="w-16 h-16 bg-green-100 rounded-lg flex items-center justify-center group-hover:bg-green-200 transition-colors">
                      <Users className="w-8 h-8 text-green-600" />
                    </div>
                    <div className="flex-1">
                      <CardTitle className="text-xl mb-2">Training Analytics</CardTitle>
                      <CardDescription>
                        Track employee progress and completion rates
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Avg. Progress:</span>
                      <span className="font-medium text-green-600">85%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">All employees</span>
                      <Badge variant="outline" className="group-hover:bg-green-600 group-hover:text-white transition-colors">
                        {t('general.view')}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="cursor-pointer hover:shadow-lg transition-all duration-300 group">
                <CardHeader>
                  <div className="flex items-center space-x-4">
                    <div className="w-16 h-16 bg-orange-100 rounded-lg flex items-center justify-center group-hover:bg-orange-200 transition-colors">
                      <Shield className="w-8 h-8 text-orange-600" />
                    </div>
                    <div className="flex-1">
                      <CardTitle className="text-xl mb-2">Safety Metrics</CardTitle>
                      <CardDescription>
                        Monitor temperature logs and safety incidents
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Safety Score:</span>
                      <span className="font-medium text-green-600">98%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">0 incidents</span>
                      <Badge variant="outline" className="group-hover:bg-orange-600 group-hover:text-white transition-colors">
                        {t('general.view')}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Monthly Performance Summary</CardTitle>
                <CardDescription>Key metrics for {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-green-600 mb-2">156</div>
                    <div className="text-sm text-muted-foreground">Temperature Checks</div>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-blue-600 mb-2">23</div>
                    <div className="text-sm text-muted-foreground">Deliveries Logged</div>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-purple-600 mb-2">12</div>
                    <div className="text-sm text-muted-foreground">Training Modules</div>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-orange-600 mb-2">2</div>
                    <div className="text-sm text-muted-foreground">Safety Incidents</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default MyBusiness;