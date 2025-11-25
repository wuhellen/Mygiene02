import React from 'react';
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { TrendingUp, Users, Award, Truck, ClipboardCheck } from "lucide-react";
import { useLanguage } from '../utils/languageContext';
import { ProgressCircle, MiniProgressCircle, ProgressBar } from './ProgressCircle';
import { User, DeliveryLog, View } from '../types';

interface EnhancedDashboardProps {
  user: User;
  onNavigate: (view: View) => void;
  deliveries: DeliveryLog[];
}

export const EnhancedDashboard: React.FC<EnhancedDashboardProps> = ({ 
  user, 
  onNavigate, 
  deliveries 
}) => {
  const { t } = useLanguage();
  
  const todayDeliveries = deliveries.filter(d => {
    const deliveryDate = new Date(d.deliveryDate);
    const today = new Date();
    return deliveryDate.toDateString() === today.toDateString();
  });

  const nonCompliantDeliveries = deliveries.filter(d => !d.isCompliant || d.status === 'rejected');
  const totalWasteCost = deliveries.reduce((sum, d) => sum + (d.wasteCost || 0), 0);
  const overallProgress = user.trainingProgress?.level1?.percentage || 17;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1>{t('dashboard.welcome')}, {user.name}!</h1>
              <p className="text-muted-foreground">
                {t('dashboard.welcomeDescription')}
              </p>
            </div>
            <div className="hidden md:block">
              <ProgressCircle 
                progress={overallProgress} 
                size={100}
                showPercentage={true}
                color="#059669"
              />
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t('dashboard.trainingProgress')}</CardTitle>
              <Award className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-4">
                <MiniProgressCircle progress={overallProgress} color="#059669" />
                <div>
                  <div className="text-2xl font-bold text-green-700">{overallProgress}%</div>
                  <p className="text-xs text-green-600">
                    {user.trainingProgress?.level1?.completed || 1}/
                    {user.trainingProgress?.level1?.total || 6} {t('training.modulesComplete')}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t('dashboard.todaysDeliveries')}</CardTitle>
              <Truck className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-700">{todayDeliveries.length}</div>
              <p className="text-xs text-blue-600">{t('dashboard.loggedDeliveries')}</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-emerald-50 to-green-50 border-emerald-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t('dashboard.complianceRate')}</CardTitle>
              <TrendingUp className="h-4 w-4 text-emerald-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-emerald-700">98%</div>
              <p className="text-xs text-emerald-600">{t('dashboard.lastSevenDays')}</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-red-50 to-rose-50 border-red-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t('dashboard.wasteCost')}</CardTitle>
              <Users className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-700">€{totalWasteCost.toFixed(2)}</div>
              <p className="text-xs text-red-600">{t('dashboard.thisMonth')}</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <Card className="cursor-pointer hover:shadow-lg transition-all duration-300 group" onClick={() => onNavigate('training-dashboard')}>
            <CardHeader>
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-green-100 rounded-lg flex items-center justify-center group-hover:bg-green-200 transition-colors">
                  <Award className="w-8 h-8 text-green-600" />
                </div>
                <div className="flex-1">
                  <CardTitle className="text-xl mb-2">{t('dashboard.myTraining')}</CardTitle>
                  <CardDescription>
                    {t('dashboard.trainingDescription')}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <ProgressBar 
                  progress={overallProgress}
                  height={8}
                  color="#059669"
                  showLabel={false}
                />
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{t('dashboard.nextModule')}</span>
                  <Badge variant="outline" className="group-hover:bg-green-600 group-hover:text-white transition-colors">
                    {t('dashboard.continueLearning')}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:shadow-lg transition-all duration-300 group" onClick={() => onNavigate('temperature-logging')}>
            <CardHeader>
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                  <ClipboardCheck className="w-8 h-8 text-blue-600" />
                </div>
                <div className="flex-1">
                  <CardTitle className="text-xl mb-2">{t('dashboard.temperatureChecks')}</CardTitle>
                  <CardDescription>
                    {t('dashboard.temperatureDescription')}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{t('dashboard.recentCompliance')}</span>
                  <span className="font-medium text-green-600">98%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{t('dashboard.todayChecks')}</span>
                  <Badge variant="outline" className="group-hover:bg-blue-600 group-hover:text-white transition-colors">
                    {t('dashboard.logTemperature')}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:shadow-lg transition-all duration-300 group" onClick={() => onNavigate('delivery-logging')}>
            <CardHeader>
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-orange-100 rounded-lg flex items-center justify-center group-hover:bg-orange-200 transition-colors">
                  <Truck className="w-8 h-8 text-orange-600" />
                </div>
                <div className="flex-1">
                  <CardTitle className="text-xl mb-2">{t('dashboard.deliveryLogging')}</CardTitle>
                  <CardDescription>
                    {t('dashboard.deliveryDescription')}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{t('dashboard.todaysDeliveries').toLowerCase()}:</span>
                  <span className="font-medium text-blue-600">{todayDeliveries.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    {nonCompliantDeliveries.length} {t('dashboard.nonCompliant')}
                  </span>
                  <Badge variant="outline" className="group-hover:bg-orange-600 group-hover:text-white transition-colors">
                    {t('dashboard.logDelivery')}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default EnhancedDashboard;