import React from 'react';
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Shield, TrendingUp, Award, ClipboardCheck, Truck, LogOut, Settings, User, Building2, Target } from "lucide-react";
import { ImageWithFallback } from './figma/ImageWithFallback';
import { useLanguage } from '../utils/languageContext';
import { Language } from '../utils/translations';
import mygieneLogoGreen from 'figma:asset/4ba7ae42286d806cfbb608507977e3d4c55a569c.png';

interface AppUser {
  id: string;
  name: string;
  email: string;
  role: 'employee' | 'manager' | 'admin' | 'super-admin' | 'business-admin';
  company?: string;
  businessId?: string;
  language?: Language;
  trainingProgress?: {
    level1: { completed: number; total: number; percentage: number };
    level2: { completed: number; total: number; percentage: number };
    level3: { completed: number; total: number; percentage: number };
  };
}

interface SimpleDashboardProps {
  user: AppUser;
  onLogout: () => void;
  onNavigateToAdmin: () => void;
}

export const SimpleDashboard = ({ user, onLogout, onNavigateToAdmin }: SimpleDashboardProps) => {
  const { t } = useLanguage();
  const isDemoMode = localStorage.getItem('mygiene_access_token') === 'demo-token';

  return (
    <div className="min-h-screen bg-background">
      {isDemoMode && (
        <div className="bg-blue-100 border-b border-blue-200 px-4 py-2 text-center">
          <p className="text-sm text-blue-800">
            <strong>Demo Mode:</strong> You're viewing a preview of the Mygiene.ie platform. 
            Real authentication requires Supabase configuration.
          </p>
        </div>
      )}
      
      <div className="border-b bg-gradient-to-r from-green-50 to-blue-50">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <img src={mygieneLogoGreen} alt="Mygiene.ie" className="h-8" />
            <div>
              <div className="flex items-center space-x-2 mb-1">
                <h1 className="font-semibold">Welcome back, {user.name}!</h1>
                <Badge className="bg-green-100 text-green-800 text-xs">
                  <Shield className="w-3 h-3 mr-1" />
                  HACCP+ Certified
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">{user.company} • Industry-Leading Compliance Platform</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {(user.role === 'admin' || user.role === 'super-admin') && (
              <Button variant="outline" onClick={onNavigateToAdmin}>
                <Settings className="w-4 h-4 mr-2" />
                Admin Dashboard
              </Button>
            )}
            <Button variant="outline" onClick={onLogout}>
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </div>
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <div className="relative bg-gradient-to-r from-green-600 to-blue-600 rounded-lg p-6 text-white overflow-hidden">
            <div className="absolute inset-0 opacity-10">
              <ImageWithFallback 
                src="https://images.unsplash.com/photo-1715796832019-1a119a06a711?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHxtb2Rlcm4lMjByZXN0YXVyYW50JTIwaW50ZXJpb3IlMjBwcm9mZXNzaW9uYWx8ZW58MXx8fHwxNzU2MzMxMzA1fDA&ixlib=rb-4.1.0&q=80&w=1080"
                alt="Modern professional restaurant interior"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="relative z-10 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold mb-2">HACCP+ Intelligence Dashboard</h2>
                <p className="opacity-90">Proprietary machine learning algorithms safeguarding your business</p>
              </div>
              <div className="text-right">
                <Badge className="bg-white/20 text-white border-white/30 mb-2">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  AI-Powered
                </Badge>
                <p className="text-sm opacity-75">Industry-Leading Compliance</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <Card className="border-green-200 hover:shadow-lg transition-shadow relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 opacity-10">
              <ImageWithFallback 
                src="https://images.unsplash.com/photo-1585944374711-d6221223317b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9ncmVzcyUyMHRyYWluaW5nJTIwY2VydGlmaWNhdGlvbiUyMGJhZGdlfGVufDF8fHx8MTc1NjMzMTQxMHww&ixlib=rb-4.1.0&q=80&w=1080"
                alt="Training progress and certification"
                className="w-full h-full object-cover"
              />
            </div>
            <CardHeader className="relative z-10">
              <CardTitle className="flex items-center space-x-2">
                <Award className="w-5 h-5 text-green-600" />
                <span>HACCP+ Training Progress</span>
              </CardTitle>
              <Badge className="bg-green-100 text-green-800 w-fit">ML-Enhanced</Badge>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-2xl font-bold text-green-600">
                {user.trainingProgress?.level1?.percentage || 0}%
              </div>
              <p className="text-sm text-muted-foreground">
                Level 1 HACCP+ Certification
              </p>
              <p className="text-xs text-green-600 mt-1">
                Machine learning adaptive progress
              </p>
            </CardContent>
          </Card>

          <Card className="border-blue-200 hover:shadow-lg transition-shadow relative overflow-hidden">
            <div className="absolute top-0 right-0 w-16 h-16 opacity-20 text-blue-600">
              <ClipboardCheck className="w-full h-full" />
            </div>
            <CardHeader className="relative z-10">
              <CardTitle className="flex items-center space-x-2">
                <ClipboardCheck className="w-5 h-5 text-blue-600" />
                <span>Smart Temperature Logs</span>
              </CardTitle>
              <Badge className="bg-blue-100 text-blue-800 w-fit">AI Analytics</Badge>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-2xl font-bold text-blue-600">0</div>
              <p className="text-sm text-muted-foreground">
                Intelligent records today
              </p>
              <p className="text-xs text-blue-600 mt-1">
                Predictive compliance monitoring
              </p>
            </CardContent>
          </Card>

          <Card className="border-orange-200 hover:shadow-lg transition-shadow relative overflow-hidden">
            <div className="absolute top-0 right-0 w-16 h-16 opacity-20 text-orange-600">
              <Truck className="w-full h-full" />
            </div>
            <CardHeader className="relative z-10">
              <CardTitle className="flex items-center space-x-2">
                <Truck className="w-5 h-5 text-orange-600" />
                <span>Delivery Intelligence</span>
              </CardTitle>
              <Badge className="bg-orange-100 text-orange-800 w-fit">ML Insights</Badge>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-2xl font-bold text-orange-600">0</div>
              <p className="text-sm text-muted-foreground">
                Smart deliveries logged today
              </p>
              <p className="text-xs text-orange-600 mt-1">
                Proprietary supplier analysis
              </p>
            </CardContent>
          </Card>
        </div>

        <Card className="mt-8 border-purple-200 overflow-hidden">
          <div className="grid lg:grid-cols-3 gap-0">
            <div className="lg:col-span-2">
              <CardHeader>
                <div className="flex items-center space-x-2 mb-2">
                  <Badge className="bg-purple-100 text-purple-800">
                    <Shield className="w-3 h-3 mr-1" />
                    HACCP+ Onboarding
                  </Badge>
                </div>
                <CardTitle>Welcome to Industry-Leading Food Safety</CardTitle>
                <CardDescription>
                  Your business account has been successfully created on Ireland's most advanced HACCP+ platform. 
                  Start with our proprietary machine learning-enhanced training system.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-gradient-to-r from-purple-50 to-green-50 rounded-lg p-4">
                  <h3 className="font-semibold mb-3 flex items-center">
                    <Building2 className="w-4 h-4 mr-2 text-purple-600" />
                    Business Profile - HACCP+ Certified
                  </h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Business:</span> {user.company}
                    </div>
                    <div>
                      <span className="text-muted-foreground">Role:</span> {user.role}
                    </div>
                    <div>
                      <span className="text-muted-foreground">Email:</span> {user.email}
                    </div>
                    <div>
                      <span className="text-muted-foreground">HACCP+ ID:</span> {user.businessId}
                    </div>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <h4 className="font-medium flex items-center">
                    <Target className="w-4 h-4 mr-2 text-green-600" />
                    Next Steps: Begin HACCP+ Certification
                  </h4>
                  <ul className="text-sm text-muted-foreground space-y-1 ml-6">
                    <li>• Complete Level 1 HACCP+ training with AI-enhanced modules</li>
                    <li>• Set up intelligent temperature monitoring systems</li>
                    <li>• Configure proprietary delivery tracking and supplier analytics</li>
                    <li>• Access machine learning compliance insights</li>
                  </ul>
                </div>
                
                <div className="pt-4">
                  <Button className="bg-green-600 hover:bg-green-700 w-full md:w-auto">
                    <Award className="w-4 h-4 mr-2" />
                    Start Level 1 HACCP+ Training
                  </Button>
                </div>
              </CardContent>
            </div>
            <div className="relative bg-gradient-to-br from-purple-100 to-green-100">
              <ImageWithFallback 
                src="https://images.unsplash.com/photo-1552564076-46ed4a49f84f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxidXNpbmVzcyUyMG9uYm9hcmRpbmclMjB3ZWxjb21lJTIwcHJvZmVzc2lvbmFsfGVufDF8fHx8MTc1NjMzMTQzNnww&ixlib=rb-4.1.0&q=80&w=1080"
                alt="Professional welcome and business onboarding"
                className="w-full h-full object-cover opacity-60"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-purple-600/20 to-green-600/20"></div>
              <div className="absolute bottom-4 left-4 right-4">
                <div className="bg-white/90 backdrop-blur-sm rounded-lg p-3">
                  <p className="text-sm font-medium text-purple-600">Ready to get started?</p>
                  <p className="text-xs text-muted-foreground">Your HACCP+ journey begins here</p>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};