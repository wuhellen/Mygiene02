import React from 'react';
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { PlayCircle, CheckCircle, Clock, Award, Book, Users, ArrowLeft } from "lucide-react";

interface User {
  id: string;
  name: string;
  email: string;
}

interface CourseProgress {
  moduleId: string;
  completed: boolean;
  quizScores: number[];
  completedAt?: Date;
}

interface CourseDashboardProps {
  user: User;
  onNavigate: (view: string) => void;
}

const HACCP_MODULES = [
  {
    id: 'module1',
    title: 'Introduction to HACCP',
    description: 'Learn the fundamentals of HACCP principles and food safety management systems.',
    duration: '15 minutes',
    topics: ['What is HACCP?', 'Seven HACCP Principles', 'Legal Requirements', 'Food Safety Culture']
  },
  {
    id: 'module2',
    title: 'Personal Hygiene',
    description: 'Essential personal hygiene practices for food handlers in professional environments.',
    duration: '12 minutes',
    topics: ['Hand Washing', 'Protective Clothing', 'Personal Health', 'Hygiene Facilities']
  },
  {
    id: 'module3',
    title: 'Food Contamination',
    description: 'Understanding types of contamination and how to prevent them in food preparation.',
    duration: '18 minutes',
    topics: ['Biological Hazards', 'Chemical Hazards', 'Physical Hazards', 'Cross-Contamination']
  },
  {
    id: 'module4',
    title: 'Temperature Control',
    description: 'Critical temperature control points and safe food storage practices.',
    duration: '20 minutes',
    topics: ['Danger Zone', 'Cold Storage', 'Hot Holding', 'Temperature Monitoring']
  },
  {
    id: 'module5',
    title: 'Cleaning & Sanitization',
    description: 'Proper cleaning and sanitization procedures for food service environments.',
    duration: '16 minutes',
    topics: ['Cleaning vs Sanitizing', 'Chemical Sanitizers', 'Cleaning Schedules', 'Equipment Maintenance']
  },
  {
    id: 'module6',
    title: 'Record Keeping & Documentation',
    description: 'Maintaining proper HACCP records and documentation for compliance.',
    duration: '14 minutes',
    topics: ['HACCP Records', 'Temperature Logs', 'Corrective Actions', 'Verification Procedures']
  }
];

export function CourseDashboard({ user, onNavigate }: CourseDashboardProps) {
  // Demo course progress
  const courseProgress: CourseProgress[] = [
    { moduleId: 'module1', completed: true, quizScores: [85, 92], completedAt: new Date() },
    { moduleId: 'module2', completed: false, quizScores: [] }
  ];

  const onStartModule = (moduleId: string) => {
    console.log('Starting module:', moduleId);
    // Could navigate to module view
  };
  const getModuleStatus = (moduleId: string) => {
    const progress = courseProgress.find(p => p.moduleId === moduleId);
    return progress?.completed ? 'completed' : 'not-started';
  };

  const getModuleScore = (moduleId: string) => {
    const progress = courseProgress.find(p => p.moduleId === moduleId);
    if (!progress?.quizScores.length) return null;
    
    const average = progress.quizScores.reduce((a, b) => a + b, 0) / progress.quizScores.length;
    return Math.round(average);
  };

  const completedModules = courseProgress.filter(p => p.completed).length;
  const overallProgress = (completedModules / HACCP_MODULES.length) * 100;
  const canGetCertificate = completedModules === HACCP_MODULES.length;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header with back button */}
        <div className="mb-8">
          {onBack && (
            <Button 
              variant="ghost" 
              onClick={() => onNavigate('main-dashboard')}
              className="p-0 h-auto font-normal text-muted-foreground hover:text-foreground mb-4"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          )}
          <h1 className="mb-2">My HACCP+ Training</h1>
          <p className="text-muted-foreground">
            Continue your HACCP Level 1 certification journey
          </p>
        </div>

        {/* Progress Overview */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Overall Progress</CardTitle>
              <Book className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{completedModules}/{HACCP_MODULES.length}</div>
              <Progress value={overallProgress} className="mt-2" />
              <p className="text-xs text-muted-foreground mt-2">
                {Math.round(overallProgress)}% Complete
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Time Invested</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{completedModules * 15} min</div>
              <p className="text-xs text-muted-foreground">
                Approximate study time
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Certification Status</CardTitle>
              <Award className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {canGetCertificate ? '✓' : 'In Progress'}
              </div>
              <p className="text-xs text-muted-foreground">
                {canGetCertificate ? 'Ready to claim!' : `${HACCP_MODULES.length - completedModules} modules remaining`}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Certificate Status */}
        {canGetCertificate && (
          <Card className="mb-8 border-green-200 bg-green-50/50">
            <CardHeader>
              <div className="flex items-center space-x-2">
                <Award className="h-6 w-6 text-green-600" />
                <CardTitle className="text-green-800">Congratulations!</CardTitle>
              </div>
              <CardDescription className="text-green-700">
                You've completed all modules and are ready to claim your HACCP Level 1 Certificate.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="bg-green-600 hover:bg-green-700">
                <Award className="w-4 h-4 mr-2" />
                View Certificate
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Course Modules */}
        <div className="space-y-6">
          <h2 className="text-2xl font-bold mb-6">HACCP Level 1 Modules</h2>
          
          <div className="grid gap-6">
            {HACCP_MODULES.map((module, index) => {
              const status = getModuleStatus(module.id);
              const score = getModuleScore(module.id);
              
              return (
                <Card key={module.id} className={`${status === 'completed' ? 'border-green-200 bg-green-50/30' : ''}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <span className="flex items-center justify-center w-8 h-8 rounded-full bg-green-100 text-green-600 font-medium text-sm">
                            {index + 1}
                          </span>
                          <CardTitle className="text-lg">{module.title}</CardTitle>
                          {status === 'completed' && (
                            <CheckCircle className="h-5 w-5 text-green-600" />
                          )}
                        </div>
                        <CardDescription className="ml-11">
                          {module.description}
                        </CardDescription>
                      </div>
                      <div className="flex flex-col items-end space-y-2">
                        <Badge variant={status === 'completed' ? 'default' : 'secondary'}>
                          {status === 'completed' ? 'Completed' : 'Not Started'}
                        </Badge>
                        {score && (
                          <Badge variant="outline" className="text-green-600 border-green-600">
                            Score: {score}%
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="ml-11 space-y-4">
                      <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <div className="flex items-center space-x-4">
                          <span className="flex items-center">
                            <Clock className="w-4 h-4 mr-1" />
                            {module.duration}
                          </span>
                          <span className="flex items-center">
                            <Users className="w-4 h-4 mr-1" />
                            {module.topics.length} topics
                          </span>
                        </div>
                      </div>
                      
                      <div className="flex flex-wrap gap-2">
                        {module.topics.map((topic, topicIndex) => (
                          <Badge key={topicIndex} variant="outline" className="text-xs">
                            {topic}
                          </Badge>
                        ))}
                      </div>
                      
                      <Button 
                        onClick={() => onStartModule(module.id)}
                        className={status === 'completed' ? 'bg-green-600 hover:bg-green-700' : ''}
                        variant={status === 'completed' ? 'default' : 'outline'}
                      >
                        <PlayCircle className="w-4 h-4 mr-2" />
                        {status === 'completed' ? 'Review Module' : 'Start Module'}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}