import React from 'react';
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { CheckCircle } from "lucide-react";
import { useLanguage } from '../utils/languageContext';
import { MiniProgressCircle } from './ProgressCircle';
import { User } from '../types';

interface EnhancedTemperatureLoggingProps {
  user: User;
  onNavigate: (view: string) => void;
}

export const EnhancedTemperatureLogging: React.FC<EnhancedTemperatureLoggingProps> = ({ user, onNavigate }) => {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <Button 
            variant="ghost" 
            onClick={() => onNavigate('main-dashboard')} 
            className="p-0 h-auto font-normal text-muted-foreground hover:text-foreground mb-4"
          >
            ← {t('dashboard.backToDashboard')}
          </Button>
          <h1>{t('temp.temperatureLogging')}</h1>
          <p className="text-muted-foreground">{t('temp.recordChecks')}</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          <Card className="h-fit">
            <CardHeader>
              <CardTitle>{t('temp.logNewTemperature')}</CardTitle>
              <CardDescription>{t('temp.recordTemperatureCheck')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">{t('temp.zoneArea')}</label>
                <select className="w-full px-3 py-2 border border-border rounded-md bg-background">
                  <option>Kitchen Fridge</option>
                  <option>Walk-in Freezer</option>
                  <option>Display Fridge</option>
                  <option>Storage Freezer</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">{t('temp.equipmentType')}</label>
                <select className="w-full px-3 py-2 border border-border rounded-md bg-background">
                  <option>{t('temp.fridge')}</option>
                  <option>{t('temp.freezer')}</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">{t('temp.temperature')}</label>
                <input
                  type="number"
                  step="0.1"
                  placeholder="Enter temperature"
                  className="w-full px-3 py-2 border border-border rounded-md bg-background"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">
                  {t('temp.notes')} ({t('temp.optional')})
                </label>
                <textarea
                  placeholder={t('temp.additionalNotes')}
                  className="w-full px-3 py-2 border border-border rounded-md bg-background"
                  rows={3}
                />
              </div>
              <Button className="w-full bg-green-600 hover:bg-green-700">
                <CheckCircle className="w-4 h-4 mr-2" />
                {t('temp.recordTemperature')}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t('temp.recentLogs')}</CardTitle>
              <CardDescription>{t('temp.todaysChecks')}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { zone: 'Kitchen Fridge', temp: 4.2, time: '14:30', compliant: true },
                  { zone: 'Walk-in Freezer', temp: -18.5, time: '12:15', compliant: true },
                  { zone: 'Display Fridge', temp: 6.8, time: '10:00', compliant: false }
                ].map((log, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg hover:shadow-sm transition-shadow">
                    <div>
                      <p className="font-medium text-sm">{log.zone}</p>
                      <p className="text-xs text-muted-foreground">{log.time}</p>
                    </div>
                    <div className="text-right flex items-center space-x-3">
                      <div>
                        <p className={`font-bold ${log.compliant ? 'text-green-600' : 'text-red-600'}`}>
                          {log.temp}°C
                        </p>
                        <Badge 
                          variant={log.compliant ? 'default' : 'destructive'} 
                          className={log.compliant ? 'bg-green-600 text-xs' : 'text-xs'}
                        >
                          {log.compliant ? t('temp.compliant') : t('temp.alert')}
                        </Badge>
                      </div>
                      <MiniProgressCircle 
                        progress={log.compliant ? 100 : 0}
                        color={log.compliant ? '#059669' : '#dc2626'}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default EnhancedTemperatureLogging;