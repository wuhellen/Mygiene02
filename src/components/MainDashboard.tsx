import React from 'react';
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { BookOpen, ClipboardCheck, Award, AlertTriangle, TrendingUp, Calendar, Users, Thermometer, Building2, FileText } from "lucide-react";

interface User {
  id: string;
  name: string;
  email: string;
  role: 'employee' | 'manager' | 'admin' | 'super-admin' | 'business-admin';
  company?: string;
  businessId?: string;
}

interface Business {
  id: string;
  name: string;
  businessType: string;
  customZones: BusinessZone[];
}

interface BusinessZone {
  id: string;
  businessId: string;
  name: string;
  equipmentTypes: ('fridge' | 'freezer')[];
  isCustom: boolean;
  description?: string;
}

interface CourseProgress {
  moduleId: string;
  completed: boolean;
  quizScores: number[];
  completedAt?: Date;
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

interface MainDashboardProps {
  user: User;
  business?: Business;
  courseProgress: CourseProgress[];
  temperatureLogs: TemperatureLog[];
  onNavigateToTraining: () => void;
  onNavigateToLogging: () => void;
  onNavigateToCertificates: () => void;
  onNavigateToReports?: () => void;
  onNavigateToAdmin?: () => void;
}

export function MainDashboard({ 
  user, 
  business,
  courseProgress, 
  temperatureLogs, 
  onNavigateToTraining, 
  onNavigateToLogging,
  onNavigateToCertificates,
  onNavigateToReports,
  onNavigateToAdmin
}: MainDashboardProps) {
  
  const TOTAL_MODULES = 6;
  const completedModules = courseProgress.filter(p => p.completed).length;
  const trainingProgress = (completedModules / TOTAL_MODULES) * 100;
  
  // Calculate today's temperature logs
  const today = new Date();
  const todayLogs = temperatureLogs.filter(log => {
    const logDate = new Date(log.date);
    return logDate.toDateString() === today.toDateString();
  });
  
  // Calculate compliance rate for last 7 days
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const recentLogs = temperatureLogs.filter(log => new Date(log.date) >= sevenDaysAgo);
  const complianceRate = recentLogs.length > 0 
    ? Math.round((recentLogs.filter(log => log.isCompliant).length / recentLogs.length) * 100)
    : 100;

  // Get recent non-compliant logs
  const recentNonCompliantLogs = recentLogs
    .filter(log => !log.isCompliant)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 3);

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-2">
            {business && <Building2 className="w-5 h-5 text-green-600" />}
            <h1>Welcome to HACCP+, {user.name}!</h1>
          </div>
          <p className="text-muted-foreground">
            {business 
              ? `Manage your food safety training and compliance at ${business.name}`
              : 'Manage your food safety training and compliance in one place'
            }
          </p>
        </div>

        {/* Business Info */}
        {business && (
          <Card className="mb-8 bg-green-50/50 border-green-200">
            <CardHeader>
              <div className="flex items-center space-x-3">
                <Building2 className="w-5 h-5 text-green-600" />
                <div>
                  <CardTitle className="text-green-800">{business.name}</CardTitle>
                  <CardDescription className="text-green-700">
                    {business.businessType} • {business.customZones.length} HACCP zones configured
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
          </Card>
        )}

        {/* Quick Stats */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Training Progress</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{Math.round(trainingProgress)}%</div>
              <p className="text-xs text-muted-foreground">
                {completedModules}/{TOTAL_MODULES} modules complete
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
                Temperature checks logged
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
                Last 7 days
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Role</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold capitalize">{user.role.replace('-', ' ')}</div>
              <p className="text-xs text-muted-foreground">
                Access level
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Action Cards */}
        <div className="grid lg:grid-cols-4 gap-6 mb-8">
          {/* My HACCP+ Training */}
          <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={onNavigateToTraining}>
            <CardHeader>
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-green-100 rounded-lg flex items-center justify-center">
                  <BookOpen className="w-8 h-8 text-green-600" />
                </div>
                <div className="flex-1">
                  <CardTitle className="text-xl mb-2">My HACCP+</CardTitle>
                  <CardDescription>
                    Continue your food safety certification training
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-green-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${trainingProgress}%` }}
                  ></div>
                </div>
                
                {completedModules < TOTAL_MODULES ? (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">
                      Next: Module {completedModules + 1}
                    </span>
                    <Badge variant="outline">Continue Learning</Badge>
                  </div>
                ) : (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-green-600">
                      ✓ Training Complete
                    </span>
                    <Badge className="bg-green-600">
                      <Award className="w-3 h-3 mr-1" />
                      Certificate Ready
                    </Badge>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Log/Record Temperature */}
          <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={onNavigateToLogging}>
            <CardHeader>
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center">
                  <ClipboardCheck className="w-8 h-8 text-blue-600" />
                </div>
                <div className="flex-1">
                  <CardTitle className="text-xl mb-2">Log/Record</CardTitle>
                  <CardDescription>
                    Record HACCP temperature checks and monitoring
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Recent compliance:</span>
                  <span className={`font-medium ${complianceRate >= 95 ? 'text-green-600' : complianceRate >= 80 ? 'text-yellow-600' : 'text-red-600'}`}>
                    {complianceRate}%
                  </span>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    Today: {todayLogs.length} checks
                  </span>
                  <Badge variant="outline">Log Temperature</Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* My Qualifications */}
          <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={onNavigateToCertificates}>
            <CardHeader>
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Award className="w-8 h-8 text-purple-600" />
                </div>
                <div className="flex-1">
                  <CardTitle className="text-xl mb-2">My Qualifications</CardTitle>
                  <CardDescription>
                    View and manage your HACCP+ certificates
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Training status:</span>
                  <span className={`font-medium ${completedModules === TOTAL_MODULES ? 'text-green-600' : 'text-blue-600'}`}>
                    {completedModules === TOTAL_MODULES ? 'Certificate Ready' : `${completedModules}/${TOTAL_MODULES} Complete`}
                  </span>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    {completedModules === TOTAL_MODULES ? 'Generate Certificate' : 'Continue Training'}
                  </span>
                  <Badge variant="outline" className={completedModules === TOTAL_MODULES ? 'border-green-600 text-green-600' : ''}>
                    {completedModules === TOTAL_MODULES ? 'Download Ready' : 'In Progress'}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* Admin Access Card - only show for admin/super-admin users */}
          {(user.role === 'admin' || user.role === 'super-admin') && onNavigateToAdmin && (
            <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={onNavigateToAdmin}>
              <CardHeader>
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 bg-red-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-8 h-8 text-red-600" />
                  </div>
                  <div className="flex-1">
                    <CardTitle className="text-xl mb-2">Admin Dashboard</CardTitle>
                    <CardDescription>
                      System administration and analytics
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Role:</span>
                    <span className="font-medium text-red-600 capitalize">
                      {user.role === 'super-admin' ? 'Super Admin' : 'Admin'}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">
                      System management access
                    </span>
                    <Badge variant="outline" className="border-red-600 text-red-600">
                      Admin Access
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Reports Card - available for all users */}
          {onNavigateToReports && (
            <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={onNavigateToReports}>
              <CardHeader>
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-8 h-8 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <CardTitle className="text-xl mb-2">Reports & Analytics</CardTitle>
                    <CardDescription>
                      Export compliance data and generate reports
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Recent compliance:</span>
                    <span className={`font-medium ${complianceRate >= 95 ? 'text-green-600' : complianceRate >= 80 ? 'text-yellow-600' : 'text-red-600'}`}>
                      {complianceRate}%
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">
                      Data export available
                    </span>
                    <Badge variant="outline" className="border-blue-600 text-blue-600">
                      Generate Report
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Alerts and Recent Activity */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Alerts */}
          {recentNonCompliantLogs.length > 0 && (
            <Card className="border-yellow-200 bg-yellow-50/50">
              <CardHeader>
                <div className="flex items-center space-x-2">
                  <AlertTriangle className="w-5 h-5 text-yellow-600" />
                  <CardTitle className="text-yellow-800">Recent Alerts</CardTitle>
                </div>
                <CardDescription className="text-yellow-700">
                  Temperature logs requiring attention
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {recentNonCompliantLogs.map((log) => (
                    <div key={log.id} className="flex items-center justify-between p-3 bg-white rounded border">
                      <div>
                        <p className="font-medium text-sm">{log.zone} - {log.equipmentType}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(log.date).toLocaleDateString()} by {log.userName}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-red-600">{log.temperature}°C</p>
                        <p className="text-xs text-muted-foreground">
                          {log.action === 'notify_manager' ? 'Manager notified' : 'Requires action'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Calendar className="w-5 h-5" />
                <span>Recent Activity</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {todayLogs.slice(0, 3).map((log) => (
                  <div key={log.id} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{log.zone} check</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(log.date).toLocaleTimeString()}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`text-sm font-medium ${log.isCompliant ? 'text-green-600' : 'text-red-600'}`}>
                        {log.temperature}°C
                      </span>
                      {log.isCompliant ? (
                        <Badge variant="outline" className="text-green-600 border-green-600 text-xs">
                          ✓
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-red-600 border-red-600 text-xs">
                          !
                        </Badge>
                      )}
                    </div>
                  </div>
                ))}
                
                {todayLogs.length === 0 && (
                  <p className="text-center text-muted-foreground text-sm py-8">
                    No temperature logs recorded today
                  </p>
                )}
                
                {todayLogs.length > 3 && (
                  <Button variant="ghost" className="w-full text-sm" onClick={onNavigateToLogging}>
                    View all {todayLogs.length} logs
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}