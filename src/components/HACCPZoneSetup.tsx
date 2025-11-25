import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Textarea } from "./ui/textarea";
import { Badge } from "./ui/badge";
import { 
  Plus, 
  Trash2, 
  Edit3, 
  MapPin, 
  Thermometer, 
  Snowflake, 
  Refrigerator,
  CheckCircle2,
  AlertTriangle,
  Building2,
  Settings,
  X,
  Save,
  RefreshCw
} from 'lucide-react';

interface HACCPZone {
  id: string;
  businessId: string;
  name: string;
  description?: string;
  equipmentTypes: ('fridge' | 'freezer' | 'prep-area' | 'storage' | 'dishwasher' | 'cooking-station')[];
  isCustom: boolean;
  temperatureRange?: {
    min: number;
    max: number;
  };
  isActive: boolean;
  createdAt: string;
}

interface Equipment {
  id: string;
  zoneId: string;
  name: string;
  type: 'fridge' | 'freezer' | 'prep-area' | 'storage' | 'dishwasher' | 'cooking-station';
  targetTemperature?: number;
  temperatureRange: {
    min: number;
    max: number;
  };
  isActive: boolean;
  lastMaintenance?: string;
  notes?: string;
}

interface Business {
  id: string;
  name: string;
  type: string;
}

interface HACCPZoneSetupProps {
  user: {
    id: string;
    businessId?: string;
    role: string;
  };
  business?: Business;
  onBack?: () => void;
}

const DEFAULT_ZONES = [
  {
    name: 'Kitchen Prep Area',
    description: 'Main food preparation zone',
    equipmentTypes: ['prep-area', 'fridge'],
    temperatureRange: { min: 2, max: 8 }
  },
  {
    name: 'Cold Storage',
    description: 'Refrigerated storage area',
    equipmentTypes: ['fridge', 'freezer'],
    temperatureRange: { min: -18, max: 5 }
  },
  {
    name: 'Dry Storage',
    description: 'Non-refrigerated storage',
    equipmentTypes: ['storage'],
    temperatureRange: { min: 10, max: 25 }
  },
  {
    name: 'Dishwashing Area',
    description: 'Cleaning and sanitization zone',
    equipmentTypes: ['dishwasher'],
    temperatureRange: { min: 60, max: 85 }
  }
];

const EQUIPMENT_TYPES = {
  'fridge': {
    label: 'Refrigerator',
    icon: Refrigerator,
    defaultTemp: 4,
    range: { min: 0, max: 8 },
    color: 'blue'
  },
  'freezer': {
    label: 'Freezer',
    icon: Snowflake,
    defaultTemp: -18,
    range: { min: -25, max: -15 },
    color: 'cyan'
  },
  'prep-area': {
    label: 'Prep Area',
    icon: Settings,
    defaultTemp: 18,
    range: { min: 16, max: 22 },
    color: 'green'
  },
  'storage': {
    label: 'Storage Area',
    icon: Building2,
    defaultTemp: 20,
    range: { min: 10, max: 25 },
    color: 'yellow'
  },
  'dishwasher': {
    label: 'Dishwasher',
    icon: Thermometer,
    defaultTemp: 75,
    range: { min: 60, max: 85 },
    color: 'red'
  },
  'cooking-station': {
    label: 'Cooking Station',
    icon: Thermometer,
    defaultTemp: 75,
    range: { min: 60, max: 100 },
    color: 'orange'
  }
};

export function HACCPZoneSetup({ user, business, onBack }: HACCPZoneSetupProps) {
  const [activeTab, setActiveTab] = useState('zones');
  const [zones, setZones] = useState<HACCPZone[]>([]);
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isZoneDialogOpen, setIsZoneDialogOpen] = useState(false);
  const [isEquipmentDialogOpen, setIsEquipmentDialogOpen] = useState(false);
  const [editingZone, setEditingZone] = useState<HACCPZone | null>(null);
  const [editingEquipment, setEditingEquipment] = useState<Equipment | null>(null);

  const [newZone, setNewZone] = useState({
    name: '',
    description: '',
    equipmentTypes: [] as string[],
    temperatureMin: 0,
    temperatureMax: 8
  });

  const [newEquipment, setNewEquipment] = useState({
    name: '',
    type: 'fridge' as keyof typeof EQUIPMENT_TYPES,
    zoneId: '',
    targetTemperature: 4,
    temperatureMin: 0,
    temperatureMax: 8,
    notes: ''
  });

  useEffect(() => {
    loadZonesAndEquipment();
  }, []);

  const loadZonesAndEquipment = async () => {
    if (!user.businessId) return;
    
    setIsLoading(true);
    try {
      // Simulate loading zones and equipment - in real app this would be API calls
      // For now, we'll use localStorage to persist data
      const savedZones = localStorage.getItem(`haccp_zones_${user.businessId}`);
      const savedEquipment = localStorage.getItem(`haccp_equipment_${user.businessId}`);
      
      if (savedZones) {
        setZones(JSON.parse(savedZones));
      }
      
      if (savedEquipment) {
        setEquipment(JSON.parse(savedEquipment));
      }
      
      setSuccess('HACCP zones and equipment loaded successfully');
      setTimeout(() => setSuccess(null), 3000);
    } catch (error) {
      console.error('Error loading zones:', error);
      setError('Failed to load HACCP zones and equipment');
    } finally {
      setIsLoading(false);
    }
  };

  const saveZone = async () => {
    if (!user.businessId) return;
    
    try {
      const zone: HACCPZone = {
        id: editingZone?.id || Date.now().toString(),
        businessId: user.businessId,
        name: newZone.name,
        description: newZone.description,
        equipmentTypes: newZone.equipmentTypes as any[],
        isCustom: true,
        temperatureRange: {
          min: newZone.temperatureMin,
          max: newZone.temperatureMax
        },
        isActive: true,
        createdAt: editingZone?.createdAt || new Date().toISOString()
      };

      let updatedZones;
      if (editingZone) {
        updatedZones = zones.map(z => z.id === editingZone.id ? zone : z);
      } else {
        updatedZones = [...zones, zone];
      }

      setZones(updatedZones);
      localStorage.setItem(`haccp_zones_${user.businessId}`, JSON.stringify(updatedZones));
      
      setSuccess(`Zone "${zone.name}" ${editingZone ? 'updated' : 'created'} successfully`);
      resetZoneForm();
      setIsZoneDialogOpen(false);
      setTimeout(() => setSuccess(null), 3000);
    } catch (error) {
      setError('Failed to save zone');
    }
  };

  const saveEquipment = async () => {
    if (!user.businessId) return;
    
    try {
      const equipmentItem: Equipment = {
        id: editingEquipment?.id || Date.now().toString(),
        zoneId: newEquipment.zoneId,
        name: newEquipment.name,
        type: newEquipment.type,
        targetTemperature: newEquipment.targetTemperature,
        temperatureRange: {
          min: newEquipment.temperatureMin,
          max: newEquipment.temperatureMax
        },
        isActive: true,
        notes: newEquipment.notes
      };

      let updatedEquipment;
      if (editingEquipment) {
        updatedEquipment = equipment.map(e => e.id === editingEquipment.id ? equipmentItem : e);
      } else {
        updatedEquipment = [...equipment, equipmentItem];
      }

      setEquipment(updatedEquipment);
      localStorage.setItem(`haccp_equipment_${user.businessId}`, JSON.stringify(updatedEquipment));
      
      setSuccess(`Equipment "${equipmentItem.name}" ${editingEquipment ? 'updated' : 'added'} successfully`);
      resetEquipmentForm();
      setIsEquipmentDialogOpen(false);
      setTimeout(() => setSuccess(null), 3000);
    } catch (error) {
      setError('Failed to save equipment');
    }
  };

  const deleteZone = async (zoneId: string) => {
    if (!user.businessId) return;
    
    try {
      const updatedZones = zones.filter(z => z.id !== zoneId);
      const updatedEquipment = equipment.filter(e => e.zoneId !== zoneId);
      
      setZones(updatedZones);
      setEquipment(updatedEquipment);
      
      localStorage.setItem(`haccp_zones_${user.businessId}`, JSON.stringify(updatedZones));
      localStorage.setItem(`haccp_equipment_${user.businessId}`, JSON.stringify(updatedEquipment));
      
      setSuccess('Zone and associated equipment deleted successfully');
      setTimeout(() => setSuccess(null), 3000);
    } catch (error) {
      setError('Failed to delete zone');
    }
  };

  const deleteEquipment = async (equipmentId: string) => {
    if (!user.businessId) return;
    
    try {
      const updatedEquipment = equipment.filter(e => e.id !== equipmentId);
      setEquipment(updatedEquipment);
      localStorage.setItem(`haccp_equipment_${user.businessId}`, JSON.stringify(updatedEquipment));
      
      setSuccess('Equipment deleted successfully');
      setTimeout(() => setSuccess(null), 3000);
    } catch (error) {
      setError('Failed to delete equipment');
    }
  };

  const createDefaultZones = async () => {
    if (!user.businessId) return;
    
    setIsLoading(true);
    try {
      const defaultZones: HACCPZone[] = DEFAULT_ZONES.map((zone, index) => ({
        id: `default_${Date.now()}_${index}`,
        businessId: user.businessId!,
        name: zone.name,
        description: zone.description,
        equipmentTypes: zone.equipmentTypes as any[],
        isCustom: false,
        temperatureRange: zone.temperatureRange,
        isActive: true,
        createdAt: new Date().toISOString()
      }));

      const updatedZones = [...zones, ...defaultZones];
      setZones(updatedZones);
      localStorage.setItem(`haccp_zones_${user.businessId}`, JSON.stringify(updatedZones));
      
      setSuccess(`${defaultZones.length} default HACCP zones created successfully`);
      setTimeout(() => setSuccess(null), 3000);
    } catch (error) {
      setError('Failed to create default zones');
    } finally {
      setIsLoading(false);
    }
  };

  const resetZoneForm = () => {
    setNewZone({
      name: '',
      description: '',
      equipmentTypes: [],
      temperatureMin: 0,
      temperatureMax: 8
    });
    setEditingZone(null);
  };

  const resetEquipmentForm = () => {
    setNewEquipment({
      name: '',
      type: 'fridge',
      zoneId: '',
      targetTemperature: 4,
      temperatureMin: 0,
      temperatureMax: 8,
      notes: ''
    });
    setEditingEquipment(null);
  };

  const startEditZone = (zone: HACCPZone) => {
    setEditingZone(zone);
    setNewZone({
      name: zone.name,
      description: zone.description || '',
      equipmentTypes: zone.equipmentTypes,
      temperatureMin: zone.temperatureRange?.min || 0,
      temperatureMax: zone.temperatureRange?.max || 8
    });
    setIsZoneDialogOpen(true);
  };

  const startEditEquipment = (equipmentItem: Equipment) => {
    setEditingEquipment(equipmentItem);
    setNewEquipment({
      name: equipmentItem.name,
      type: equipmentItem.type,
      zoneId: equipmentItem.zoneId,
      targetTemperature: equipmentItem.targetTemperature || 4,
      temperatureMin: equipmentItem.temperatureRange.min,
      temperatureMax: equipmentItem.temperatureRange.max,
      notes: equipmentItem.notes || ''
    });
    setIsEquipmentDialogOpen(true);
  };

  return (
    <div className="container mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold flex items-center space-x-2">
            <MapPin className="h-6 w-6 text-green-600" />
            <span>HACCP Zone Setup</span>
          </h1>
          <p className="text-muted-foreground">
            Configure HACCP monitoring zones and equipment for {business?.name || 'your business'}
          </p>
        </div>
        {onBack && (
          <Button variant="outline" onClick={onBack}>
            Back to Admin
          </Button>
        )}
      </div>

      {/* Status Messages */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="h-4 w-4" />
            <span>{error}</span>
          </div>
          <Button variant="ghost" size="sm" onClick={() => setError(null)}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="h-4 w-4" />
            <span>{success}</span>
          </div>
          <Button variant="ghost" size="sm" onClick={() => setSuccess(null)}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="zones">HACCP Zones ({zones.length})</TabsTrigger>
          <TabsTrigger value="equipment">Equipment ({equipment.length})</TabsTrigger>
        </TabsList>

        {/* Zones Tab */}
        <TabsContent value="zones" className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-semibold">HACCP Monitoring Zones</h3>
              <p className="text-muted-foreground">
                Define areas that require temperature monitoring and compliance tracking
              </p>
            </div>
            <div className="flex space-x-2">
              {zones.length === 0 && (
                <Button 
                  variant="outline" 
                  onClick={createDefaultZones}
                  disabled={isLoading}
                >
                  <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                  Create Default Zones
                </Button>
              )}
              <Dialog open={isZoneDialogOpen} onOpenChange={(open) => {
                setIsZoneDialogOpen(open);
                if (!open) resetZoneForm();
              }}>
                <DialogTrigger asChild>
                  <Button className="bg-green-600 hover:bg-green-700">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Zone
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-lg">
                  <DialogHeader>
                    <DialogTitle>
                      {editingZone ? 'Edit HACCP Zone' : 'Create New HACCP Zone'}
                    </DialogTitle>
                    <DialogDescription>
                      Configure a new monitoring zone for HACCP compliance
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="zone-name">Zone Name *</Label>
                      <Input
                        id="zone-name"
                        value={newZone.name}
                        onChange={(e) => setNewZone({...newZone, name: e.target.value})}
                        placeholder="e.g., Kitchen Prep Area"
                      />
                    </div>

                    <div>
                      <Label htmlFor="zone-description">Description</Label>
                      <Textarea
                        id="zone-description"
                        value={newZone.description}
                        onChange={(e) => setNewZone({...newZone, description: e.target.value})}
                        placeholder="Describe the purpose and location of this zone"
                        rows={2}
                      />
                    </div>

                    <div>
                      <Label>Equipment Types</Label>
                      <div className="grid grid-cols-2 gap-2 mt-2">
                        {Object.entries(EQUIPMENT_TYPES).map(([type, config]) => {
                          const Icon = config.icon;
                          return (
                            <Button
                              key={type}
                              variant={newZone.equipmentTypes.includes(type) ? "default" : "outline"}
                              className="h-auto p-3 flex flex-col items-center space-y-1"
                              onClick={() => {
                                const types = newZone.equipmentTypes.includes(type)
                                  ? newZone.equipmentTypes.filter(t => t !== type)
                                  : [...newZone.equipmentTypes, type];
                                setNewZone({...newZone, equipmentTypes: types});
                              }}
                            >
                              <Icon className="h-4 w-4" />
                              <span className="text-xs">{config.label}</span>
                            </Button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="temp-min">Min Temperature (°C)</Label>
                        <Input
                          id="temp-min"
                          type="number"
                          value={newZone.temperatureMin}
                          onChange={(e) => setNewZone({...newZone, temperatureMin: parseFloat(e.target.value)})}
                        />
                      </div>
                      <div>
                        <Label htmlFor="temp-max">Max Temperature (°C)</Label>
                        <Input
                          id="temp-max"
                          type="number"
                          value={newZone.temperatureMax}
                          onChange={(e) => setNewZone({...newZone, temperatureMax: parseFloat(e.target.value)})}
                        />
                      </div>
                    </div>

                    <div className="flex justify-end space-x-2">
                      <Button variant="outline" onClick={() => setIsZoneDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button 
                        onClick={saveZone}
                        className="bg-green-600 hover:bg-green-700"
                        disabled={!newZone.name.trim()}
                      >
                        <Save className="h-4 w-4 mr-2" />
                        {editingZone ? 'Update Zone' : 'Create Zone'}
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {zones.length === 0 ? (
            <Card className="border-dashed border-2">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <MapPin className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No HACCP Zones Configured</h3>
                <p className="text-muted-foreground text-center mb-4">
                  Create monitoring zones to track temperature compliance across your business
                </p>
                <Button onClick={createDefaultZones} disabled={isLoading}>
                  <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                  Quick Setup with Default Zones
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {zones.map((zone) => (
                <Card key={zone.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="flex items-center space-x-2">
                          <MapPin className="h-5 w-5 text-green-600" />
                          <span>{zone.name}</span>
                          {!zone.isCustom && (
                            <Badge variant="secondary">Default</Badge>
                          )}
                        </CardTitle>
                        {zone.description && (
                          <CardDescription>{zone.description}</CardDescription>
                        )}
                      </div>
                      <div className="flex space-x-2">
                        <Button variant="ghost" size="sm" onClick={() => startEditZone(zone)}>
                          <Edit3 className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => deleteZone(zone.id)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center space-x-4 text-sm">
                        <div className="flex items-center space-x-1">
                          <Thermometer className="h-4 w-4 text-blue-600" />
                          <span>
                            {zone.temperatureRange?.min}°C to {zone.temperatureRange?.max}°C
                          </span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <span className="text-muted-foreground">Equipment:</span>
                          <span>{equipment.filter(e => e.zoneId === zone.id).length} items</span>
                        </div>
                      </div>
                      
                      <div className="flex flex-wrap gap-1">
                        {zone.equipmentTypes.map((type) => {
                          const config = EQUIPMENT_TYPES[type as keyof typeof EQUIPMENT_TYPES];
                          if (!config) return null;
                          const Icon = config.icon;
                          return (
                            <Badge key={type} variant="outline" className="flex items-center space-x-1">
                              <Icon className="h-3 w-3" />
                              <span>{config.label}</span>
                            </Badge>
                          );
                        })}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Equipment Tab */}
        <TabsContent value="equipment" className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-semibold">HACCP Equipment</h3>
              <p className="text-muted-foreground">
                Configure specific equipment items for temperature monitoring
              </p>
            </div>
            <Dialog open={isEquipmentDialogOpen} onOpenChange={(open) => {
              setIsEquipmentDialogOpen(open);
              if (!open) resetEquipmentForm();
            }}>
              <DialogTrigger asChild>
                <Button className="bg-green-600 hover:bg-green-700" disabled={zones.length === 0}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Equipment
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                  <DialogTitle>
                    {editingEquipment ? 'Edit Equipment' : 'Add New Equipment'}
                  </DialogTitle>
                  <DialogDescription>
                    Configure equipment for HACCP temperature monitoring
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="equipment-name">Equipment Name *</Label>
                    <Input
                      id="equipment-name"
                      value={newEquipment.name}
                      onChange={(e) => setNewEquipment({...newEquipment, name: e.target.value})}
                      placeholder="e.g., Main Prep Fridge #1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="equipment-zone">HACCP Zone *</Label>
                    <Select 
                      value={newEquipment.zoneId} 
                      onValueChange={(value) => setNewEquipment({...newEquipment, zoneId: value})}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a zone" />
                      </SelectTrigger>
                      <SelectContent>
                        {zones.map((zone) => (
                          <SelectItem key={zone.id} value={zone.id}>
                            {zone.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="equipment-type">Equipment Type *</Label>
                    <Select 
                      value={newEquipment.type} 
                      onValueChange={(value: keyof typeof EQUIPMENT_TYPES) => {
                        const config = EQUIPMENT_TYPES[value];
                        setNewEquipment({
                          ...newEquipment, 
                          type: value,
                          targetTemperature: config.defaultTemp,
                          temperatureMin: config.range.min,
                          temperatureMax: config.range.max
                        });
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(EQUIPMENT_TYPES).map(([type, config]) => {
                          const Icon = config.icon;
                          return (
                            <SelectItem key={type} value={type}>
                              <div className="flex items-center space-x-2">
                                <Icon className="h-4 w-4" />
                                <span>{config.label}</span>
                              </div>
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="target-temp">Target (°C)</Label>
                      <Input
                        id="target-temp"
                        type="number"
                        value={newEquipment.targetTemperature}
                        onChange={(e) => setNewEquipment({...newEquipment, targetTemperature: parseFloat(e.target.value)})}
                      />
                    </div>
                    <div>
                      <Label htmlFor="equipment-temp-min">Min (°C)</Label>
                      <Input
                        id="equipment-temp-min"
                        type="number"
                        value={newEquipment.temperatureMin}
                        onChange={(e) => setNewEquipment({...newEquipment, temperatureMin: parseFloat(e.target.value)})}
                      />
                    </div>
                    <div>
                      <Label htmlFor="equipment-temp-max">Max (°C)</Label>
                      <Input
                        id="equipment-temp-max"
                        type="number"
                        value={newEquipment.temperatureMax}
                        onChange={(e) => setNewEquipment({...newEquipment, temperatureMax: parseFloat(e.target.value)})}
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="equipment-notes">Notes</Label>
                    <Textarea
                      id="equipment-notes"
                      value={newEquipment.notes}
                      onChange={(e) => setNewEquipment({...newEquipment, notes: e.target.value})}
                      placeholder="Additional notes about this equipment"
                      rows={2}
                    />
                  </div>

                  <div className="flex justify-end space-x-2">
                    <Button variant="outline" onClick={() => setIsEquipmentDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button 
                      onClick={saveEquipment}
                      className="bg-green-600 hover:bg-green-700"
                      disabled={!newEquipment.name.trim() || !newEquipment.zoneId}
                    >
                      <Save className="h-4 w-4 mr-2" />
                      {editingEquipment ? 'Update Equipment' : 'Add Equipment'}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {zones.length === 0 ? (
            <Card className="border-dashed border-2">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <AlertTriangle className="h-12 w-12 text-orange-500 mb-4" />
                <h3 className="text-lg font-semibold mb-2">No HACCP Zones Available</h3>
                <p className="text-muted-foreground text-center mb-4">
                  You need to create HACCP zones before adding equipment
                </p>
                <Button onClick={() => setActiveTab('zones')}>
                  <MapPin className="h-4 w-4 mr-2" />
                  Create Zones First
                </Button>
              </CardContent>
            </Card>
          ) : equipment.length === 0 ? (
            <Card className="border-dashed border-2">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Thermometer className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Equipment Configured</h3>
                <p className="text-muted-foreground text-center mb-4">
                  Add equipment items to start monitoring temperatures in your HACCP zones
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {equipment.map((item) => {
                const zone = zones.find(z => z.id === item.zoneId);
                const config = EQUIPMENT_TYPES[item.type];
                const Icon = config?.icon || Thermometer;
                
                return (
                  <Card key={item.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="pt-6">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <Icon className="h-5 w-5 text-blue-600" />
                            <h4 className="font-semibold">{item.name}</h4>
                            <Badge variant="outline">{config?.label}</Badge>
                          </div>
                          
                          <div className="space-y-1 text-sm text-muted-foreground">
                            <div className="flex items-center space-x-4">
                              <span>Zone: {zone?.name}</span>
                              <span>Target: {item.targetTemperature}°C</span>
                              <span>Range: {item.temperatureRange.min}°C to {item.temperatureRange.max}°C</span>
                            </div>
                            {item.notes && (
                              <p className="mt-2">{item.notes}</p>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex space-x-2">
                          <Button variant="ghost" size="sm" onClick={() => startEditEquipment(item)}>
                            <Edit3 className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => deleteEquipment(item.id)}
                            className="text-red-600 hover:text-red-800"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}