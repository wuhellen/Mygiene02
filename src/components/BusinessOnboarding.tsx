import React, { useState } from 'react';
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Checkbox } from "./ui/checkbox";
import { Separator } from "./ui/separator";
import { ArrowLeft, Building2, MapPin, Phone, Mail, Users, Plus, X, CheckCircle } from "lucide-react";

interface User {
  id: string;
  name: string;
  email: string;
  role: 'employee' | 'manager' | 'admin' | 'super-admin' | 'business-admin';
}

interface BusinessZone {
  id: string;
  businessId: string;
  name: string;
  equipmentTypes: ('fridge' | 'freezer')[];
  isCustom: boolean;
  temperatureRange?: {
    min: number;
    max: number;
  };
  description?: string;
}

interface Business {
  name: string;
  businessType: 'restaurant' | 'cafe' | 'hotel' | 'manufacturer' | 'retail' | 'healthcare' | 'other';
  address: string;
  contactEmail: string;
  contactPhone: string;
  adminUserId?: string;
  customZones: BusinessZone[];
  subscriptionTier: 'level1' | 'level2' | 'level3';
  employeeCount: number;
}

interface StaffMember {
  name: string;
  email: string;
  role: 'employee' | 'manager' | 'business-admin';
}

interface BusinessOnboardingProps {
  adminUser: User;
  onComplete: () => void;
  onCancel: () => void;
}

const DEFAULT_ZONES = [
  { name: 'Cold Storage Area', equipmentTypes: ['fridge'] as const, description: 'Main refrigerated storage for perishables' },
  { name: 'Kitchen Prep Area', equipmentTypes: ['fridge'] as const, description: 'Food preparation refrigeration' },
  { name: 'Hot Food Display', equipmentTypes: [] as const, description: 'Heated food service area' },
  { name: 'Walk-in Freezer', equipmentTypes: ['freezer'] as const, description: 'Main frozen storage area' },
  { name: 'Walk-in Refrigerator', equipmentTypes: ['fridge'] as const, description: 'Large refrigerated storage' },
  { name: 'Beverage Cooler', equipmentTypes: ['fridge'] as const, description: 'Drink refrigeration units' },
  { name: 'Salad Bar', equipmentTypes: ['fridge'] as const, description: 'Cold salad and garnish area' },
  { name: 'Dessert Cooler', equipmentTypes: ['fridge'] as const, description: 'Refrigerated dessert display' },
  { name: 'Meat Storage', equipmentTypes: ['fridge', 'freezer'] as const, description: 'Dedicated meat storage area' },
  { name: 'Dairy Storage', equipmentTypes: ['fridge'] as const, description: 'Milk and dairy products storage' },
  { name: 'Receiving Area', equipmentTypes: ['fridge'] as const, description: 'Incoming delivery temporary storage' }
];

export function BusinessOnboarding({ adminUser, onComplete, onCancel }: BusinessOnboardingProps) {
  // Demo handlers
  const onBusinessCreate = (business: any) => {
    console.log('Creating business:', business);
    onComplete();
  };

  const onStaffInvite = (invitation: any) => {
    console.log('Inviting staff:', invitation);
  };

  const onBack = () => {
    onCancel();
  };
  const [currentStep, setCurrentStep] = useState<'business' | 'zones' | 'staff' | 'review'>('business');
  const [businessData, setBusinessData] = useState<Partial<Business>>({
    name: '',
    businessType: 'restaurant',
    address: '',
    contactEmail: '',
    contactPhone: '',
    subscriptionTier: 'level1',
    employeeCount: 1,
    customZones: []
  });

  const [selectedZones, setSelectedZones] = useState<string[]>([]);
  const [customZones, setCustomZones] = useState<Omit<BusinessZone, 'id' | 'businessId'>[]>([]);
  const [staffMembers, setStaffMembers] = useState<StaffMember[]>([]);
  const [currentStaffMember, setCurrentStaffMember] = useState<StaffMember>({ name: '', email: '', role: 'employee' });

  const handleZoneToggle = (zoneName: string, checked: boolean) => {
    if (checked) {
      setSelectedZones([...selectedZones, zoneName]);
    } else {
      setSelectedZones(selectedZones.filter(z => z !== zoneName));
    }
  };

  const addCustomZone = () => {
    const newZone: Omit<BusinessZone, 'id' | 'businessId'> = {
      name: '',
      equipmentTypes: [],
      isCustom: true,
      description: ''
    };
    setCustomZones([...customZones, newZone]);
  };

  const updateCustomZone = (index: number, field: keyof Omit<BusinessZone, 'id' | 'businessId'>, value: any) => {
    const updated = [...customZones];
    updated[index] = { ...updated[index], [field]: value };
    setCustomZones(updated);
  };

  const removeCustomZone = (index: number) => {
    setCustomZones(customZones.filter((_, i) => i !== index));
  };

  const addStaffMember = () => {
    if (currentStaffMember.name && currentStaffMember.email) {
      setStaffMembers([...staffMembers, currentStaffMember]);
      setCurrentStaffMember({ name: '', email: '', role: 'employee' });
    }
  };

  const removeStaffMember = (index: number) => {
    setStaffMembers(staffMembers.filter((_, i) => i !== index));
  };

  const handleBusinessSubmit = () => {
    // Combine selected default zones and custom zones
    const allZones: BusinessZone[] = [
      ...selectedZones.map(zoneName => {
        const defaultZone = DEFAULT_ZONES.find(z => z.name === zoneName)!;
        return {
          id: Date.now().toString() + Math.random().toString(),
          businessId: 'temp',
          name: defaultZone.name,
          equipmentTypes: defaultZone.equipmentTypes,
          isCustom: false,
          description: defaultZone.description
        };
      }),
      ...customZones.filter(zone => zone.name.trim()).map(zone => ({
        ...zone,
        id: Date.now().toString() + Math.random().toString(),
        businessId: 'temp'
      }))
    ];

    const finalBusinessData: Omit<Business, 'id' | 'createdAt' | 'status'> = {
      ...businessData as Business,
      customZones: allZones
    };

    // Create business
    onBusinessCreate(finalBusinessData);

    // Send staff invitations (in real app, this would use the actual business ID)
    const tempBusinessId = Date.now().toString();
    staffMembers.forEach(staff => {
      onStaffInvite({
        businessId: tempBusinessId,
        email: staff.email,
        name: staff.name,
        role: staff.role,
        invitedBy: adminUser.id
      });
    });

    // Reset form and go back
    setCurrentStep('business');
    setBusinessData({
      name: '',
      businessType: 'restaurant',
      address: '',
      contactEmail: '',
      contactPhone: '',
      subscriptionTier: 'level1',
      employeeCount: 1,
      customZones: []
    });
    setSelectedZones([]);
    setCustomZones([]);
    setStaffMembers([]);
    onBack();
  };

  const renderBusinessDetails = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Building2 className="w-5 h-5" />
            <span>Business Information</span>
          </CardTitle>
          <CardDescription>
            Enter the basic details for the new business
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="business-name">Business Name *</Label>
              <Input
                id="business-name"
                value={businessData.name || ''}
                onChange={(e) => setBusinessData({ ...businessData, name: e.target.value })}
                placeholder="e.g. Gourmet Bistro"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="business-type">Business Type *</Label>
              <Select 
                value={businessData.businessType} 
                onValueChange={(value) => setBusinessData({ ...businessData, businessType: value as any })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="restaurant">Restaurant</SelectItem>
                  <SelectItem value="cafe">Café</SelectItem>
                  <SelectItem value="hotel">Hotel</SelectItem>
                  <SelectItem value="manufacturer">Food Manufacturer</SelectItem>
                  <SelectItem value="retail">Retail/Supermarket</SelectItem>
                  <SelectItem value="healthcare">Healthcare Facility</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Business Address *</Label>
            <Textarea
              id="address"
              value={businessData.address || ''}
              onChange={(e) => setBusinessData({ ...businessData, address: e.target.value })}
              placeholder="Full business address including city and postal code"
              rows={3}
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="contact-email">Contact Email *</Label>
              <Input
                id="contact-email"
                type="email"
                value={businessData.contactEmail || ''}
                onChange={(e) => setBusinessData({ ...businessData, contactEmail: e.target.value })}
                placeholder="admin@business.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact-phone">Contact Phone *</Label>
              <Input
                id="contact-phone"
                value={businessData.contactPhone || ''}
                onChange={(e) => setBusinessData({ ...businessData, contactPhone: e.target.value })}
                placeholder="+353 1 234 5678"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="subscription-tier">Subscription Tier *</Label>
              <Select 
                value={businessData.subscriptionTier} 
                onValueChange={(value) => setBusinessData({ ...businessData, subscriptionTier: value as any })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="level1">Level 1 - €25-35/user/month</SelectItem>
                  <SelectItem value="level2">Level 2 - €40-50/user/month</SelectItem>
                  <SelectItem value="level3">Level 3 - €100-150/user/month</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="employee-count">Estimated Employee Count</Label>
              <Input
                id="employee-count"
                type="number"
                min="1"
                value={businessData.employeeCount || ''}
                onChange={(e) => setBusinessData({ ...businessData, employeeCount: parseInt(e.target.value) || 1 })}
                placeholder="Number of staff members"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-between">
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Cancel
        </Button>
        <Button 
          onClick={() => setCurrentStep('zones')}
          disabled={!businessData.name || !businessData.contactEmail || !businessData.address}
          className="bg-green-600 hover:bg-green-700"
        >
          Next: Configure HACCP Zones
        </Button>
      </div>
    </div>
  );

  const renderZoneConfiguration = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>HACCP Critical Control Points</CardTitle>
          <CardDescription>
            Select the relevant HACCP zones for this business and add any custom areas
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Default Zones */}
          <div>
            <h4 className="font-medium mb-4">Standard HACCP Zones</h4>
            <div className="grid md:grid-cols-2 gap-4">
              {DEFAULT_ZONES.map((zone) => (
                <div key={zone.name} className="flex items-start space-x-3 p-3 border rounded-lg">
                  <Checkbox
                    id={zone.name}
                    checked={selectedZones.includes(zone.name)}
                    onCheckedChange={(checked) => handleZoneToggle(zone.name, checked as boolean)}
                  />
                  <div className="flex-1">
                    <label htmlFor={zone.name} className="font-medium cursor-pointer">
                      {zone.name}
                    </label>
                    <p className="text-sm text-muted-foreground mt-1">
                      {zone.description}
                    </p>
                    {zone.equipmentTypes.length > 0 && (
                      <div className="flex space-x-2 mt-2">
                        {zone.equipmentTypes.map(type => (
                          <span key={type} className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                            {type}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <Separator />

          {/* Custom Zones */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-medium">Custom HACCP Zones</h4>
              <Button onClick={addCustomZone} variant="outline" size="sm">
                <Plus className="w-4 h-4 mr-2" />
                Add Custom Zone
              </Button>
            </div>
            
            {customZones.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No custom zones added. Use the button above to add business-specific zones.
              </p>
            ) : (
              <div className="space-y-4">
                {customZones.map((zone, index) => (
                  <Card key={index} className="p-4">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h5 className="font-medium">Custom Zone {index + 1}</h5>
                        <Button 
                          onClick={() => removeCustomZone(index)} 
                          variant="ghost" 
                          size="sm"
                          className="text-red-600 hover:text-red-700"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                      
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Zone Name *</Label>
                          <Input
                            value={zone.name}
                            onChange={(e) => updateCustomZone(index, 'name', e.target.value)}
                            placeholder="e.g. Bakery Section"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Equipment Types</Label>
                          <div className="flex space-x-4">
                            <label className="flex items-center space-x-2">
                              <Checkbox
                                checked={zone.equipmentTypes.includes('fridge')}
                                onCheckedChange={(checked) => {
                                  const types = checked 
                                    ? [...zone.equipmentTypes, 'fridge']
                                    : zone.equipmentTypes.filter(t => t !== 'fridge');
                                  updateCustomZone(index, 'equipmentTypes', types);
                                }}
                              />
                              <span className="text-sm">Fridge</span>
                            </label>
                            <label className="flex items-center space-x-2">
                              <Checkbox
                                checked={zone.equipmentTypes.includes('freezer')}
                                onCheckedChange={(checked) => {
                                  const types = checked 
                                    ? [...zone.equipmentTypes, 'freezer']
                                    : zone.equipmentTypes.filter(t => t !== 'freezer');
                                  updateCustomZone(index, 'equipmentTypes', types);
                                }}
                              />
                              <span className="text-sm">Freezer</span>
                            </label>
                          </div>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <Label>Description</Label>
                        <Textarea
                          value={zone.description || ''}
                          onChange={(e) => updateCustomZone(index, 'description', e.target.value)}
                          placeholder="Describe this zone and its purpose"
                          rows={2}
                        />
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-between">
        <Button variant="outline" onClick={() => setCurrentStep('business')}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <Button 
          onClick={() => setCurrentStep('staff')}
          className="bg-green-600 hover:bg-green-700"
        >
          Next: Add Staff
        </Button>
      </div>
    </div>
  );

  const renderStaffInvitations = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Users className="w-5 h-5" />
            <span>Staff Invitations</span>
          </CardTitle>
          <CardDescription>
            Add staff members who will receive email invitations to join the platform
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Add Staff Form */}
          <div className="p-4 border rounded-lg bg-muted/30">
            <h4 className="font-medium mb-4">Add New Staff Member</h4>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="staff-name">Full Name *</Label>
                <Input
                  id="staff-name"
                  value={currentStaffMember.name}
                  onChange={(e) => setCurrentStaffMember({ ...currentStaffMember, name: e.target.value })}
                  placeholder="John Smith"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="staff-email">Email Address *</Label>
                <Input
                  id="staff-email"
                  type="email"
                  value={currentStaffMember.email}
                  onChange={(e) => setCurrentStaffMember({ ...currentStaffMember, email: e.target.value })}
                  placeholder="john@business.com"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="staff-role">Role *</Label>
                <Select 
                  value={currentStaffMember.role} 
                  onValueChange={(value) => setCurrentStaffMember({ ...currentStaffMember, role: value as any })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="employee">Employee</SelectItem>
                    <SelectItem value="manager">Manager</SelectItem>
                    <SelectItem value="business-admin">Business Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button 
              onClick={addStaffMember}
              disabled={!currentStaffMember.name || !currentStaffMember.email}
              className="mt-4"
              size="sm"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Staff Member
            </Button>
          </div>

          {/* Staff List */}
          <div>
            <h4 className="font-medium mb-4">Staff Members to Invite ({staffMembers.length})</h4>
            {staffMembers.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No staff members added yet. Add at least one staff member to continue.
              </p>
            ) : (
              <div className="space-y-3">
                {staffMembers.map((staff, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{staff.name}</p>
                      <p className="text-sm text-muted-foreground">{staff.email}</p>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className="text-sm bg-blue-100 text-blue-800 px-2 py-1 rounded capitalize">
                        {staff.role.replace('-', ' ')}
                      </span>
                      <Button 
                        onClick={() => removeStaffMember(index)} 
                        variant="ghost" 
                        size="sm"
                        className="text-red-600 hover:text-red-700"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-between">
        <Button variant="outline" onClick={() => setCurrentStep('zones')}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <Button 
          onClick={() => setCurrentStep('review')}
          className="bg-green-600 hover:bg-green-700"
        >
          Review & Create Business
        </Button>
      </div>
    </div>
  );

  const renderReview = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Review & Confirm</CardTitle>
          <CardDescription>
            Please review all information before creating the business
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Business Summary */}
          <div>
            <h4 className="font-medium mb-3">Business Information</h4>
            <div className="grid md:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">Name:</span> {businessData.name}
              </div>
              <div>
                <span className="text-muted-foreground">Type:</span> {businessData.businessType}
              </div>
              <div className="md:col-span-2">
                <span className="text-muted-foreground">Address:</span> {businessData.address}
              </div>
              <div>
                <span className="text-muted-foreground">Email:</span> {businessData.contactEmail}
              </div>
              <div>
                <span className="text-muted-foreground">Phone:</span> {businessData.contactPhone}
              </div>
              <div>
                <span className="text-muted-foreground">Subscription:</span> Level {businessData.subscriptionTier?.slice(-1)}
              </div>
              <div>
                <span className="text-muted-foreground">Employee Count:</span> {businessData.employeeCount}
              </div>
            </div>
          </div>

          <Separator />

          {/* Zones Summary */}
          <div>
            <h4 className="font-medium mb-3">HACCP Zones ({selectedZones.length + customZones.filter(z => z.name.trim()).length})</h4>
            <div className="space-y-2">
              {selectedZones.map(zone => (
                <div key={zone} className="text-sm bg-blue-50 px-3 py-2 rounded">
                  {zone} (Standard)
                </div>
              ))}
              {customZones.filter(z => z.name.trim()).map((zone, index) => (
                <div key={index} className="text-sm bg-green-50 px-3 py-2 rounded">
                  {zone.name} (Custom)
                </div>
              ))}
            </div>
          </div>

          <Separator />

          {/* Staff Summary */}
          <div>
            <h4 className="font-medium mb-3">Staff Invitations ({staffMembers.length})</h4>
            <div className="space-y-2">
              {staffMembers.map((staff, index) => (
                <div key={index} className="text-sm flex justify-between items-center bg-gray-50 px-3 py-2 rounded">
                  <span>{staff.name} ({staff.email})</span>
                  <span className="capitalize text-blue-600">{staff.role.replace('-', ' ')}</span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-between">
        <Button variant="outline" onClick={() => setCurrentStep('staff')}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <Button 
          onClick={handleBusinessSubmit}
          className="bg-green-600 hover:bg-green-700"
        >
          <CheckCircle className="w-4 h-4 mr-2" />
          Create Business & Send Invitations
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="mb-2">Onboard New Business</h1>
          <p className="text-muted-foreground">
            Set up a new business with custom HACCP zones and staff invitations
          </p>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center space-x-4">
            {[
              { key: 'business', label: 'Business Details' },
              { key: 'zones', label: 'HACCP Zones' },
              { key: 'staff', label: 'Staff Invitations' },
              { key: 'review', label: 'Review & Create' }
            ].map((step, index) => (
              <div key={step.key} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  currentStep === step.key 
                    ? 'bg-green-600 text-white' 
                    : ['business', 'zones', 'staff'].indexOf(currentStep) > ['business', 'zones', 'staff'].indexOf(step.key as any)
                      ? 'bg-green-100 text-green-600'
                      : 'bg-gray-200 text-gray-600'
                }`}>
                  {index + 1}
                </div>
                <span className={`ml-2 text-sm ${
                  currentStep === step.key ? 'font-medium' : 'text-muted-foreground'
                }`}>
                  {step.label}
                </span>
                {index < 3 && <div className="w-8 h-px bg-gray-300 mx-4" />}
              </div>
            ))}
          </div>
        </div>

        {/* Step Content */}
        {currentStep === 'business' && renderBusinessDetails()}
        {currentStep === 'zones' && renderZoneConfiguration()}
        {currentStep === 'staff' && renderStaffInvitations()}
        {currentStep === 'review' && renderReview()}
      </div>
    </div>
  );
}