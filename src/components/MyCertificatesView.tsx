import React from 'react';
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { 
  Award, 
  Download, 
  Share, 
  Calendar, 
  Target, 
  CheckCircle, 
  Users, 
  ArrowLeft,
  Trophy,
  Star,
  BookOpen,
  AlertCircle
} from "lucide-react";
import { User, CourseProgress, Certificate } from '../types';
import { ProgressCircle } from './ProgressCircle';
import { getCertificateDisplayName } from '../utils/certificateGenerator';

interface MyCertificatesViewProps {
  user: User;
  certificates: Certificate[];
  courseProgress: CourseProgress[];
  onDownloadCertificate: (certificate: Certificate) => void;
  onGenerateCertificate: () => void;
  onNavigate: (view: string) => void;
}

export function MyCertificatesView({ 
  user, 
  certificates, 
  courseProgress, 
  onDownloadCertificate, 
  onGenerateCertificate, 
  onNavigate 
}: MyCertificatesViewProps) {
  
  const TOTAL_MODULES = 6;
  const completedModules = courseProgress.filter(p => p.completed).length;
  const overallProgress = (completedModules / TOTAL_MODULES) * 100;
  const canGetCertificate = completedModules === TOTAL_MODULES;

  // Calculate average score across all completed modules
  const allScores = courseProgress
    .filter(p => p.completed && p.quizScores.length > 0)
    .flatMap(p => p.quizScores);
  const overallAverageScore = allScores.length > 0 
    ? Math.round(allScores.reduce((a, b) => a + b, 0) / allScores.length)
    : 0;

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
              <h1 className="mb-2">My Qualifications</h1>
              <p className="text-muted-foreground">
                View and manage your HACCP+ certifications and training progress
              </p>
            </div>
            <div className="flex items-center space-x-6">
              <div className="text-right">
                <div className="text-2xl font-bold text-green-600">{certificates.length}</div>
                <div className="text-sm text-muted-foreground">certificates earned</div>
              </div>
              <ProgressCircle 
                progress={overallProgress}
                size={80}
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
              <CardTitle className="text-sm font-medium">Training Progress</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{Math.round(overallProgress)}%</div>
              <p className="text-xs text-muted-foreground">
                {completedModules}/{TOTAL_MODULES} modules complete
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Certificates Earned</CardTitle>
              <Award className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{certificates.length}</div>
              <p className="text-xs text-muted-foreground">
                HACCP+ certifications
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
                {overallAverageScore > 0 ? `${overallAverageScore}%` : '--'}
              </div>
              <p className="text-xs text-muted-foreground">
                Overall performance
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Transferable</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                {certificates.filter(cert => cert.isTransferable).length}
              </div>
              <p className="text-xs text-muted-foreground">
                Portable between employers
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Certificate Ready Alert */}
        {canGetCertificate && certificates.length === 0 && (
          <Card className="mb-8 border-green-200 bg-green-50/50">
            <CardHeader>
              <div className="flex items-center space-x-2">
                <Trophy className="h-6 w-6 text-green-600" />
                <CardTitle className="text-green-800">Certificate Ready!</CardTitle>
              </div>
              <CardDescription className="text-green-700">
                Congratulations! You've completed all training modules and are eligible for your HACCP Level 1 Certificate.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-3">
                <Button 
                  className="bg-green-600 hover:bg-green-700"
                  onClick={onGenerateCertificate}
                >
                  <Award className="w-4 h-4 mr-2" />
                  Generate & Download Certificate
                </Button>
                <Badge className="bg-green-600">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  All Modules Complete
                </Badge>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Training Not Complete Alert */}
        {!canGetCertificate && (
          <Card className="mb-8 border-blue-200 bg-blue-50/50">
            <CardHeader>
              <div className="flex items-center space-x-2">
                <AlertCircle className="h-6 w-6 text-blue-600" />
                <CardTitle className="text-blue-800">Continue Your Training</CardTitle>
              </div>
              <CardDescription className="text-blue-700">
                Complete {TOTAL_MODULES - completedModules} more modules to earn your HACCP Level 1 Certificate.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-3">
                <Button 
                  variant="outline"
                  onClick={() => onNavigate('training-dashboard')}
                  className="border-blue-600 text-blue-600 hover:bg-blue-50"
                >
                  <BookOpen className="w-4 h-4 mr-2" />
                  Continue Training
                </Button>
                <Badge variant="outline" className="border-blue-600 text-blue-600">
                  {completedModules}/{TOTAL_MODULES} Modules Complete
                </Badge>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Earned Certificates */}
        {certificates.length > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Earned Certificates</CardTitle>
                  <CardDescription>
                    Your completed HACCP+ certifications
                  </CardDescription>
                </div>
                <Button variant="outline">
                  <Share className="w-4 h-4 mr-2" />
                  Share Certificates
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6">
                {certificates
                  .sort((a, b) => new Date(b.issuedAt).getTime() - new Date(a.issuedAt).getTime())
                  .map((certificate) => (
                    <Card key={certificate.id} className="border-l-4 border-l-green-500">
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                              <Award className="w-6 h-6 text-green-600" />
                            </div>
                            <div>
                              <CardTitle className="text-lg">
                                {getCertificateDisplayName(certificate)}
                              </CardTitle>
                              <CardDescription>
                                Certificate #{certificate.certificateNumber}
                              </CardDescription>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => onDownloadCertificate(certificate)}
                            >
                              <Download className="w-4 h-4 mr-2" />
                              Download PDF
                            </Button>
                            {certificate.isTransferable && (
                              <Badge variant="secondary">
                                Transferable
                              </Badge>
                            )}
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="grid md:grid-cols-3 gap-4 text-sm">
                          <div className="flex items-center space-x-2">
                            <Calendar className="w-4 h-4 text-muted-foreground" />
                            <div>
                              <p className="font-medium">Issued</p>
                              <p className="text-muted-foreground">
                                {new Date(certificate.issuedAt).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Target className="w-4 h-4 text-muted-foreground" />
                            <div>
                              <p className="font-medium">Average Score</p>
                              <p className="text-muted-foreground">
                                {certificate.averageScore}%
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <CheckCircle className="w-4 h-4 text-muted-foreground" />
                            <div>
                              <p className="font-medium">Modules</p>
                              <p className="text-muted-foreground">
                                {certificate.modules.length} completed
                              </p>
                            </div>
                          </div>
                        </div>
                        
                        {certificate.expiresAt && (
                          <div className="mt-4 pt-4 border-t">
                            <div className="flex items-center space-x-2 text-sm">
                              <Calendar className="w-4 h-4 text-yellow-600" />
                              <span className="text-yellow-600">
                                Expires: {new Date(certificate.expiresAt).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Training Progress Details */}
        <Card>
          <CardHeader>
            <CardTitle>Training Progress Details</CardTitle>
            <CardDescription>
              Your progress through the HACCP Level 1 certification program
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <span className="font-medium">Overall Progress</span>
                <span className="text-lg font-bold text-green-600">{Math.round(overallProgress)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className="bg-green-600 h-3 rounded-full transition-all duration-300"
                  style={{ width: `${overallProgress}%` }}
                ></div>
              </div>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium mb-3 text-green-600">Completed Modules ({completedModules})</h4>
                  <div className="space-y-2">
                    {courseProgress
                      .filter(p => p.completed)
                      .map((progress, index) => {
                        const avgScore = progress.quizScores.length > 0 
                          ? Math.round(progress.quizScores.reduce((a, b) => a + b, 0) / progress.quizScores.length)
                          : 0;
                        return (
                          <div key={progress.moduleId} className="flex items-center justify-between p-2 bg-green-50 rounded">
                            <div className="flex items-center space-x-2">
                              <CheckCircle className="w-4 h-4 text-green-600" />
                              <span className="font-medium">Module {progress.moduleId.replace('module', '')}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Badge variant="outline" className="text-green-600 border-green-600">
                                {avgScore}%
                              </Badge>
                              {progress.completedAt && (
                                <span className="text-xs text-muted-foreground">
                                  {new Date(progress.completedAt).toLocaleDateString()}
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium mb-3 text-muted-foreground">Remaining Modules ({TOTAL_MODULES - completedModules})</h4>
                  <div className="space-y-2">
                    {Array.from({ length: TOTAL_MODULES - completedModules }, (_, i) => (
                      <div key={i} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                        <div className="flex items-center space-x-2">
                          <div className="w-4 h-4 border-2 border-gray-300 rounded-full" />
                          <span className="text-muted-foreground">
                            Module {completedModules + i + 1}
                          </span>
                        </div>
                        <Badge variant="outline">
                          Not Started
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              
              {!canGetCertificate && (
                <div className="pt-4 border-t">
                  <Button 
                    onClick={() => onNavigate('training-dashboard')}
                    className="w-full bg-green-600 hover:bg-green-700"
                  >
                    <BookOpen className="w-4 h-4 mr-2" />
                    Continue Training to Earn Certificate
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}