import React from 'react';
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { CheckCircle, Shield, TrendingUp, Users, Smartphone, ClipboardCheck, BarChart3, Clock, Award, Target } from "lucide-react";
import { ImageWithFallback } from './figma/ImageWithFallback';
import mygieneLogoGreen from 'figma:asset/4ba7ae42286d806cfbb608507977e3d4c55a569c.png';
import { View } from '../types';

interface LandingPageProps {
  onNavigate: (view: View) => void;
}

export function LandingPage({ onNavigate }: LandingPageProps) {
  return (
    <>
      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center max-w-4xl">
          <Badge className="mb-4 bg-green-100 text-green-800 hover:bg-green-100">
            Industry-First HACCP+ Platform
          </Badge>
          <h1 className="mb-6 text-4xl md:text-6xl font-bold tracking-tight">
            Smart HACCP Certification & 
            <span className="text-green-600"> Food Safety Solutions</span>
          </h1>
          <p className="mb-8 text-xl text-muted-foreground max-w-2xl mx-auto">
            Empower your food business with accessible, cutting-edge HACCP certification, ongoing training, 
            and data-driven insights to ensure food safety excellence and regulatory compliance.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              className="bg-green-600 hover:bg-green-700 px-8"
              onClick={() => onNavigate('login')}
            >
              Start Free Trial
            </Button>
            <Button variant="outline" size="lg" className="px-8">
              Book a Demo
            </Button>
          </div>
          <div className="mt-12">
            <ImageWithFallback 
              src="https://images.unsplash.com/photo-1708915965975-2a950db0e215?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmb29kJTIwc2FmZXR5JTIwa2l0Y2hlbiUyMHJlc3RhdXJhbnQlMjBoeWdpZW5lfGVufDF8fHx8MTc1NjExNzM2N3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
              alt="Food safety in professional kitchen"
              className="w-full max-w-4xl mx-auto rounded-lg shadow-2xl"
            />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 bg-muted/30">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="mb-4 text-3xl md:text-4xl font-bold">
              Revolutionary HACCP+ Platform Features
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              The first SAAS platform combining ongoing certification, real-time monitoring, 
              and data-driven insights for complete food safety management.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="border-l-4 border-l-green-500">
              <CardHeader>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                  <Award className="w-6 h-6 text-green-600" />
                </div>
                <CardTitle>Tiered HACCP Certification</CardTitle>
                <CardDescription>
                  Three levels of certification tailored to different roles - from entry-level staff to management.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-l-4 border-l-blue-500">
              <CardHeader>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                  <ClipboardCheck className="w-6 h-6 text-blue-600" />
                </div>
                <CardTitle>Real-Time Monitoring</CardTitle>
                <CardDescription>
                  Track food safety checks, temperature logs, and compliance records in real-time across all locations.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-l-4 border-l-purple-500">
              <CardHeader>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                  <BarChart3 className="w-6 h-6 text-purple-600" />
                </div>
                <CardTitle>Data-Driven Insights</CardTitle>
                <CardDescription>
                  Leverage machine learning to identify patterns, reduce costs, and improve food safety performance.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-l-4 border-l-orange-500">
              <CardHeader>
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
                  <Smartphone className="w-6 h-6 text-orange-600" />
                </div>
                <CardTitle>Mobile App Integration</CardTitle>
                <CardDescription>
                  Employees can train, take tests, and log safety checks directly from their mobile devices.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-l-4 border-l-red-500">
              <CardHeader>
                <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mb-4">
                  <Clock className="w-6 h-6 text-red-600" />
                </div>
                <CardTitle>Ongoing Training</CardTitle>
                <CardDescription>
                  Continuous learning and skill development throughout employees' career journey in food safety.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-l-4 border-l-teal-500">
              <CardHeader>
                <div className="w-12 h-12 bg-teal-100 rounded-lg flex items-center justify-center mb-4">
                  <Shield className="w-6 h-6 text-teal-600" />
                </div>
                <CardTitle>Compliance Assurance</CardTitle>
                <CardDescription>
                  Stay up-to-date with Irish and EU regulations with automatically updated content and tracking.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="mb-6 text-3xl md:text-4xl font-bold">
                Transform Your Food Safety Management
              </h2>
              <p className="mb-8 text-lg text-muted-foreground">
                Unlike traditional one-time training videos, HACCP+ provides ongoing certification, 
                real-time data collection, and actionable insights to reduce costs and improve compliance.
              </p>
              
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <CheckCircle className="w-6 h-6 text-green-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold">Reduce Training Costs</h4>
                    <p className="text-muted-foreground">Eliminate repetitive training sessions with our scalable digital platform</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <CheckCircle className="w-6 h-6 text-green-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold">Ensure Compliance</h4>
                    <p className="text-muted-foreground">Stay audit-ready with automated record keeping and compliance tracking</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <CheckCircle className="w-6 h-6 text-green-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold">Improve Food Safety</h4>
                    <p className="text-muted-foreground">Data-driven insights help identify risks and optimize food safety practices</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <CheckCircle className="w-6 h-6 text-green-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold">HACCP Passport System</h4>
                    <p className="text-muted-foreground">Employees can transfer certifications between employers seamlessly</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div>
              <ImageWithFallback 
                src="https://images.unsplash.com/photo-1748609160056-7b95f30041f0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxidXNpbmVzcyUyMGRhc2hib2FyZCUyMGFuYWx5dGljcyUyMGRhdGF8ZW58MXx8fHwxNzU2MTE3MzcwfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                alt="Business analytics dashboard"
                className="w-full rounded-lg shadow-xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 px-4 bg-muted/30">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="mb-4 text-3xl md:text-4xl font-bold">
              Flexible Pricing for Every Business
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Choose the certification level that matches your team's roles and responsibilities. 
              All plans include access to the HACCP+ platform.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <Card className="relative">
              <CardHeader>
                <CardTitle>Level 1 Certification</CardTitle>
                <CardDescription>Perfect for entry-level food handlers</CardDescription>
                <div className="mt-4">
                  <span className="text-3xl font-bold">€25-35</span>
                  <span className="text-muted-foreground">/user/month</span>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span>Basic food safety training</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span>Mobile app access</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span>Digital record keeping</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span>Compliance tracking</span>
                  </li>
                </ul>
                <Button 
                  className="w-full mt-6" 
                  variant="outline"
                  onClick={() => onNavigate('login')}
                >
                  Get Started
                </Button>
              </CardContent>
            </Card>

            <Card className="relative border-green-200 shadow-lg">
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                <Badge className="bg-green-600 text-white">Most Popular</Badge>
              </div>
              <CardHeader>
                <CardTitle>Level 2 Certification</CardTitle>
                <CardDescription>Ideal for supervisors and team leads</CardDescription>
                <div className="mt-4">
                  <span className="text-3xl font-bold">€40-50</span>
                  <span className="text-muted-foreground">/user/month</span>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span>Advanced food safety training</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span>Team management features</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span>Performance analytics</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span>All Level 1 features</span>
                  </li>
                </ul>
                <Button 
                  className="w-full mt-6 bg-green-600 hover:bg-green-700"
                  onClick={() => onNavigate('login')}
                >
                  Get Started
                </Button>
              </CardContent>
            </Card>

            <Card className="relative">
              <CardHeader>
                <CardTitle>Level 3 Certification</CardTitle>
                <CardDescription>Comprehensive management training</CardDescription>
                <div className="mt-4">
                  <span className="text-3xl font-bold">€100-150</span>
                  <span className="text-muted-foreground">/user/month</span>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span>Executive-level HACCP training</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span>Business intelligence dashboard</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span>Custom reporting</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span>All lower level features</span>
                  </li>
                </ul>
                <Button 
                  className="w-full mt-6" 
                  variant="outline"
                  onClick={() => onNavigate('login')}
                >
                  Get Started
                </Button>
              </CardContent>
            </Card>
          </div>

          <div className="text-center mt-12">
            <p className="text-muted-foreground mb-4">
              Special discounts available for annual subscriptions and bulk licenses
            </p>
            <Button variant="outline" size="lg">
              Contact Sales for Enterprise Pricing
            </Button>
          </div>
        </div>
      </section>

      {/* Target Markets */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="mb-4 text-3xl md:text-4xl font-bold">
              Trusted by Food Businesses Across Ireland
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              From restaurants to manufacturers, HACCP+ serves all sectors of the €9.3 billion Irish food industry.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-green-600" />
              </div>
              <h4 className="font-semibold mb-2">Restaurants & Catering</h4>
              <p className="text-sm text-muted-foreground">From local cafes to large chain operations</p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Target className="w-8 h-8 text-blue-600" />
              </div>
              <h4 className="font-semibold mb-2">Food Manufacturers</h4>
              <p className="text-sm text-muted-foreground">Large-scale producers and artisanal businesses</p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="w-8 h-8 text-purple-600" />
              </div>
              <h4 className="font-semibold mb-2">Retail & Hospitality</h4>
              <p className="text-sm text-muted-foreground">Supermarkets, hotels, and tourism operators</p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-orange-600" />
              </div>
              <h4 className="font-semibold mb-2">Healthcare & Institutions</h4>
              <p className="text-sm text-muted-foreground">Hospitals, schools, and public sector facilities</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-green-600 text-white">
        <div className="container mx-auto text-center">
          <h2 className="mb-6 text-3xl md:text-4xl font-bold">
            Ready to Revolutionize Your Food Safety?
          </h2>
          <p className="mb-8 text-xl opacity-90 max-w-2xl mx-auto">
            Join the growing number of Irish food businesses using HACCP+ to ensure compliance, 
            reduce costs, and improve food safety standards.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              variant="secondary" 
              className="px-8"
              onClick={() => onNavigate('login')}
            >
              Start 30-Day Free Trial
            </Button>
            <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-green-600 px-8">
              Schedule Demo
            </Button>
          </div>
          <div className="mt-8">
            <ImageWithFallback 
              src="https://images.unsplash.com/photo-1720213620000-83166fc0af2b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmb29kJTIwc2VydmljZSUyMHJlc3RhdXJhbnQlMjB3b3JrZXJzJTIwdHJhaW5pbmd8ZW58MXx8fHwxNzU2MTE3Mzc0fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
              alt="Food service workers in training"
              className="w-full max-w-3xl mx-auto rounded-lg opacity-90"
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-background border-t py-12 px-4">
        <div className="container mx-auto">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="col-span-2">
              <img src={mygieneLogoGreen} alt="Mygiene.ie" className="h-8 mb-4" />
              <p className="text-muted-foreground mb-4 max-w-md">
                Empowering food businesses with accessible, cutting-edge HACCP certification and 
                innovative digital solutions for food safety excellence.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li><a href="#" className="hover:text-foreground transition-colors">Features</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Pricing</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">API</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Integrations</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li><a href="#" className="hover:text-foreground transition-colors">About</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Contact</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Privacy</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Terms</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t mt-8 pt-8 text-center text-muted-foreground">
            <p>&copy; 2025 Mygiene.ie. All rights reserved. HACCP+ is a trademark of Mygiene.ie</p>
          </div>
        </div>
      </footer>
    </>
  );
}