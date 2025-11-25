import React from 'react';
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { CheckCircle, Shield, TrendingUp, Users, Award, Target, BarChart3, ClipboardCheck, Truck } from "lucide-react";
import { ImageWithFallback } from './figma/ImageWithFallback';
import { useLanguage } from '../utils/languageContext';
import mygieneLogoGreen from '../assets/4ba7ae42286d806cfbb608507977e3d4c55a569c.png';

interface HomePageProps {
  onNavigateToLogin: () => void;
}

export const HomePage = ({ onNavigateToLogin }: HomePageProps) => {
  const { t } = useLanguage();
  
  const scrollToPricing = () => {
    const pricingSection = document.getElementById('pricing-section');
    if (pricingSection) {
      pricingSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollToFeatures = () => {
    const featuresSection = document.getElementById('features-section');
    if (featuresSection) {
      featuresSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <img src={mygieneLogoGreen} alt="Mygiene.ie" className="h-8" />
          <div className="flex items-center space-x-4">
            <Button variant="ghost" onClick={scrollToFeatures}>Features</Button>
            <Button variant="ghost" onClick={scrollToPricing}>Pricing</Button>
            <Button onClick={onNavigateToLogin} className="bg-green-600 hover:bg-green-700">
              Sign In
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-20 relative overflow-hidden bg-gradient-to-br from-green-50 to-blue-50">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="text-center lg:text-left">
              <div className="mb-6">
                <Badge className="bg-green-100 text-green-800 border-green-200 px-4 py-2 mb-4 inline-flex items-center space-x-2">
                  <Shield className="w-4 h-4" />
                  <span>Industry-Leading HACCP+ Platform</span>
                </Badge>
              </div>
              <h1 className="text-4xl md:text-6xl font-bold mb-6">
                Proprietary HACCP+ Certification<br />
                <span className="text-green-600">Powered by Machine Learning</span>
              </h1>
              <p className="text-xl text-muted-foreground mb-4">
                Ireland's most advanced HACCP compliance system that uses machine learning to radically safeguard your business. 
                Complete digital training, intelligent compliance tracking, and instant certification.
              </p>
              <p className="text-lg text-muted-foreground mb-8">
                Trusted by restaurants, manufacturers, and food service providers across Ireland for industry-leading food safety compliance.
              </p>
              <div className="flex flex-col sm:flex-row justify-center lg:justify-start items-center space-y-4 sm:space-y-0 sm:space-x-4">
                <Button size="lg" onClick={onNavigateToLogin} className="bg-green-600 hover:bg-green-700 px-8 py-3">
                  <Shield className="w-5 h-5 mr-2" />
                  Start HACCP+ Training Now
                </Button>
                <Button variant="outline" size="lg" onClick={scrollToFeatures} className="px-8 py-3">
                  Explore HACCP+ Features
                </Button>
              </div>
              <div className="mt-8 flex justify-center lg:justify-start items-center space-x-8 text-sm text-muted-foreground">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>Instant Certification</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>AI-Powered Compliance</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>Machine Learning Analytics</span>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl">
                <ImageWithFallback 
                  src="https://images.unsplash.com/photo-1708915965975-2a950db0e215?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjBjaGVmJTIwcmVzdGF1cmFudCUyMGtpdGNoZW4lMjBmb29kJTIwc2FmZXR5fGVufDF8fHx8MTc1NjMzMTI4N3ww&ixlib=rb-4.1.0&q=80&w=1080"
                  alt="Professional chef working in modern restaurant kitchen following HACCP+ protocols"
                  className="w-full h-[500px] object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
              </div>
              <div className="absolute -bottom-6 -right-6 bg-white rounded-lg p-4 shadow-lg border border-green-200">
                <div className="flex items-center space-x-2">
                  <Shield className="w-8 h-8 text-green-600" />
                  <div>
                    <p className="font-semibold text-sm">HACCP+ Certified</p>
                    <p className="text-xs text-muted-foreground">AI-Enhanced Safety</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features-section" className="py-20 bg-muted/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge className="bg-blue-100 text-blue-800 border-blue-200 px-4 py-2 mb-4 inline-flex items-center space-x-2">
              <TrendingUp className="w-4 h-4" />
              <span>Proprietary HACCP+ Technology</span>
            </Badge>
            <h2 className="text-3xl font-bold mb-4">Industry-Leading HACCP+ Compliance Platform</h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Our proprietary machine learning algorithms deliver comprehensive training and intelligent compliance tracking 
              that radically safeguards your business beyond traditional HACCP requirements.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="border-green-200 hover:shadow-lg transition-shadow overflow-hidden">
              <div className="relative h-48">
                <ImageWithFallback 
                  src="https://images.unsplash.com/photo-1634464660153-468d44306ac4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkaWdpdGFsJTIwdHJhaW5pbmclMjB0ZWNobm9sb2d5JTIwbGVhcm5pbmd8ZW58MXx8fHwxNzU2MzMxMjkwfDA&ixlib=rb-4.1.0&q=80&w=1080"
                  alt="Digital training technology with interactive learning modules"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                <Badge className="absolute top-4 right-4 bg-green-100 text-green-800">HACCP+</Badge>
              </div>
              <CardHeader>
                <div className="flex items-center space-x-3 mb-2">
                  <Award className="w-8 h-8 text-green-600" />
                  <CardTitle>AI-Powered Interactive Training</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">
                  Proprietary video modules with machine learning-driven pop-up quizzes, instant HACCP+ certification, and intelligent progress tracking that adapts to each learner.
                </p>
                <ul className="text-sm space-y-1 text-muted-foreground">
                  <li>• Machine learning personalization</li>
                  <li>• Instant HACCP+ certification</li>
                  <li>• Adaptive learning algorithms</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="border-blue-200 hover:shadow-lg transition-shadow overflow-hidden">
              <div className="relative h-48">
                <ImageWithFallback 
                  src="https://images.unsplash.com/photo-1695048441307-d081dbd2b5a8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0ZW1wZXJhdHVyZSUyMG1vbml0b3JpbmclMjBmb29kJTIwc2FmZXR5JTIwZXF1aXBtZW50fGVufDF8fHx8MTc1NjMzMTI5NHww&ixlib=rb-4.1.0&q=80&w=1080"
                  alt="Temperature monitoring equipment and food safety devices"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                <Badge className="absolute top-4 right-4 bg-blue-100 text-blue-800">Smart Analytics</Badge>
              </div>
              <CardHeader>
                <div className="flex items-center space-x-3 mb-2">
                  <ClipboardCheck className="w-8 h-8 text-blue-600" />
                  <CardTitle>Intelligent Temperature Monitoring</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">
                  Industry-leading digital temperature logging with machine learning compliance prediction, automated risk assessment, and intelligent manager notifications.
                </p>
                <ul className="text-sm space-y-1 text-muted-foreground">
                  <li>• Predictive compliance analytics</li>
                  <li>• Automated risk detection</li>
                  <li>• Smart notification system</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="border-orange-200 hover:shadow-lg transition-shadow overflow-hidden">
              <div className="relative h-48">
                <ImageWithFallback 
                  src="https://images.unsplash.com/photo-1656336654278-d98a754436ab?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmb29kJTIwZGVsaXZlcnklMjB0cnVjayUyMGxvZ2lzdGljc3xlbnwxfHx8fDE3NTYzMzEyOTd8MA&ixlib=rb-4.1.0&q=80&w=1080"
                  alt="Food delivery truck and logistics management system"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                <Badge className="absolute top-4 right-4 bg-orange-100 text-orange-800">ML Insights</Badge>
              </div>
              <CardHeader>
                <div className="flex items-center space-x-3 mb-2">
                  <Truck className="w-8 h-8 text-orange-600" />
                  <CardTitle>Advanced Delivery Intelligence</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">
                  Proprietary delivery tracking with machine learning supplier analysis, intelligent cost optimization, and predictive waste management that safeguards your business.
                </p>
                <ul className="text-sm space-y-1 text-muted-foreground">
                  <li>• ML supplier risk assessment</li>
                  <li>• Predictive cost analysis</li>
                  <li>• Intelligent waste reduction</li>
                </ul>
              </CardContent>
            </Card>
          </div>

          <div className="mt-16">
            <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-2xl overflow-hidden shadow-lg max-w-6xl mx-auto">
              <div className="grid lg:grid-cols-2 gap-0">
                <div className="p-8">
                  <h3 className="text-2xl font-bold mb-6">Why Choose HACCP+ Over Traditional HACCP?</h3>
                  <div className="space-y-6">
                    <div className="flex items-start space-x-4">
                      <Target className="w-8 h-8 text-green-600 flex-shrink-0 mt-1" />
                      <div>
                        <h4 className="font-semibold mb-2">Machine Learning Powered</h4>
                        <p className="text-muted-foreground text-sm">Our proprietary algorithms learn from your business patterns to provide personalized compliance recommendations.</p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-4">
                      <Shield className="w-8 h-8 text-blue-600 flex-shrink-0 mt-1" />
                      <div>
                        <h4 className="font-semibold mb-2">Radically Enhanced Safety</h4>
                        <p className="text-muted-foreground text-sm">HACCP+ goes beyond basic compliance to proactively safeguard your business with predictive risk management.</p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-4">
                      <BarChart3 className="w-8 h-8 text-purple-600 flex-shrink-0 mt-1" />
                      <div>
                        <h4 className="font-semibold mb-2">Industry-Leading Analytics</h4>
                        <p className="text-muted-foreground text-sm">Advanced reporting and insights that help you optimize operations while maintaining the highest safety standards.</p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="relative">
                  <ImageWithFallback 
                    src="https://images.unsplash.com/photo-1617448570768-09ae7a069496?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmb29kJTIwc2FmZXR5JTIwY29tcGxpYW5jZSUyMGNlcnRpZmljYXRpb24lMjBwcm9mZXNzaW9uYWx8ZW58MXx8fHwxNzU2MzMxMzkxfDA&ixlib=rb-4.1.0&q=80&w=1080"
                    alt="Professional food safety compliance and certification process"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-l from-transparent to-green-600/20"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing-section" className="py-20 bg-gradient-to-br from-purple-50 to-green-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge className="bg-purple-100 text-purple-800 border-purple-200 px-4 py-2 mb-4 inline-flex items-center space-x-2">
              <Award className="w-4 h-4" />
              <span>HACCP+ Certification Tiers</span>
            </Badge>
            <h2 className="text-3xl font-bold mb-4">Choose Your HACCP+ Certification Level</h2>
            <p className="text-xl text-muted-foreground mb-2">
              Proprietary machine learning-powered compliance solutions for businesses of all sizes
            </p>
            <p className="text-sm text-muted-foreground mb-8">
              Pricing per person per month - scale your team with unlimited flexibility
            </p>
            
            <div className="flex justify-center mb-8">
              <div className="relative w-96 h-48 rounded-2xl overflow-hidden shadow-lg">
                <ImageWithFallback 
                  src="https://images.unsplash.com/photo-1676275773828-19040454afab?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxidXNpbmVzcyUyMHRlYW0lMjBtZWV0aW5nJTIwb2ZmaWNlfGVufDF8fHx8MTc1NjI0NDM3OHww&ixlib=rb-4.1.0&q=80&w=1080"
                  alt="Professional business team discussing HACCP+ implementation"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-purple-600/80 to-green-600/80"></div>
                <div className="absolute inset-0 flex items-center justify-center text-white text-center">
                  <div>
                    <h3 className="text-xl font-bold mb-2">Trusted by Irish Businesses</h3>
                    <p className="text-sm opacity-90">Safeguarding food operations with HACCP+</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {/* Level 1 */}
            <Card className="relative border-green-200 flex flex-col">
              <CardHeader>
                <div className="flex items-center justify-between mb-2">
                  <Badge className="bg-green-100 text-green-800">HACCP+ Essential</Badge>
                  <Shield className="w-6 h-6 text-green-600" />
                </div>
                <CardTitle className="text-2xl">Level 1</CardTitle>
                <CardDescription>Proprietary HACCP+ Foundation</CardDescription>
                <div className="mt-4">
                  <span className="text-4xl font-bold text-green-600">€15</span>
                  <span className="text-muted-foreground">/pp/month</span>
                </div>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col">
                <ul className="space-y-2 text-sm flex-1">
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-600 mr-2 flex-shrink-0" />
                    AI-Enhanced HACCP+ Training
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-600 mr-2 flex-shrink-0" />
                    Smart Temperature Logging
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-600 mr-2 flex-shrink-0" />
                    Instant Digital Certificates
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-600 mr-2 flex-shrink-0" />
                    Machine Learning Insights
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-600 mr-2 flex-shrink-0" />
                    Up to 5 Staff Members
                  </li>
                </ul>
                <Button 
                  className="w-full bg-green-600 hover:bg-green-700 mt-6"
                  onClick={onNavigateToLogin}
                >
                  <Shield className="w-4 h-4 mr-2" />
                  Get Essential
                </Button>
              </CardContent>
            </Card>

            {/* Level 2 */}
            <Card className="relative border-blue-200 shadow-lg flex flex-col">
              <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                <Badge className="bg-blue-600 text-white">Most Popular HACCP+</Badge>
              </div>
              <CardHeader>
                <div className="flex items-center justify-between mb-2 pt-4">
                  <Badge className="bg-blue-100 text-blue-800">HACCP+ Professional</Badge>
                  <TrendingUp className="w-6 h-6 text-blue-600" />
                </div>
                <CardTitle className="text-2xl">Level 2</CardTitle>
                <CardDescription>Industry-Leading HACCP+ Management</CardDescription>
                <div className="mt-4">
                  <span className="text-4xl font-bold text-blue-600">€25</span>
                  <span className="text-muted-foreground">/pp/month</span>
                </div>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col">
                <ul className="space-y-2 text-sm flex-1">
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-600 mr-2 flex-shrink-0" />
                    Everything in HACCP+ Essential
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-600 mr-2 flex-shrink-0" />
                    Advanced ML Training Modules
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-600 mr-2 flex-shrink-0" />
                    Intelligent Delivery Logging
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-600 mr-2 flex-shrink-0" />
                    Proprietary Supplier Analytics
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-600 mr-2 flex-shrink-0" />
                    Predictive Compliance Alerts
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-600 mr-2 flex-shrink-0" />
                    Up to 15 Staff Members
                  </li>
                </ul>
                <Button 
                  className="w-full bg-blue-600 hover:bg-blue-700 mt-6"
                  onClick={onNavigateToLogin}
                >
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Get Professional
                </Button>
              </CardContent>
            </Card>

            {/* Level 3 */}
            <Card className="relative border-purple-200 flex flex-col">
              <CardHeader>
                <div className="flex items-center justify-between mb-2">
                  <Badge className="bg-purple-100 text-purple-800">HACCP+ Enterprise</Badge>
                  <BarChart3 className="w-6 h-6 text-purple-600" />
                </div>
                <CardTitle className="text-2xl">Level 3</CardTitle>
                <CardDescription>Complete HACCP+ Enterprise Solution</CardDescription>
                <div className="mt-4">
                  <span className="text-4xl font-bold text-purple-600">€100</span>
                  <span className="text-muted-foreground">/pp/month</span>
                </div>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col">
                <ul className="space-y-2 text-sm flex-1">
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-600 mr-2 flex-shrink-0" />
                    Everything in HACCP+ Professional
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-600 mr-2 flex-shrink-0" />
                    Expert-Level HACCP+ Certification
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-600 mr-2 flex-shrink-0" />
                    Advanced ML Analytics Dashboard
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-600 mr-2 flex-shrink-0" />
                    Multi-Location HACCP+ Management
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-600 mr-2 flex-shrink-0" />
                    Proprietary Risk Prediction Engine
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-600 mr-2 flex-shrink-0" />
                    Unlimited Staff Members
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-600 mr-2 flex-shrink-0" />
                    Priority HACCP+ Support
                  </li>
                </ul>
                <Button 
                  className="w-full bg-purple-600 hover:bg-purple-700 mt-6"
                  onClick={onNavigateToLogin}
                >
                  <BarChart3 className="w-4 h-4 mr-2" />
                  Get Enterprise
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-gradient-to-r from-gray-50 to-green-50 py-12">
        <div className="container mx-auto px-4 text-center">
          <img src={mygieneLogoGreen} alt="Mygiene.ie" className="h-8 mx-auto mb-4" />
          <div className="mb-4 flex justify-center items-center space-x-4 text-sm">
            <Badge className="bg-green-100 text-green-800">
              <Shield className="w-3 h-3 mr-1" />
              HACCP+ Certified Platform
            </Badge>
            <Badge className="bg-blue-100 text-blue-800">
              <TrendingUp className="w-3 h-3 mr-1" />
              ML-Powered
            </Badge>
            <Badge className="bg-purple-100 text-purple-800">
              <Award className="w-3 h-3 mr-1" />
              Industry-Leading
            </Badge>
          </div>
          <p className="text-muted-foreground">
            © 2024 Mygiene.ie. Ireland's Proprietary HACCP+ Certification Platform.<br />
            <span className="text-sm">Machine learning technology that radically safeguards Irish food businesses.</span>
          </p>
        </div>
      </footer>
    </div>
  );
};