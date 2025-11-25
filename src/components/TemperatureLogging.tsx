import React, { useState } from 'react';
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Textarea } from "./ui/textarea";
import { ArrowLeft, Thermometer, AlertTriangle, CheckCircle, RotateCcw, Bell, Calendar, Plus } from "lucide-react";
import { Alert, AlertDescription } from "./ui/alert";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { TemperatureSlider } from "./TemperatureSlider";
import { notificationService } from "./SimpleNotification";

interface User {
  id: string;
  name: string;
  email: string;
  role: 'employee' | 'manager' | 'admin';
}

interface TemperatureLog {
  id: string;
  userId: string;
  userName: string;
  date: Date;
  zone: string;
  equipmentType: string;
  temperature: number;
  isCompliant: boolean;
  action?: 'rerecord' | 'notify_manager' | 'none';
  notes?: string;
}

interface EquipmentType {
  id: string;
  name: string;
  displayName: string;
  minTemp: number;
  maxTemp: number;
  safeMin: number;
  safeMax: number;
}

interface TemperatureLoggingProps {
  user: User;
  temperatureLogs: TemperatureLog[];
  onLogTemperature: (log: Omit<TemperatureLog, 'id' | 'userId' | 'userName'>) => void;
  onBack: () => void;
}

const DEFAULT_HACCP_ZONES = [
  'Cold Storage Area',
  'Kitchen Prep Area',
  'Hot Food Display',
  'Walk-in Freezer',
  'Walk-in Refrigerator',
  'Beverage Cooler',
  'Salad Bar',
  'Dessert Cooler',
  'Meat Storage',
  'Dairy Storage',
  'Frozen Storage',
  'Receiving Area'
];

const DEFAULT_EQUIPMENT_TYPES: EquipmentType[] = [
  {
    id: 'fridge',
    name: 'fridge',
    displayName: 'Fridge/Refrigerator (0°C to 5°C)',
    minTemp: -5,
    maxTemp: 10,
    safeMin: 0,
    safeMax: 5
  },
  {
    id: 'freezer',
    name: 'freezer',
    displayName: 'Freezer (-25°C to -18°C)',
    minTemp: -30,
    maxTemp: -15,
    safeMin: -25,
    safeMax: -18
  }
];

export function TemperatureLogging({ user, temperatureLogs, onLogTemperature, onBack }: TemperatureLoggingProps) {
  const [selectedZone, setSelectedZone] = useState<string>('');
  const [equipmentType, setEquipmentType] = useState<string>('');
  const [temperature, setTemperature] = useState<number>(0);
  const [notes, setNotes] = useState<string>('');
  const [showValidation, setShowValidation] = useState<boolean>(false);
  const [currentAction, setCurrentAction] = useState<'rerecord' | 'notify_manager' | 'none'>('none');
  
  // State for custom zones and equipment
  const [customZones, setCustomZones] = useState<string[]>([]);
  const [customEquipmentTypes, setCustomEquipmentTypes] = useState<EquipmentType[]>([]);
  
  // Dialog states
  const [showAddZoneDialog, setShowAddZoneDialog] = useState(false);
  const [showAddEquipmentDialog, setShowAddEquipmentDialog] = useState(false);
  const [newZoneName, setNewZoneName] = useState('');
  const [newEquipmentName, setNewEquipmentName] = useState('');
  const [newEquipmentDisplayName, setNewEquipmentDisplayName] = useState('');
  const [newEquipmentMinTemp, setNewEquipmentMinTemp] = useState(-30);
  const [newEquipmentMaxTemp, setNewEquipmentMaxTemp] = useState(10);
  const [newEquipmentSafeMin, setNewEquipmentSafeMin] = useState(0);
  const [newEquipmentSafeMax, setNewEquipmentSafeMax] = useState(5);

  // Get today's logs
  const today = new Date();
  const todayLogs = temperatureLogs.filter(log => {
    const logDate = new Date(log.date);
    return logDate.toDateString() === today.toDateString();
  });

  // Combine default and custom zones/equipment
  const allZones = [...DEFAULT_HACCP_ZONES, ...customZones];
  const allEquipmentTypes = [...DEFAULT_EQUIPMENT_TYPES, ...customEquipmentTypes];

  const getEquipmentTypeData = (typeId: string): EquipmentType | null => {
    return allEquipmentTypes.find(eq => eq.id === typeId || eq.name === typeId) || null;
  };

  const isCompliant = (temp: number, typeId: string): boolean => {
    const equipmentData = getEquipmentTypeData(typeId);
    if (!equipmentData) return false;
    return temp >= equipmentData.safeMin && temp <= equipmentData.safeMax;
  };

  const getTemperatureRange = () => {
    if (!equipmentType) return { min: -30, max: 10, safe: [0, 5] };
    const equipmentData = getEquipmentTypeData(equipmentType);
    if (!equipmentData) return { min: -30, max: 10, safe: [0, 5] };
    return {
      min: equipmentData.minTemp,
      max: equipmentData.maxTemp,
      safe: [equipmentData.safeMin, equipmentData.safeMax]
    };
  };

  const handleTemperatureChange = (newTemp: number) => {
    setTemperature(newTemp);
    if (equipmentType) {
      setShowValidation(true);
    }
  };

  const handleAddZone = () => {
    if (newZoneName.trim() && !allZones.includes(newZoneName.trim())) {
      setCustomZones(prev => [...prev, newZoneName.trim()]);
      setSelectedZone(newZoneName.trim()); // Auto-select the new zone
      setNewZoneName('');
      setShowAddZoneDialog(false);
      notificationService.success(`Added new HACCP zone: ${newZoneName.trim()}`);
    }
  };

  const handleAddEquipment = () => {
    if (newEquipmentName.trim() && newEquipmentDisplayName.trim()) {
      const newEquipment: EquipmentType = {
        id: newEquipmentName.trim().toLowerCase().replace(/\s+/g, '-'),
        name: newEquipmentName.trim().toLowerCase().replace(/\s+/g, '-'),
        displayName: newEquipmentDisplayName.trim(),
        minTemp: newEquipmentMinTemp,
        maxTemp: newEquipmentMaxTemp,
        safeMin: newEquipmentSafeMin,
        safeMax: newEquipmentSafeMax
      };
      
      // Check if equipment doesn't already exist
      if (!allEquipmentTypes.find(eq => eq.id === newEquipment.id)) {
        setCustomEquipmentTypes(prev => [...prev, newEquipment]);
        setEquipmentType(newEquipment.id); // Auto-select the new equipment
        setNewEquipmentName('');
        setNewEquipmentDisplayName('');
        setNewEquipmentMinTemp(-30);
        setNewEquipmentMaxTemp(10);
        setNewEquipmentSafeMin(0);
        setNewEquipmentSafeMax(5);
        setShowAddEquipmentDialog(false);
        notificationService.success(`Added new equipment type: ${newEquipmentDisplayName.trim()}`);
      }
    }
  };

  const handleSubmit = () => {
    if (!selectedZone || !equipmentType) return;

    const compliant = isCompliant(temperature, equipmentType);
    
    const log: Omit<TemperatureLog, 'id' | 'userId' | 'userName'> = {
      date: new Date(),
      zone: selectedZone,
      equipmentType,
      temperature,
      isCompliant: compliant,
      action: compliant ? 'none' : currentAction,
      notes: notes || undefined
    };

    onLogTemperature(log);
    
    // Reset form
    setSelectedZone('');
    setEquipmentType('');
    setTemperature(0);
    setNotes('');
    setShowValidation(false);
    setCurrentAction('none');
  };

  const handleNonCompliantAction = (action: 'rerecord' | 'notify_manager') => {
    setCurrentAction(action);
    if (action === 'rerecord') {
      setShowValidation(false);
      setTemperature(0);
    }
  };

  const range = getTemperatureRange();
  const isCurrentlyCompliant = equipmentType && isCompliant(temperature, equipmentType);
  const canSubmit = selectedZone && equipmentType && showValidation && (isCurrentlyCompliant || currentAction !== 'none');
  const selectedEquipmentData = equipmentType ? getEquipmentTypeData(equipmentType) : null;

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
            Back to Dashboard
          </Button>
          <h1 className="mb-2">Temperature Logging</h1>
          <p className="text-muted-foreground">
            Record HACCP temperature checks for compliance monitoring
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Temperature Logging Form */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Thermometer className="w-5 h-5" />
                  <span>New Temperature Check</span>
                </CardTitle>
                <CardDescription>
                  Select the HACCP zone and equipment, then record the temperature
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Zone Selection */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">HACCP Zone</label>
                    <Dialog open={showAddZoneDialog} onOpenChange={setShowAddZoneDialog}>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm" className="text-xs">
                          <Plus className="w-3 h-3 mr-1" />
                          Add Zone
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Add New HACCP Zone</DialogTitle>
                          <DialogDescription>
                            Create a new monitoring zone for your HACCP system.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <Label htmlFor="zone-name">Zone Name</Label>
                            <Input
                              id="zone-name"
                              value={newZoneName}
                              onChange={(e) => setNewZoneName(e.target.value)}
                              placeholder="Enter zone name (e.g., Bakery Section)"
                            />
                          </div>
                        </div>
                        <DialogFooter>
                          <Button variant="outline" onClick={() => setShowAddZoneDialog(false)}>
                            Cancel
                          </Button>
                          <Button 
                            onClick={handleAddZone}
                            disabled={!newZoneName.trim() || allZones.includes(newZoneName.trim())}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            Add Zone
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>
                  <Select value={selectedZone} onValueChange={setSelectedZone}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a zone to monitor" />
                    </SelectTrigger>
                    <SelectContent>
                      {allZones.map((zone) => (
                        <SelectItem key={zone} value={zone}>
                          {zone}
                          {customZones.includes(zone) && ' (Custom)'}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Equipment Type */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">Equipment Type</label>
                    <Dialog open={showAddEquipmentDialog} onOpenChange={setShowAddEquipmentDialog}>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm" className="text-xs">
                          <Plus className="w-3 h-3 mr-1" />
                          Add Equipment
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-md">
                        <DialogHeader>
                          <DialogTitle>Add New Equipment Type</DialogTitle>
                          <DialogDescription>
                            Create a new equipment type with custom temperature ranges.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <Label htmlFor="equipment-name">Equipment Name</Label>
                            <Input
                              id="equipment-name"
                              value={newEquipmentName}
                              onChange={(e) => setNewEquipmentName(e.target.value)}
                              placeholder="e.g., Wine Cooler"
                            />
                          </div>
                          <div>
                            <Label htmlFor="equipment-display">Display Name</Label>
                            <Input
                              id="equipment-display"
                              value={newEquipmentDisplayName}
                              onChange={(e) => setNewEquipmentDisplayName(e.target.value)}
                              placeholder="e.g., Wine Cooler (10°C to 15°C)"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <Label htmlFor="safe-min">Safe Min (°C)</Label>
                              <Input
                                id="safe-min"
                                type="number"
                                value={newEquipmentSafeMin}
                                onChange={(e) => setNewEquipmentSafeMin(Number(e.target.value))}
                              />
                            </div>
                            <div>
                              <Label htmlFor="safe-max">Safe Max (°C)</Label>
                              <Input
                                id="safe-max"
                                type="number"
                                value={newEquipmentSafeMax}
                                onChange={(e) => setNewEquipmentSafeMax(Number(e.target.value))}
                              />
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <Label htmlFor="slider-min">Slider Min (°C)</Label>
                              <Input
                                id="slider-min"
                                type="number"
                                value={newEquipmentMinTemp}
                                onChange={(e) => setNewEquipmentMinTemp(Number(e.target.value))}
                              />
                            </div>
                            <div>
                              <Label htmlFor="slider-max">Slider Max (°C)</Label>
                              <Input
                                id="slider-max"
                                type="number"
                                value={newEquipmentMaxTemp}
                                onChange={(e) => setNewEquipmentMaxTemp(Number(e.target.value))}
                              />
                            </div>
                          </div>
                        </div>
                        <DialogFooter>
                          <Button variant="outline" onClick={() => setShowAddEquipmentDialog(false)}>
                            Cancel
                          </Button>
                          <Button 
                            onClick={handleAddEquipment}
                            disabled={!newEquipmentName.trim() || !newEquipmentDisplayName.trim()}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            Add Equipment
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>
                  <Select value={equipmentType} onValueChange={setEquipmentType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select equipment type" />
                    </SelectTrigger>
                    <SelectContent>
                      {allEquipmentTypes.map((equipment) => (
                        <SelectItem key={equipment.id} value={equipment.id}>
                          {equipment.displayName}
                          {customEquipmentTypes.includes(equipment) && ' (Custom)'}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Temperature Input */}
                {equipmentType && (
                  <div className="space-y-4">
                    <label className="text-sm font-medium">Temperature (°C)</label>
                    
                    {/* Enhanced Temperature Slider */}
                    <div className="py-8">
                      <TemperatureSlider
                        value={temperature}
                        min={range.min}
                        max={range.max}
                        onChange={handleTemperatureChange}
                        isCompliant={isCurrentlyCompliant || false}
                      />
                      
                      {/* Safe Range Information */}
                      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                        <div className="text-center">
                          <div className="text-sm font-medium text-muted-foreground mb-2">
                            Safe Temperature Range
                          </div>
                          <div className="text-lg font-bold text-green-600">
                            {range.safe[0]}°C to {range.safe[1]}°C
                          </div>
                          <div className="text-xs text-muted-foreground mt-1">
                            {selectedEquipmentData?.displayName.split('(')[0]?.trim() || 'Equipment Temperature'}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Validation Alert */}
                {showValidation && equipmentType && (
                  <Alert className={isCurrentlyCompliant ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
                    <div className="flex items-center space-x-2">
                      {isCurrentlyCompliant ? (
                        <CheckCircle className="w-4 h-4 text-green-600" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-red-600" />
                      )}
                      <AlertDescription className={isCurrentlyCompliant ? 'text-green-800' : 'text-red-800'}>
                        {isCurrentlyCompliant
                          ? `Temperature is within safe range for ${selectedEquipmentData?.displayName.split('(')[0]?.trim() || equipmentType}.`
                          : `Temperature is outside safe range for ${selectedEquipmentData?.displayName.split('(')[0]?.trim() || equipmentType}. Action required.`
                        }
                      </AlertDescription>
                    </div>
                    
                    {!isCurrentlyCompliant && (
                      <div className="mt-4 flex space-x-3">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleNonCompliantAction('rerecord')}
                          className={currentAction === 'rerecord' ? 'bg-blue-50 border-blue-300' : ''}
                        >
                          <RotateCcw className="w-4 h-4 mr-2" />
                          Re-record Temperature
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleNonCompliantAction('notify_manager')}
                          className={currentAction === 'notify_manager' ? 'bg-orange-50 border-orange-300' : ''}
                        >
                          <Bell className="w-4 h-4 mr-2" />
                          Notify Manager
                        </Button>
                      </div>
                    )}
                  </Alert>
                )}

                {/* Notes */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Notes (Optional)</label>
                  <Textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Add any additional notes about this temperature check..."
                    rows={3}
                  />
                </div>

                {/* Submit Button */}
                <Button 
                  onClick={handleSubmit}
                  disabled={!canSubmit}
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  <Thermometer className="w-4 h-4 mr-2" />
                  Log Temperature
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Today's Logs */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Calendar className="w-5 h-5" />
                  <span>Today's Temperature Logs</span>
                </CardTitle>
                <CardDescription>
                  {todayLogs.length} temperature checks recorded today
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {todayLogs.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">
                      No temperature logs recorded today
                    </p>
                  ) : (
                    todayLogs
                      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                      .map((log) => (
                        <div key={log.id} className="border rounded-lg p-4 space-y-2">
                          <div className="flex items-center justify-between">
                            <div>
                              <h4 className="font-medium">{log.zone}</h4>
                              <p className="text-sm text-muted-foreground capitalize">
                                {getEquipmentTypeData(log.equipmentType)?.displayName.split('(')[0]?.trim() || log.equipmentType} • {new Date(log.date).toLocaleTimeString()}
                              </p>
                            </div>
                            <div className="text-right">
                              <div className={`text-lg font-bold ${log.isCompliant ? 'text-green-600' : 'text-red-600'}`}>
                                {log.temperature.toFixed(1)}°C
                              </div>
                              <Badge 
                                variant={log.isCompliant ? 'default' : 'destructive'}
                                className={log.isCompliant ? 'bg-green-600' : ''}
                              >
                                {log.isCompliant ? 'Compliant' : 'Non-Compliant'}
                              </Badge>
                            </div>
                          </div>
                          
                          {!log.isCompliant && log.action && (
                            <div className="pt-2 border-t">
                              <p className="text-sm text-orange-600">
                                Action: {log.action === 'notify_manager' ? 'Manager Notified' : 'Re-recorded'}
                              </p>
                            </div>
                          )}
                          
                          {log.notes && (
                            <div className="pt-2 border-t">
                              <p className="text-sm text-muted-foreground">
                                <strong>Notes:</strong> {log.notes}
                              </p>
                            </div>
                          )}
                        </div>
                      ))
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card>
              <CardHeader>
                <CardTitle>Today's Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {todayLogs.filter(log => log.isCompliant).length}
                    </div>
                    <p className="text-sm text-muted-foreground">Compliant</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-red-600">
                      {todayLogs.filter(log => !log.isCompliant).length}
                    </div>
                    <p className="text-sm text-muted-foreground">Non-Compliant</p>
                  </div>
                </div>
                
                {todayLogs.length > 0 && (
                  <div className="mt-4 pt-4 border-t">
                    <div className="text-center">
                      <div className="text-lg font-bold">
                        {Math.round((todayLogs.filter(log => log.isCompliant).length / todayLogs.length) * 100)}%
                      </div>
                      <p className="text-sm text-muted-foreground">Compliance Rate</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}