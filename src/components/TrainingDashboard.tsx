import React, { useState } from 'react';
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { 
  PlayCircle, 
  CheckCircle, 
  Clock, 
  Award, 
  Book, 
  Users, 
  ArrowLeft, 
  Trophy,
  Star,
  Lock
} from "lucide-react";
import { User, CourseProgress } from '../types';
import { ProgressCircle } from './ProgressCircle';

interface TrainingDashboardProps {
  user: User;
  courseProgress: CourseProgress[];
  onStartModule: (moduleId: string) => void;
  onCompleteModule: (moduleId: string, score: number) => void;
  onNavigate: (view: string) => void;
  onGenerateCertificate: () => void;
}

const HACCP_MODULES = [
  {
    id: 'module1',
    title: 'Introduction to HACCP',
    description: 'Learn the fundamentals of HACCP principles and food safety management systems.',
    duration: '15 minutes',
    topics: ['What is HACCP?', 'Seven HACCP Principles', 'Legal Requirements', 'Food Safety Culture'],
    level: 'beginner'
  },
  {
    id: 'module2',
    title: 'Personal Hygiene',
    description: 'Essential personal hygiene practices for food handlers in professional environments.',
    duration: '12 minutes',
    topics: ['Hand Washing', 'Protective Clothing', 'Personal Health', 'Hygiene Facilities'],
    level: 'beginner'
  },
  {
    id: 'module3',
    title: 'Food Contamination',
    description: 'Understanding types of contamination and how to prevent them in food preparation.',
    duration: '18 minutes',
    topics: ['Biological Hazards', 'Chemical Hazards', 'Physical Hazards', 'Cross-Contamination'],
    level: 'intermediate'
  },
  {
    id: 'module4',
    title: 'Temperature Control',
    description: 'Critical temperature control points and safe food storage practices.',
    duration: '20 minutes',
    topics: ['Danger Zone', 'Cold Storage', 'Hot Holding', 'Temperature Monitoring'],
    level: 'intermediate'
  },
  {
    id: 'module5',
    title: 'Cleaning & Sanitization',
    description: 'Proper cleaning and sanitization procedures for food service environments.',
    duration: '16 minutes',
    topics: ['Cleaning vs Sanitizing', 'Chemical Sanitizers', 'Cleaning Schedules', 'Equipment Maintenance'],
    level: 'intermediate'
  },
  {
    id: 'module6',
    title: 'Record Keeping & Documentation',
    description: 'Maintaining proper HACCP records and documentation for compliance.',
    duration: '14 minutes',
    topics: ['HACCP Records', 'Temperature Logs', 'Corrective Actions', 'Verification Procedures'],
    level: 'advanced'
  }
];

export function TrainingDashboard({ 
  user, 
  courseProgress, 
  onStartModule, 
  onCompleteModule, 
  onNavigate,
  onGenerateCertificate
}: TrainingDashboardProps) {
  const [selectedModule, setSelectedModule] = useState<string | null>(null);
  const [isSimulatingModule, setIsSimulatingModule] = useState(false);

  const getModuleProgress = (moduleId: string) => {
    return courseProgress.find(p => p.moduleId === moduleId);
  };

  const getModuleStatus = (moduleId: string, index: number) => {
    const progress = getModuleProgress(moduleId);
    if (progress?.completed) return 'completed';
    
    // Check if previous modules are completed (for sequential learning)
    if (index === 0) return 'available'; // First module is always available
    
    const previousModule = HACCP_MODULES[index - 1];
    const previousProgress = getModuleProgress(previousModule.id);
    
    if (previousProgress?.completed) return 'available';
    return 'locked';
  };

  const getModuleScore = (moduleId: string) => {
    const progress = getModuleProgress(moduleId);
    if (!progress?.quizScores.length) return null;
    
    const average = progress.quizScores.reduce((a, b) => a + b, 0) / progress.quizScores.length;
    return Math.round(average);
  };

  const completedModules = courseProgress.filter(p => p.completed).length;
  const overallProgress = (completedModules / HACCP_MODULES.length) * 100;
  const canGetCertificate = completedModules === HACCP_MODULES.length;
  const totalStudyTime = completedModules * 15; // Average 15 minutes per module

  const handleStartModule = (moduleId: string) => {
    setSelectedModule(moduleId);
    onStartModule(moduleId);
  };

  const simulateModuleCompletion = async (moduleId: string) => {
    setIsSimulatingModule(true);
    
    // Simulate module completion with a random score between 75-95
    const score = Math.floor(Math.random() * 21) + 75;
    
    // Simulate learning time
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    onCompleteModule(moduleId, score);
    setIsSimulatingModule(false);
    setSelectedModule(null);
    
    // Show success message (in a real app this might be a toast notification)
    console.log(`Module completed with score: ${score}%`);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header with back button */}
        <div className="mb-8">
          <Button 
            variant="ghost" 
            onClick={() => onNavigate('main-dashboard')}
            className="p-0 h-auto font-normal text-muted-foreground hover:text-foreground mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="mb-2">My HACCP+ Training</h1>
              <p className="text-muted-foreground">
                Continue your HACCP Level 1 certification journey
              </p>
            </div>
            <div className="flex items-center space-x-6">
              <div className="text-right">
                <div className="text-3xl font-bold text-green-600">{completedModules}/{HACCP_MODULES.length}</div>
                <div className="text-sm text-muted-foreground">modules complete</div>
              </div>
              <ProgressCircle 
                progress={overallProgress}
                size={90}
                showPercentage={true}
                color="#059669"
              />
            </div>
          </div>
        </div>

        {/* Progress Overview */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Overall Progress</CardTitle>
              <Book className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{Math.round(overallProgress)}%</div>
              <Progress value={overallProgress} className="mt-2" />
              <p className="text-xs text-muted-foreground mt-2">
                {completedModules} of {HACCP_MODULES.length} completed
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Study Time</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalStudyTime} min</div>
              <p className="text-xs text-muted-foreground">
                Time invested in learning
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Average Score</CardTitle>
              <Star className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {completedModules > 0 ? (
                  Math.round(
                    courseProgress
                      .filter(p => p.completed && p.quizScores.length > 0)
                      .reduce((acc, p) => acc + (p.quizScores.reduce((a, b) => a + b, 0) / p.quizScores.length), 0) /
                    courseProgress.filter(p => p.completed && p.quizScores.length > 0).length
                  ) + '%'
                ) : '--'}
              </div>
              <p className="text-xs text-muted-foreground">
                Quiz performance
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Certification</CardTitle>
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
                <Trophy className="h-6 w-6 text-green-600" />
                <CardTitle className="text-green-800">Congratulations!</CardTitle>
              </div>
              <CardDescription className="text-green-700">
                You've completed all modules and are ready to claim your HACCP Level 1 Certificate.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex space-x-3">
                <Button 
                  className="bg-green-600 hover:bg-green-700"
                  onClick={onGenerateCertificate}
                >
                  <Award className="w-4 h-4 mr-2" />
                  Generate & Download Certificate
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => onNavigate('certificates')}
                  className="border-green-600 text-green-600 hover:bg-green-50"
                >
                  <Trophy className="w-4 h-4 mr-2" />
                  View My Qualifications
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Course Modules */}
        <div className="space-y-6">
          <h2 className="text-2xl font-bold mb-6">HACCP Level 1 Modules</h2>
          
          <div className="grid gap-6">
            {HACCP_MODULES.map((module, index) => {
              const status = getModuleStatus(module.id, index);
              const score = getModuleScore(module.id);
              const moduleProgress = getModuleProgress(module.id);
              
              return (
                <Card 
                  key={module.id} 
                  className={`transition-all duration-300 ${
                    status === 'completed' ? 'border-green-200 bg-green-50/30' : 
                    status === 'available' ? 'border-blue-200 bg-blue-50/30 hover:shadow-md' :
                    'opacity-60'
                  }`}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                            status === 'completed' ? 'bg-green-600 text-white' : 
                            status === 'available' ? 'bg-blue-600 text-white' :
                            'bg-muted text-muted-foreground'
                          }`}>
                            {status === 'completed' ? (
                              <CheckCircle className="w-5 h-5" />
                            ) : status === 'locked' ? (
                              <Lock className="w-5 h-5" />
                            ) : (
                              <span className="font-bold">{index + 1}</span>
                            )}
                          </div>
                          <div>
                            <CardTitle className="text-lg">{module.title}</CardTitle>
                            <CardDescription className="flex items-center space-x-3 mt-1">
                              <span>{module.description}</span>
                            </CardDescription>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col items-end space-y-2">
                        <Badge 
                          variant={
                            status === 'completed' ? 'default' : 
                            status === 'available' ? 'secondary' : 
                            'outline'
                          }
                          className={
                            status === 'completed' ? 'bg-green-600' : 
                            status === 'available' ? 'bg-blue-600' : 
                            ''
                          }
                        >
                          {status === 'completed' ? 'Completed' : 
                           status === 'available' ? 'Available' : 
                           'Locked'}
                        </Badge>
                        {score && (
                          <Badge variant="outline" className="text-green-600 border-green-600">
                            Score: {score}%
                          </Badge>
                        )}
                        <Badge variant="outline" className={`text-xs capitalize ${
                          module.level === 'beginner' ? 'text-green-600 border-green-600' :
                          module.level === 'intermediate' ? 'text-yellow-600 border-yellow-600' :
                          'text-red-600 border-red-600'
                        }`}>
                          {module.level}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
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
                        {moduleProgress?.completedAt && (
                          <span className="text-xs">
                            Completed {moduleProgress.completedAt.toLocaleDateString()}
                          </span>
                        )}
                      </div>
                      
                      <div className="flex flex-wrap gap-2">
                        {module.topics.map((topic, topicIndex) => (
                          <Badge key={topicIndex} variant="outline" className="text-xs">
                            {topic}
                          </Badge>
                        ))}
                      </div>
                      
                      <div className="flex space-x-3">
                        {status === 'available' || status === 'completed' ? (
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button 
                                onClick={() => handleStartModule(module.id)}
                                className={status === 'completed' ? 'bg-green-600 hover:bg-green-700' : ''}
                                variant={status === 'completed' ? 'default' : 'outline'}
                              >
                                <PlayCircle className="w-4 h-4 mr-2" />
                                {status === 'completed' ? 'Review Module' : 'Start Module'}
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>{module.title}</DialogTitle>
                                <DialogDescription>
                                  {module.description}
                                </DialogDescription>
                              </DialogHeader>
                              <div className="py-4">
                                <p className="text-sm text-muted-foreground mb-4">
                                  This is a demo - in the full application, this would launch the interactive video player with quizzes.
                                </p>
                                <div className="space-y-2">
                                  <h4 className="font-medium">Topics covered:</h4>
                                  <ul className="list-disc list-inside space-y-1 text-sm">
                                    {module.topics.map((topic, i) => (
                                      <li key={i}>{topic}</li>
                                    ))}
                                  </ul>
                                </div>
                              </div>
                              <div className="flex justify-end space-x-2">
                                {status === 'available' && (
                                  <Button 
                                    onClick={() => simulateModuleCompletion(module.id)}
                                    disabled={isSimulatingModule}
                                    className="bg-green-600 hover:bg-green-700"
                                  >
                                    {isSimulatingModule ? 'Completing...' : 'Complete Module (Demo)'}
                                  </Button>
                                )}
                              </div>
                            </DialogContent>
                          </Dialog>
                        ) : (
                          <Button disabled variant="outline">
                            <Lock className="w-4 h-4 mr-2" />
                            Complete Previous Modules
                          </Button>
                        )}
                      </div>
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