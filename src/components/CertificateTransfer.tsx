import React, { useState } from 'react';
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { ArrowLeft, Award, Send, Users, Building2, Mail, CheckCircle, Clock, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "./ui/alert";
import { User, Certificate, CertificateTransfer, CompanyOutreach } from '../types';

interface CertificateTransferProps {
  user: User;
  certificates: Certificate[];
  certificateTransfers: CertificateTransfer[];
  onInitiateTransfer: (transfer: Omit<CertificateTransfer, 'id' | 'fromUserId' | 'initiatedAt' | 'status' | 'transferToken' | 'expiresAt'>) => void;
  onContactCompany: (companyName: string, contactEmail: string, transferId: string) => void;
  onBack: () => void;
}

export function CertificateTransfer({
  user,
  certificates,
  certificateTransfers,
  onInitiateTransfer,
  onContactCompany,
  onBack
}: CertificateTransferProps) {
  const [transferForm, setTransferForm] = useState({
    toEmail: '',
    toCompany: '',
    certificateIds: [] as string[],
    message: ''
  });

  const [companyOutreachForm, setCompanyOutreachForm] = useState({
    companyName: '',
    contactEmail: '',
    contactName: '',
    notes: ''
  });

  // Get user's certificates
  const userCertificates = certificates.filter(cert => cert.userId === user.id && cert.isTransferable);
  
  // Get user's transfer history
  const userTransfers = certificateTransfers.filter(transfer => transfer.fromUserId === user.id);

  // Get pending transfers
  const pendingTransfers = userTransfers.filter(transfer => transfer.status === 'pending');

  const handleTransferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!transferForm.toEmail || !transferForm.toCompany || transferForm.certificateIds.length === 0) return;

    onInitiateTransfer({
      fromBusinessId: user.businessId,
      toEmail: transferForm.toEmail,
      toCompany: transferForm.toCompany,
      certificateIds: transferForm.certificateIds,
      outreachAttempts: []
    });

    // Reset form
    setTransferForm({
      toEmail: '',
      toCompany: '',
      certificateIds: [],
      message: ''
    });
  };

  const handleCertificateToggle = (certificateId: string, checked: boolean) => {
    const updatedIds = checked 
      ? [...transferForm.certificateIds, certificateId]
      : transferForm.certificateIds.filter(id => id !== certificateId);
    
    setTransferForm({ ...transferForm, certificateIds: updatedIds });
  };

  const handleCompanyOutreach = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyOutreachForm.companyName || !companyOutreachForm.contactEmail) return;

    onContactCompany(companyOutreachForm.companyName, companyOutreachForm.contactEmail, '');

    // Reset form
    setCompanyOutreachForm({
      companyName: '',
      contactEmail: '',
      contactName: '',
      notes: ''
    });
  };

  const getCertificateLevel = (certificateId: string) => {
    const certificate = certificates.find(cert => cert.id === certificateId);
    return certificate?.level || 'unknown';
  };

  const formatCertificateLevel = (level: string) => {
    return level.replace('level', 'Level ').toUpperCase();
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-6">
          <Button 
            variant="ghost" 
            onClick={onBack}
            className="p-0 h-auto font-normal text-muted-foreground hover:text-foreground mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Certificates
          </Button>
          <h1 className="mb-2">Certificate Transfer</h1>
          <p className="text-muted-foreground">
            Transfer your HACCP certifications to a new employer
          </p>
        </div>

        {/* Info Alert */}
        <Alert className="mb-6 border-blue-200 bg-blue-50">
          <Award className="h-4 w-4 text-blue-600" />
          <AlertDescription className="text-blue-800">
            Your HACCP+ certifications are portable! Transfer them when you change jobs. 
            If your new employer isn't on our platform, we'll reach out to help them get started.
          </AlertDescription>
        </Alert>

        {/* Quick Stats */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">My Certificates</CardTitle>
              <Award className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{userCertificates.length}</div>
              <p className="text-xs text-muted-foreground">
                Available for transfer
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Transfers</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{pendingTransfers.length}</div>
              <p className="text-xs text-muted-foreground">
                Pending completion
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Transfers</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{userTransfers.length}</div>
              <p className="text-xs text-muted-foreground">
                All time
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Transfer Form */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Send className="w-5 h-5" />
                  <span>Transfer Certificates</span>
                </CardTitle>
                <CardDescription>
                  Transfer your certifications to a new employer
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleTransferSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="new-employer">New Employer Name *</Label>
                    <Input
                      id="new-employer"
                      value={transferForm.toCompany}
                      onChange={(e) => setTransferForm({ ...transferForm, toCompany: e.target.value })}
                      placeholder="Company name"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="work-email">Your Work Email at New Company *</Label>
                    <Input
                      id="work-email"
                      type="email"
                      value={transferForm.toEmail}
                      onChange={(e) => setTransferForm({ ...transferForm, toEmail: e.target.value })}
                      placeholder="your.name@newcompany.com"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Select Certificates to Transfer *</Label>
                    <div className="space-y-3 max-h-40 overflow-y-auto border rounded p-3">
                      {userCertificates.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                          No transferable certificates available
                        </p>
                      ) : (
                        userCertificates.map((certificate) => (
                          <label key={certificate.id} className="flex items-center space-x-3 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={transferForm.certificateIds.includes(certificate.id)}
                              onChange={(e) => handleCertificateToggle(certificate.id, e.target.checked)}
                              className="rounded"
                            />
                            <div className="flex-1">
                              <p className="text-sm font-medium">
                                HACCP+ {formatCertificateLevel(certificate.level)} Certification
                              </p>
                              <p className="text-xs text-muted-foreground">
                                Issued: {new Date(certificate.issuedAt).toLocaleDateString()} • 
                                Score: {certificate.averageScore}% • 
                                #{certificate.certificateNumber}
                              </p>
                            </div>
                          </label>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="message">Message (Optional)</Label>
                    <Textarea
                      id="message"
                      value={transferForm.message}
                      onChange={(e) => setTransferForm({ ...transferForm, message: e.target.value })}
                      placeholder="Additional message for your new employer..."
                      rows={3}
                    />
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full bg-green-600 hover:bg-green-700"
                    disabled={!transferForm.toEmail || !transferForm.toCompany || transferForm.certificateIds.length === 0}
                  >
                    <Send className="w-4 h-4 mr-2" />
                    Initiate Transfer
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Company Outreach */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Building2 className="w-5 h-5" />
                  <span>Onboard New Company</span>
                </CardTitle>
                <CardDescription>
                  Help us reach out to companies not yet using HACCP+
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCompanyOutreach} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="company-name">Company Name *</Label>
                    <Input
                      id="company-name"
                      value={companyOutreachForm.companyName}
                      onChange={(e) => setCompanyOutreachForm({ ...companyOutreachForm, companyName: e.target.value })}
                      placeholder="Company name to contact"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="contact-email">Contact Email *</Label>
                    <Input
                      id="contact-email"
                      type="email"
                      value={companyOutreachForm.contactEmail}
                      onChange={(e) => setCompanyOutreachForm({ ...companyOutreachForm, contactEmail: e.target.value })}
                      placeholder="manager@company.com"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="contact-name">Contact Name (Optional)</Label>
                    <Input
                      id="contact-name"
                      value={companyOutreachForm.contactName}
                      onChange={(e) => setCompanyOutreachForm({ ...companyOutreachForm, contactName: e.target.value })}
                      placeholder="Manager's name"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="outreach-notes">Notes (Optional)</Label>
                    <Textarea
                      id="outreach-notes"
                      value={companyOutreachForm.notes}
                      onChange={(e) => setCompanyOutreachForm({ ...companyOutreachForm, notes: e.target.value })}
                      placeholder="Any additional context about the company..."
                      rows={2}
                    />
                  </div>

                  <Button 
                    type="submit" 
                    variant="outline"
                    className="w-full"
                    disabled={!companyOutreachForm.companyName || !companyOutreachForm.contactEmail}
                  >
                    <Mail className="w-4 h-4 mr-2" />
                    Request Company Outreach
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Transfer History */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Transfer History</CardTitle>
                <CardDescription>
                  Track your certificate transfer requests
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {userTransfers.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">
                      No transfer history yet
                    </p>
                  ) : (
                    userTransfers
                      .sort((a, b) => new Date(b.initiatedAt).getTime() - new Date(a.initiatedAt).getTime())
                      .map((transfer) => (
                        <div key={transfer.id} className="border rounded-lg p-4 space-y-3">
                          <div className="flex items-center justify-between">
                            <div>
                              <h4 className="font-medium">{transfer.toCompany}</h4>
                              <p className="text-sm text-muted-foreground">
                                To: {transfer.toEmail}
                              </p>
                            </div>
                            <Badge 
                              variant={
                                transfer.status === 'accepted' ? 'default' : 
                                transfer.status === 'pending' ? 'secondary' : 
                                transfer.status === 'company_contacted' ? 'outline' :
                                'destructive'
                              }
                              className={transfer.status === 'accepted' ? 'bg-green-600' : ''}
                            >
                              {transfer.status === 'company_contacted' ? 'Company Contacted' :
                               transfer.status === 'accepted' ? 'Completed' :
                               transfer.status === 'pending' ? 'Pending' :
                               'Expired'}
                            </Badge>
                          </div>
                          
                          <div className="text-sm">
                            <p className="text-muted-foreground">
                              Initiated: {new Date(transfer.initiatedAt).toLocaleDateString()}
                            </p>
                            <p className="text-muted-foreground">
                              Certificates: {transfer.certificateIds.length} selected
                            </p>
                            {transfer.status === 'pending' && (
                              <p className="text-yellow-600">
                                Expires: {new Date(transfer.expiresAt).toLocaleDateString()}
                              </p>
                            )}
                          </div>

                          {transfer.outreachAttempts && transfer.outreachAttempts.length > 0 && (
                            <div className="pt-2 border-t">
                              <p className="text-sm font-medium mb-2">Company Outreach:</p>
                              {transfer.outreachAttempts.map((attempt, index) => (
                                <div key={index} className="text-xs text-muted-foreground">
                                  • {attempt.outreachType} attempt on {new Date(attempt.attemptedAt).toLocaleDateString()}
                                  {attempt.status === 'responded' && ' - Responded'}
                                  {attempt.status === 'interested' && ' - Interested'}
                                  {attempt.status === 'not_interested' && ' - Not Interested'}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))
                  )}
                </div>
              </CardContent>
            </Card>

            {/* How It Works */}
            <Card className="bg-blue-50/50 border-blue-200">
              <CardHeader>
                <CardTitle className="text-blue-800">How Certificate Transfer Works</CardTitle>
              </CardHeader>
              <CardContent className="text-blue-700">
                <div className="space-y-3 text-sm">
                  <div className="flex items-start space-x-2">
                    <span className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold mt-0.5">1</span>
                    <p>Select certificates and enter your new employer details</p>
                  </div>
                  <div className="flex items-start space-x-2">
                    <span className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold mt-0.5">2</span>
                    <p>We send a secure transfer link to your new work email</p>
                  </div>
                  <div className="flex items-start space-x-2">
                    <span className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold mt-0.5">3</span>
                    <p>If your employer isn't on HACCP+, we'll reach out to onboard them</p>
                  </div>
                  <div className="flex items-start space-x-2">
                    <span className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold mt-0.5">4</span>
                    <p>Once complete, your certifications are active at your new job</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}