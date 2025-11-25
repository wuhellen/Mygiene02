import React from 'react';
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { CheckCircle } from "lucide-react";
import { useLanguage } from '../utils/languageContext';
import { ProgressCircle, ProgressBar } from './ProgressCircle';
import { User } from '../types';

interface EnhancedTrainingProps {
  user: User;
  onBack: () => void;
}

export const EnhancedTraining: React.FC<EnhancedTrainingProps> = ({ user, onBack }) => {
  const { t } = useLanguage();
  
  const modules = [
    { id: 1, titleKey: 'training.modules.intro' as const, completed: true },
    { id: 2, titleKey: 'training.modules.hygiene' as const, completed: false },
    { id: 3, titleKey: 'training.modules.contamination' as const, completed: false },
    { id: 4, titleKey: 'training.modules.temperature' as const, completed: false },
    { id: 5, titleKey: 'training.modules.cleaning' as const, completed: false },
    { id: 6, titleKey: 'training.modules.documentation' as const, completed: false }
  ];

  const completedModules = modules.filter(m => m.completed).length;
  const progressPercentage = (completedModules / modules.length) * 100;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <Button 
            variant="ghost" 
            onClick={onBack} 
            className="p-0 h-auto font-normal text-muted-foreground hover:text-foreground mb-4"
          >
            ← {t('dashboard.backToDashboard')}
          </Button>
          <div className="flex items-center justify-between">
            <div>
              <h1>{t('training.haccpLevel1')}</h1>
              <p className="text-muted-foreground">{t('training.completeModules')}</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className="text-2xl font-bold text-green-600">{completedModules}/{modules.length}</div>
                <div className="text-sm text-muted-foreground">{t('training.modulesComplete')}</div>
              </div>
              <ProgressCircle 
                progress={progressPercentage}
                size={80}
                showPercentage={true}
                color="#059669"
              />
            </div>
          </div>
        </div>

        <div className="mb-6">
          <ProgressBar 
            progress={progressPercentage}
            height={12}
            color="#059669"
            showLabel={true}
            label={`${t('dashboard.trainingProgress')} - ${Math.round(progressPercentage)}% ${t('training.moduleCompleted').toLowerCase()}`}
          />
        </div>

        <div className="grid gap-6">
          {modules.map((module) => (
            <Card 
              key={module.id} 
              className={`transition-all duration-300 ${
                module.completed 
                  ? 'border-green-200 bg-green-50/50 shadow-sm' 
                  : module.id === 2
                    ? 'border-blue-200 bg-blue-50/50 hover:shadow-md cursor-pointer'
                    : 'opacity-60'
              }`}
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                      module.completed 
                        ? 'bg-green-600 text-white' 
                        : module.id === 2
                          ? 'bg-blue-600 text-white'
                          : 'bg-muted text-muted-foreground'
                    }`}>
                      {module.completed ? (
                        <CheckCircle className="w-6 h-6" />
                      ) : (
                        <span className="font-bold">{module.id}</span>
                      )}
                    </div>
                    <div>
                      <CardTitle className="text-lg">
                        Module {module.id}
                      </CardTitle>
                      <CardDescription>
                        {t(module.titleKey)}
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {module.completed ? (
                      <Badge className="bg-green-600">{t('training.moduleCompleted')}</Badge>
                    ) : module.id === 2 ? (
                      <Button variant="default" className="bg-blue-600 hover:bg-blue-700">
                        {t('training.startModule')}
                      </Button>
                    ) : (
                      <Button variant="outline" disabled>
                        {t('training.locked')}
                      </Button>
                    )}
                  </div>
                </div>
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default EnhancedTraining; 