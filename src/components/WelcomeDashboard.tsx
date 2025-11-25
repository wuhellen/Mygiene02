import React from 'react';
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { 
  CheckCircle, 
  Users, 
  Shield, 
  Thermometer, 
  ClipboardCheck,
  TrendingUp,
  ArrowRight,
  Star,
  Target,
  BarChart3
} from 'lucide-react';

interface WelcomeDashboardProps {
  user: {
    name: string;
    company?: string;
  };
  onContinue: () => void;
}

export function WelcomeDashboard({ user, onContinue }: WelcomeDashboardProps) {
  const nextSteps = [
    {
      icon: Users,
      title: "Invite Your Team",
      description: "Send invitations to your staff members and assign their HACCP+ levels",
      action: "Go to Admin Dashboard",
      color: "text-blue-600",
      bgColor: "bg-blue-50",
      borderColor: "border-blue-200"
    },
    {
      icon: Thermometer,
      title: "Start Temperature Logging",
      description: "Begin monitoring critical temperatures in your zones",
      action: "Open Temperature Logging",
      color: "text-green-600",
      bgColor: "bg-green-50",
      borderColor: "border-green-200"
    },
    {
      icon: Shield,
      title: "Complete HACCP+ Training",
      description: "Access your training modules and earn your certification",
      action: "Start Training",
      color: "text-purple-600",
      bgColor: "bg-purple-50",
      borderColor: "border-purple-200"
    }
  ];

  const benefits = [
    "✅ Business setup complete with zones and HACCP points",
    "✅ Ready to invite and manage team members",
    "✅ Automated billing and compliance tracking",
    "✅ Machine learning-powered insights",
    "✅ Irish food safety standards compliance"
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Success Header */}
        <div className="text-center mb-8">
          <div className="mb-4">
            <CheckCircle className="w-16 h-16 text-green-600 mx-auto" />
          </div>
          <h1 className="text-3xl font-bold text-green-600 mb-2">
            🎉 Welcome to HACCP+!
          </h1>
          <p className="text-xl text-muted-foreground mb-2">
            Congratulations {user.name}, your business setup is complete!
          </p>
          {user.company && (
            <p className="text-lg text-muted-foreground">
              <strong>{user.company}</strong> is now ready for industry-leading food safety compliance
            </p>
          )}
        </div>

        {/* Setup Summary */}
        <Card className="mb-8 border-green-200">
          <CardHeader className="bg-gradient-to-r from-green-50 to-blue-50">
            <CardTitle className="flex items-center space-x-2 text-green-700">
              <Star className="w-5 h-5" />
              <span>Your HACCP+ Platform is Ready</span>
            </CardTitle>
            <CardDescription>
              Your business has been configured with all the essential components for food safety excellence
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold mb-3 flex items-center space-x-2">
                  <Target className="w-4 h-4 text-green-600" />
                  <span>What's Been Set Up:</span>
                </h4>
                <ul className="space-y-2 text-sm">
                  {benefits.map((benefit, index) => (
                    <li key={index} className="text-green-700">{benefit}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-3 flex items-center space-x-2">
                  <BarChart3 className="w-4 h-4 text-blue-600" />
                  <span>Platform Features Available:</span>
                </h4>
                <div className="space-y-2">
                  <Badge variant="secondary" className="mr-2 mb-2">Temperature Monitoring</Badge>
                  <Badge variant="secondary" className="mr-2 mb-2">Staff Training</Badge>
                  <Badge variant="secondary" className="mr-2 mb-2">Compliance Tracking</Badge>
                  <Badge variant="secondary" className="mr-2 mb-2">Automated Billing</Badge>
                  <Badge variant="secondary" className="mr-2 mb-2">Certificate Management</Badge>
                  <Badge variant="secondary" className="mr-2 mb-2">Admin Dashboard</Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Next Steps */}
        <div className="mb-8">
          <h2 className="text-2xl font-semibold mb-6 text-center">What Would You Like to Do First?</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {nextSteps.map((step, index) => (
              <Card key={index} className={`${step.borderColor} hover:shadow-lg transition-shadow cursor-pointer`}>
                <CardHeader className={step.bgColor}>
                  <div className="flex items-center space-x-3">
                    <step.icon className={`w-8 h-8 ${step.color}`} />
                    <div>
                      <CardTitle className="text-lg">{step.title}</CardTitle>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-4">
                  <CardDescription className="mb-4">
                    {step.description}
                  </CardDescription>
                  <Button variant="outline" className="w-full">
                    {step.action}
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Get Started Button */}
        <div className="text-center">
          <Button
            onClick={onContinue}
            size="lg"
            className="bg-green-600 hover:bg-green-700 px-8 py-3"
          >
            <Shield className="w-5 h-5 mr-2" />
            Enter Your HACCP+ Dashboard
          </Button>
          <p className="text-sm text-muted-foreground mt-3">
            You can always access this setup guide later from your admin dashboard
          </p>
        </div>

        {/* Support Notice */}
        <div className="mt-8 text-center">
          <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg max-w-2xl mx-auto">
            <h4 className="font-semibold text-blue-900 mb-2">Need Help Getting Started?</h4>
            <p className="text-sm text-blue-700 mb-3">
              Our HACCP+ support team is here to help you succeed. Contact us anytime for assistance with setup, training, or compliance questions.
            </p>
            <div className="flex justify-center space-x-4 text-sm">
              <a href="mailto:support@mygiene.ie" className="text-blue-600 hover:text-blue-700 underline">
                support@mygiene.ie
              </a>
              <span className="text-blue-600">•</span>
              <a href="mailto:admin@mygiene.ie" className="text-blue-600 hover:text-blue-700 underline">
                admin@mygiene.ie
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}