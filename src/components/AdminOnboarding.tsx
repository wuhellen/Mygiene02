import React, { useState } from 'react';
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Badge } from "./ui/badge";
import { Textarea } from "./ui/textarea";
import { Progress } from "./ui/progress";
import { Separator } from "./ui/separator";
import { 
  CheckCircle, 
  Building, 
  MapPin, 
  Users, 
  CreditCard, 
  ArrowRight, 
  ArrowLeft,
  Plus,
  X,
  Shield,
  Thermometer,
  ClipboardCheck,
  Mail,
  Euro,
  Info,
  Star
} from 'lucide-react';
import { BUSINESS_TYPES } from '../utils/supabaseClient';

interface Business {
  name: string;
  type: string;
  address: string;
  phone: string;
  zones: Zone[];
}

interface Zone {
  id: string;
  name: string;
  description: string;
  haccpPoints: HaccpPoint[];
}

interface HaccpPoint {
  id: string;
  name: string;
  type: 'temperature' | 'cleaning' | 'delivery' | 'hygiene';
  description: string;
  criticalLimit: string;
}

interface Employee {
  email: string;
  name: string;
  level: 1 | 2 | 3;
}

interface AdminOnboardingProps {
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
  onComplete: () => void;
}

const PRESET_ZONES = {
  restaurant: [
    { name: 'Kitchen', description: 'Main food preparation area' },
    { name: 'Storage', description: 'Dry goods and equipment storage' },
    { name: 'Cold Storage', description: 'Refrigerated and frozen storage' },
    { name: 'Service Area', description: 'Customer dining and service area' },
  ],
  cafe: [
    { name: 'Preparation Area', description: 'Food and beverage preparation' },
    { name: 'Storage', description: 'Ingredient and supply storage' },
    { name: 'Service Counter', description: 'Customer service area' },
  ],
  bakery: [
    { name: 'Baking Area', description: 'Ovens and baking stations' },
    { name: 'Prep Kitchen', description: 'Dough and filling preparation' },
    { name: 'Display Area', description: 'Customer display and sales' },
    { name: 'Storage', description: 'Ingredient and equipment storage' },
  ],
  'fast-food': [
    { name: 'Kitchen', description: 'Cooking and food assembly' },
    { name: 'Fryer Station', description: 'Deep frying area' },
    { name: 'Service Counter', description: 'Order taking and service' },
    { name: 'Storage', description: 'Food and supply storage' },
  ]
};

const PRESET_HACCP_POINTS = {
  temperature: [
    { name: 'Refrigerator Temperature', description: 'Monitor cold storage temperatures', criticalLimit: '0-4°C' },
    { name: 'Freezer Temperature', description: 'Monitor frozen storage temperatures', criticalLimit: '-18°C or below' },
    { name: 'Hot Holding Temperature', description: 'Monitor hot food holding temperatures', criticalLimit: '63°C or above' },
  ],
  cleaning: [
    { name: 'Equipment Sanitization', description: 'Daily equipment cleaning verification', criticalLimit: 'Completed daily' },
    { name: 'Surface Cleaning', description: 'Work surface sanitization', criticalLimit: 'After each use' },
  ],
  delivery: [
    { name: 'Delivery Temperature Check', description: 'Temperature verification on arrival', criticalLimit: 'As per supplier specs' },
    { name: 'Quality Inspection', description: 'Visual and quality checks', criticalLimit: 'No defects' },
  ],
  hygiene: [
    { name: 'Hand Washing Compliance', description: 'Staff hand hygiene monitoring', criticalLimit: '20+ seconds with soap' },
    { name: 'Personal Protective Equipment', description: 'Proper PPE usage verification', criticalLimit: 'Always worn' },
  ]
};

export function AdminOnboarding({ user, onComplete }: AdminOnboardingProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [business, setBusiness] = useState<Business>({
    name: '',
    type: 'restaurant',
    address: '',
    phone: '',
    zones: []
  });
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [newEmployee, setNewEmployee] = useState({ email: '', name: '', level: 2 as 1 | 2 | 3 });

  const totalSteps = 5;
  const progress = (currentStep / totalSteps) * 100;

  const handleBusinessUpdate = (field: keyof Business, value: string) => {
    setBusiness(prev => ({ ...prev, [field]: value }));
  };

  const handlePresetZones = () => {
    const presetZones = PRESET_ZONES[business.type as keyof typeof PRESET_ZONES] || PRESET_ZONES.restaurant;
    const zones: Zone[] = presetZones.map((preset, index) => ({
      id: `zone-${index}`,
      name: preset.name,
      description: preset.description,
      haccpPoints: []
    }));
    setBusiness(prev => ({ ...prev, zones }));
  };

  const addCustomZone = () => {
    const zoneName = prompt('Enter zone name:');
    if (zoneName) {
      const newZone: Zone = {
        id: `zone-${Date.now()}`,
        name: zoneName,
        description: prompt('Enter zone description:') || '',
        haccpPoints: []
      };
      setBusiness(prev => ({ ...prev, zones: [...prev.zones, newZone] }));
    }
  };

  const removeZone = (zoneId: string) => {
    setBusiness(prev => ({
      ...prev,
      zones: prev.zones.filter(zone => zone.id !== zoneId)
    }));
  };

  const addHaccpPointToZone = (zoneId: string, type: keyof typeof PRESET_HACCP_POINTS) => {
    const presetPoints = PRESET_HACCP_POINTS[type];
    const selectedPoint = presetPoints[Math.floor(Math.random() * presetPoints.length)];
    
    const newPoint: HaccpPoint = {
      id: `haccp-${Date.now()}`,
      name: selectedPoint.name,
      type,
      description: selectedPoint.description,
      criticalLimit: selectedPoint.criticalLimit
    };

    setBusiness(prev => ({
      ...prev,
      zones: prev.zones.map(zone => 
        zone.id === zoneId 
          ? { ...zone, haccpPoints: [...zone.haccpPoints, newPoint] }
          : zone
      )
    }));
  };

  const addEmployee = () => {
    if (newEmployee.email && newEmployee.name) {
      setEmployees(prev => [...prev, { ...newEmployee }]);
      setNewEmployee({ email: '', name: '', level: 2 });
    }
  };

  const removeEmployee = (index: number) => {
    setEmployees(prev => prev.filter((_, i) => i !== index));
  };

  const calculateMonthlyCost = () => {
    const levelCosts = { 1: 15, 2: 25, 3: 100 };
    const subtotal = employees.reduce((sum, emp) => sum + levelCosts[emp.level], 0);
    const vat = subtotal * 0.23;
    return { subtotal, vat, total: subtotal + vat };
  };

  const nextStep = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete();
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <Building className="w-12 h-12 text-green-600 mx-auto mb-4" />
              <h2 className="text-2xl font-semibold mb-2">Welcome to HACCP+</h2>
              <p className="text-muted-foreground">Let's set up your business for food safety excellence</p>
              <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700">
                💡 <strong>Tip:</strong> This information helps us customize your HACCP+ experience and ensure compliance with Irish food safety standards.
              </div>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Building className="w-5 h-5" />
                  <span>Business Information</span>
                </CardTitle>
                <CardDescription>
                  Tell us about your business to customize your HACCP+ experience
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="business-name">Business Name</Label>
                  <Input
                    id="business-name"
                    value={business.name}
                    onChange={(e) => handleBusinessUpdate('name', e.target.value)}
                    placeholder="Enter your business name"
                  />
                </div>
                
                <div>
                  <Label htmlFor="business-type">Business Type</Label>
                  <Select value={business.type} onValueChange={(value) => handleBusinessUpdate('type', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {BUSINESS_TYPES.map((type) => (
                        <SelectItem key={type} value={type}>
                          {type.charAt(0).toUpperCase() + type.slice(1).replace('-', ' ')}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="business-address">Business Address</Label>
                  <Textarea
                    id="business-address"
                    value={business.address}
                    onChange={(e) => handleBusinessUpdate('address', e.target.value)}
                    placeholder="Enter your business address"
                    rows={3}
                  />
                </div>

                <div>
                  <Label htmlFor="business-phone">Phone Number</Label>
                  <Input
                    id="business-phone"
                    value={business.phone}
                    onChange={(e) => handleBusinessUpdate('phone', e.target.value)}
                    placeholder="Enter your phone number"
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <MapPin className="w-12 h-12 text-blue-600 mx-auto mb-4" />
              <h2 className="text-2xl font-semibold mb-2">Set Up Areas & Zones</h2>
              <p className="text-muted-foreground">Define the different areas in your business for organized monitoring</p>
              <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-700">
                💡 <strong>Tip:</strong> Zones help organize your HACCP monitoring. We recommend using our preset zones based on your business type for the best results.
              </div>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Business Zones</CardTitle>
                <CardDescription>
                  These are the different areas where you'll monitor food safety
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex space-x-2">
                  <Button onClick={handlePresetZones} variant="outline" className="flex-1">
                    <Star className="w-4 h-4 mr-2" />
                    Use Recommended Zones
                  </Button>
                  <Button onClick={addCustomZone} variant="outline">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Custom Zone
                  </Button>
                </div>

                {business.zones.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <MapPin className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p>No zones added yet</p>
                    <p className="text-sm">Use recommended zones or add your own</p>
                  </div>
                ) : (
                  <div className="grid gap-3">
                    {business.zones.map((zone) => (
                      <div key={zone.id} className="border rounded-lg p-4 flex justify-between items-start">
                        <div>
                          <h4 className="font-semibold">{zone.name}</h4>
                          <p className="text-sm text-muted-foreground">{zone.description}</p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeZone(zone.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <Shield className="w-12 h-12 text-purple-600 mx-auto mb-4" />
              <h2 className="text-2xl font-semibold mb-2">HACCP Control Points</h2>
              <p className="text-muted-foreground">Set up critical control points for food safety monitoring</p>
              <div className="mt-4 p-3 bg-purple-50 border border-purple-200 rounded-lg text-sm text-purple-700">
                💡 <strong>Tip:</strong> Control points are where you monitor critical food safety factors. Add at least one point per zone to get started - you can add more later.
              </div>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Configure HACCP Points</CardTitle>
                <CardDescription>
                  Add monitoring points to each zone for comprehensive food safety tracking
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {business.zones.map((zone) => (
                  <div key={zone.id} className="border rounded-lg p-4">
                    <div className="flex justify-between items-center mb-3">
                      <h4 className="font-semibold">{zone.name}</h4>
                      <div className="flex space-x-1">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => addHaccpPointToZone(zone.id, 'temperature')}
                        >
                          <Thermometer className="w-3 h-3 mr-1" />
                          Temp
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => addHaccpPointToZone(zone.id, 'cleaning')}
                        >
                          <ClipboardCheck className="w-3 h-3 mr-1" />
                          Clean
                        </Button>
                      </div>
                    </div>
                    
                    {zone.haccpPoints.length === 0 ? (
                      <p className="text-sm text-muted-foreground">No HACCP points added yet</p>
                    ) : (
                      <div className="space-y-2">
                        {zone.haccpPoints.map((point) => (
                          <div key={point.id} className="bg-muted p-3 rounded">
                            <div className="flex justify-between items-start">
                              <div>
                                <h5 className="font-medium text-sm">{point.name}</h5>
                                <p className="text-xs text-muted-foreground">{point.description}</p>
                                <Badge variant="outline" className="mt-1 text-xs">
                                  Critical Limit: {point.criticalLimit}
                                </Badge>
                              </div>
                              <Badge variant="secondary" className="text-xs">
                                {point.type}
                              </Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <Users className="w-12 h-12 text-orange-600 mx-auto mb-4" />
              <h2 className="text-2xl font-semibold mb-2">Invite Your Team</h2>
              <p className="text-muted-foreground">Add your staff members and assign their HACCP+ levels</p>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Team Members</CardTitle>
                <CardDescription>
                  Invite staff and assign their training level based on their responsibilities
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 p-4 rounded-lg">
                  <div className="flex items-start space-x-2">
                    <Info className="w-5 h-5 text-blue-600 mt-0.5" />
                    <div className="text-sm">
                      <h4 className="font-semibold text-blue-900 mb-1">HACCP+ Levels Explained:</h4>
                      <ul className="space-y-1 text-blue-700">
                        <li><strong>Level 1 (€15/month):</strong> Basic food handlers - prep staff, servers, dishwashers</li>
                        <li><strong>Level 2 (€25/month):</strong> Kitchen staff, shift leaders, senior food handlers</li>
                        <li><strong>Level 3 (€100/month):</strong> Managers, head chefs, supervisors, quality controllers</li>
                      </ul>
                      <p className="mt-2 text-xs text-blue-600">💡 Most businesses need 80% Level 1, 15% Level 2, and 5% Level 3 staff</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  <div className="md:col-span-2">
                    <Label htmlFor="employee-name">Name</Label>
                    <Input
                      id="employee-name"
                      value={newEmployee.name}
                      onChange={(e) => setNewEmployee(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="Employee name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="employee-email">Email</Label>
                    <Input
                      id="employee-email"
                      type="email"
                      value={newEmployee.email}
                      onChange={(e) => setNewEmployee(prev => ({ ...prev, email: e.target.value }))}
                      placeholder="email@example.com"
                    />
                  </div>
                  <div>
                    <Label htmlFor="employee-level">Level</Label>
                    <div className="flex">
                      <Select 
                        value={newEmployee.level.toString()} 
                        onValueChange={(value) => setNewEmployee(prev => ({ ...prev, level: parseInt(value) as 1 | 2 | 3 }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">Level 1</SelectItem>
                          <SelectItem value="2">Level 2</SelectItem>
                          <SelectItem value="3">Level 3</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button onClick={addEmployee} size="sm" className="ml-2">
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>

                {employees.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="font-semibold">Team Members ({employees.length})</h4>
                    {employees.map((employee, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded">
                        <div className="flex items-center space-x-3">
                          <div>
                            <p className="font-medium">{employee.name}</p>
                            <p className="text-sm text-muted-foreground">{employee.email}</p>
                          </div>
                          <Badge variant="outline">Level {employee.level}</Badge>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeEmployee(index)}
                          className="text-red-600"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        );

      case 5:
        const costs = calculateMonthlyCost();
        return (
          <div className="space-y-6">
            <div className="text-center">
              <CreditCard className="w-12 h-12 text-green-600 mx-auto mb-4" />
              <h2 className="text-2xl font-semibold mb-2">Billing Overview</h2>
              <p className="text-muted-foreground">Understand your monthly costs and billing cycle</p>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Monthly Billing Summary</CardTitle>
                <CardDescription>
                  Your subscription is calculated based on active team members and their levels
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {employees.length > 0 ? (
                  <>
                    <div className="space-y-2">
                      <h4 className="font-semibold">Current Team Cost Breakdown:</h4>
                      {employees.map((employee, index) => (
                        <div key={index} className="flex justify-between items-center p-2 bg-muted rounded">
                          <span className="text-sm">{employee.name} - Level {employee.level}</span>
                          <span className="font-medium">€{employee.level === 1 ? 15 : employee.level === 2 ? 25 : 100}/month</span>
                        </div>
                      ))}
                    </div>
                    
                    <Separator />
                    
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Subtotal:</span>
                        <span>€{costs.subtotal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Irish VAT (23%):</span>
                        <span>€{costs.vat.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between font-semibold text-lg">
                        <span>Total Monthly:</span>
                        <span>€{costs.total.toFixed(2)}</span>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-6 text-muted-foreground">
                    <Euro className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p>Add team members to see billing estimate</p>
                  </div>
                )}

                <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 p-4 rounded-lg">
                  <h4 className="font-semibold text-green-900 mb-2">✨ HACCP+ Billing Features:</h4>
                  <ul className="text-sm text-green-700 space-y-1">
                    <li>✅ Monthly billing cycle - pay only for active users</li>
                    <li>✅ Add/remove staff anytime - automatic prorated billing</li>
                    <li>✅ Irish VAT (23%) included in all prices</li>
                    <li>✅ Automatic invoice generation and email delivery</li>
                    <li>✅ No setup fees, contracts, or hidden costs</li>
                    <li>✅ Cancel anytime with 30-day notice</li>
                  </ul>
                  <div className="mt-3 p-2 bg-green-100 rounded text-xs text-green-800">
                    <strong>First month FREE</strong> when you complete setup today! 🎉
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-green-600 mb-2">HACCP+ Business Setup</h1>
          <p className="text-muted-foreground">Welcome {user.name}! Let's get your business set up for success.</p>
        </div>

        {/* Progress */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium">Step {currentStep} of {totalSteps}</span>
            <span className="text-sm text-muted-foreground">{Math.round(progress)}% Complete</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Step Content */}
        <div className="mb-8">
          {renderStep()}
        </div>

        {/* Navigation */}
        <div className="flex justify-between">
          <Button
            variant="outline"
            onClick={prevStep}
            disabled={currentStep === 1}
            className="flex items-center space-x-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Previous</span>
          </Button>

          <Button
            onClick={nextStep}
            className="bg-green-600 hover:bg-green-700 flex items-center space-x-2"
            disabled={
              (currentStep === 1 && (!business.name || !business.address)) ||
              (currentStep === 2 && business.zones.length === 0) ||
              (currentStep === 3 && business.zones.every(zone => zone.haccpPoints.length === 0))
            }
          >
            <span>{currentStep === totalSteps ? 'Complete Setup' : 'Next'}</span>
            {currentStep === totalSteps ? (
              <CheckCircle className="w-4 h-4" />
            ) : (
              <ArrowRight className="w-4 h-4" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}