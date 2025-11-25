import React from 'react';
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Award, Download, Share, Calendar, Target, CheckCircle, Users } from "lucide-react";
import { User, CourseProgress, Certificate } from '../types';

interface MyCertificatesProps {
  user: User;
  onNavigate: (view: string) => void;
}

export function MyCertificates({ user, onNavigate }: MyCertificatesProps) {
  // Demo data
  const courseProgress: CourseProgress[] = [
    { moduleId: 'module1', completed: true, quizScores: [85, 92], completedAt: new Date() },
    { moduleId: 'module2', completed: true, quizScores: [88, 95], completedAt: new Date() },
    { moduleId: 'module3', completed: false, quizScores: [] }
  ];

  const certificates: any[] = [
    {
      id: 'cert-1',
      certificateNumber: 'HACCP-2025-001',
      level: 'level1',
      issuedAt: new Date(),
      averageScore: 89,
      modules: ['module1', 'module2'],
      isTransferable: true
    }
  ];

  const onNavigateToTransfer = () => {
    console.log('Navigate to certificate transfer');
  };
  const TOTAL_MODULES = 6;
  const completedModules = courseProgress.filter(p => p.completed).length;
  const overallProgress = (completedModules / TOTAL_MODULES) * 100;
  const canGetCertificate = completedModules === TOTAL_MODULES;

  const downloadCertificate = (certificate: Certificate) => {
    // In a real app, this would generate and download a PDF certificate
    const certificateData = {
      certificate,
      user,
      downloadedAt: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(certificateData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `HACCP-Certificate-${certificate.certificateNumber}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const formatCertificateLevel = (level: string) => {
    return level.replace('level', 'Level ').toUpperCase();
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="mb-2">My Qualifications</h1>
          <p className="text-muted-foreground">
            View and manage your HACCP+ certifications and training progress
          </p>
        </div>

        {/* Progress Overview */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Training Progress</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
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
                <Award className="h-6 w-6 text-green-600" />
                <CardTitle className="text-green-800">Certificate Ready!</CardTitle>
              </div>
              <CardDescription className="text-green-700">
                You've completed all training modules. Your HACCP Level 1 Certificate has been generated automatically.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-3">
                <Button className="bg-green-600 hover:bg-green-700">
                  <Award className="w-4 h-4 mr-2" />
                  View Certificate
                </Button>
                <Badge className="bg-green-600">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Auto-Generated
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
                {onNavigateToTransfer && (
                  <Button variant="outline" onClick={onNavigateToTransfer}>
                    <Share className="w-4 h-4 mr-2" />
                    Transfer Certificates
                  </Button>
                )}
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
                                HACCP+ {formatCertificateLevel(certificate.level)} Certification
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
                              onClick={() => downloadCertificate(certificate)}
                            >
                              <Download className="w-4 h-4 mr-2" />
                              Download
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
            <CardTitle>Training Progress</CardTitle>
            <CardDescription>
              Your progress through the HACCP Level 1 certification program
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between text-sm">
                <span>Overall Progress</span>
                <span className="font-medium">{Math.round(overallProgress)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-green-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${overallProgress}%` }}
                ></div>
              </div>
              <div className="grid md:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="font-medium mb-2">Completed Modules ({completedModules})</p>
                  <div className="space-y-1">
                    {courseProgress
                      .filter(p => p.completed)
                      .map((progress, index) => (
                        <div key={progress.moduleId} className="flex items-center space-x-2">
                          <CheckCircle className="w-3 h-3 text-green-600" />
                          <span>Module {progress.moduleId.replace('module', '')}</span>
                          <span className="text-muted-foreground">
                            ({Math.round(progress.quizScores.reduce((a, b) => a + b, 0) / progress.quizScores.length)}%)
                          </span>
                        </div>
                      ))}
                  </div>
                </div>
                <div>
                  <p className="font-medium mb-2">Remaining Modules ({TOTAL_MODULES - completedModules})</p>
                  <div className="space-y-1">
                    {Array.from({ length: TOTAL_MODULES - completedModules }, (_, i) => (
                      <div key={i} className="flex items-center space-x-2">
                        <div className="w-3 h-3 border border-gray-300 rounded-full" />
                        <span className="text-muted-foreground">
                          Module {completedModules + i + 1}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}