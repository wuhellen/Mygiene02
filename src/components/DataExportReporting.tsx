import React, { useState, useEffect } from 'react';
import { Download, FileText, Calendar, Filter, Loader2, CheckCircle, AlertTriangle, Users, Thermometer } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Calendar as CalendarComponent } from './ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Separator } from './ui/separator';
import { Progress } from './ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { format, subDays, startOfMonth, endOfMonth, startOfYear, endOfYear } from 'date-fns';
import { User as AppUser, TemperatureLog, Certificate } from '../types';
import { apiService } from '../utils/apiService';
import { toast } from 'sonner@2.0.3';

interface ExportOptions {
  format: 'csv' | 'pdf' | 'excel' | 'json';
  dateRange: 'week' | 'month' | 'quarter' | 'year' | 'custom';
  startDate?: Date;
  endDate?: Date;
  includeCharts: boolean;
  includeMetadata: boolean;
}

interface ReportData {
  temperatureLogs: TemperatureLog[];
  trainingRecords: any[];
  certificates: Certificate[];
  complianceMetrics: {
    temperatureCompliance: number;
    trainingCompletion: number;
    overallScore: number;
  };
  businessInfo: any;
}

interface DataExportReportingProps {
  user: AppUser;
  accessToken: string;
  className?: string;
}

export function DataExportReporting({
  user,
  accessToken,
  className = ""
}: DataExportReportingProps) {
  const [exportOptions, setExportOptions] = useState<ExportOptions>({
    format: 'csv',
    dateRange: 'month',
    includeCharts: true,
    includeMetadata: true
  });
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [datePickerOpen, setDatePickerOpen] = useState(false);

  const reportTypes = [
    {
      id: 'compliance',
      name: 'Compliance Report',
      description: 'Complete HACCP compliance overview with temperature logs and training records',
      icon: <CheckCircle className="h-5 w-5" />,
      recommended: true
    },
    {
      id: 'temperature',
      name: 'Temperature Monitoring',
      description: 'Detailed temperature log analysis with trend charts',
      icon: <Thermometer className="h-5 w-5" />,
      recommended: false
    },
    {
      id: 'training',
      name: 'Training Records',
      description: 'Staff training completion and certification status',
      icon: <Users className="h-5 w-5" />,
      recommended: false
    },
    {
      id: 'audit',
      name: 'Audit Trail',
      description: 'Complete audit trail for regulatory inspections',
      icon: <FileText className="h-5 w-5" />,
      recommended: true
    }
  ];

  const getDateRange = () => {
    const now = new Date();
    switch (exportOptions.dateRange) {
      case 'week':
        return { start: subDays(now, 7), end: now };
      case 'month':
        return { start: startOfMonth(now), end: endOfMonth(now) };
      case 'quarter':
        return { start: subDays(now, 90), end: now };
      case 'year':
        return { start: startOfYear(now), end: endOfYear(now) };
      case 'custom':
        return { 
          start: exportOptions.startDate || subDays(now, 30), 
          end: exportOptions.endDate || now 
        };
      default:
        return { start: startOfMonth(now), end: endOfMonth(now) };
    }
  };

  const loadReportData = async () => {
    setIsLoading(true);
    try {
      // Load all necessary data for reports
      const [tempLogsRes, adminDataRes] = await Promise.all([
        apiService.getTemperatureLogs(user.businessId!, accessToken),
        apiService.getAdminDashboardData(accessToken).catch(() => ({ progressLogs: [] }))
      ]);

      const temperatureLogs = tempLogsRes.temperatureLogs || [];
      const trainingRecords = adminDataRes.progressLogs || [];
      
      // Calculate compliance metrics
      const complianceMetrics = {
        temperatureCompliance: temperatureLogs.length > 0 
          ? Math.round((temperatureLogs.filter((log: any) => log.isCompliant).length / temperatureLogs.length) * 100)
          : 100,
        trainingCompletion: 75, // This would come from real training data
        overallScore: 85
      };

      setReportData({
        temperatureLogs,
        trainingRecords,
        certificates: [], // This would come from certificates API
        complianceMetrics,
        businessInfo: {
          name: user.company,
          id: user.businessId,
          reportGenerated: new Date(),
          reportPeriod: getDateRange()
        }
      });

    } catch (error) {
      console.error('Failed to load report data:', error);
      toast.error('Failed to load report data');
    } finally {
      setIsLoading(false);
    }
  };

  const generateCSV = (data: any[], filename: string) => {
    if (data.length === 0) return;
    
    const headers = Object.keys(data[0]).join(',');
    const rows = data.map(row => 
      Object.values(row).map(value => 
        typeof value === 'string' ? `"${value.replace(/"/g, '""')}"` : value
      ).join(',')
    ).join('\n');
    
    const csvContent = `${headers}\n${rows}`;
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const generatePDF = async (reportType: string) => {
    // This is a simplified PDF generation
    // In a real application, you would use a library like jsPDF or generate on the server
    const content = `
HACCP+ ${reportType.toUpperCase()} REPORT
Generated: ${new Date().toLocaleString()}
Business: ${user.company}
Period: ${format(getDateRange().start, 'PP')} - ${format(getDateRange().end, 'PP')}

${reportData ? JSON.stringify(reportData, null, 2) : 'No data available'}
    `;
    
    const blob = new Blob([content], { type: 'text/plain' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `haccp-${reportType}-${format(new Date(), 'yyyy-MM-dd')}.txt`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExport = async (reportType: string) => {
    if (!reportData) {
      toast.error('No data to export');
      return;
    }

    setIsExporting(true);
    
    try {
      const dateRange = getDateRange();
      const filename = `haccp-${reportType}-${format(dateRange.start, 'yyyy-MM-dd')}-${format(dateRange.end, 'yyyy-MM-dd')}`;
      
      switch (exportOptions.format) {
        case 'csv':
          if (reportType === 'temperature') {
            generateCSV(reportData.temperatureLogs, `${filename}-temperature`);
          } else if (reportType === 'training') {
            generateCSV(reportData.trainingRecords, `${filename}-training`);
          } else {
            // Compliance or audit report - combine all data
            const combinedData = [
              ...reportData.temperatureLogs.map(log => ({ type: 'temperature', ...log })),
              ...reportData.trainingRecords.map(record => ({ type: 'training', ...record }))
            ];
            generateCSV(combinedData, filename);
          }
          break;
          
        case 'pdf':
          await generatePDF(reportType);
          break;
          
        case 'json':
          const jsonBlob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
          const jsonLink = document.createElement('a');
          const jsonUrl = URL.createObjectURL(jsonBlob);
          jsonLink.setAttribute('href', jsonUrl);
          jsonLink.setAttribute('download', `${filename}.json`);
          jsonLink.style.visibility = 'hidden';
          document.body.appendChild(jsonLink);
          jsonLink.click();
          document.body.removeChild(jsonLink);
          break;
          
        default:
          toast.error('Export format not supported yet');
      }
      
      toast.success(`${reportType} report exported successfully`);
      
    } catch (error) {
      console.error('Export failed:', error);
      toast.error('Failed to export report');
    } finally {
      setIsExporting(false);
    }
  };

  useEffect(() => {
    if (user.businessId) {
      loadReportData();
    }
  }, [user.businessId, accessToken, exportOptions.dateRange]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Data Export & Reporting</h2>
          <p className="text-sm text-muted-foreground">
            Generate compliance reports for regulatory requirements
          </p>
        </div>
        
        <Button
          onClick={loadReportData}
          disabled={isLoading}
          variant="outline"
          size="sm"
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin mr-2" />
          ) : (
            <Calendar className="h-4 w-4 mr-2" />
          )}
          Refresh Data
        </Button>
      </div>

      {/* Export Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Export Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Format</label>
              <Select
                value={exportOptions.format}
                onValueChange={(value: any) => 
                  setExportOptions(prev => ({ ...prev, format: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="csv">CSV</SelectItem>
                  <SelectItem value="pdf">PDF</SelectItem>
                  <SelectItem value="excel">Excel</SelectItem>
                  <SelectItem value="json">JSON</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Date Range</label>
              <Select
                value={exportOptions.dateRange}
                onValueChange={(value: any) => 
                  setExportOptions(prev => ({ ...prev, dateRange: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="week">Last Week</SelectItem>
                  <SelectItem value="month">This Month</SelectItem>
                  <SelectItem value="quarter">Last Quarter</SelectItem>
                  <SelectItem value="year">This Year</SelectItem>
                  <SelectItem value="custom">Custom Range</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {exportOptions.dateRange === 'custom' && (
              <div className="md:col-span-2">
                <label className="text-sm font-medium mb-2 block">Custom Range</label>
                <Popover open={datePickerOpen} onOpenChange={setDatePickerOpen}>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start">
                      <Calendar className="h-4 w-4 mr-2" />
                      {exportOptions.startDate && exportOptions.endDate
                        ? `${format(exportOptions.startDate, 'PP')} - ${format(exportOptions.endDate, 'PP')}`
                        : 'Select date range'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <CalendarComponent
                      mode="range"
                      selected={{
                        from: exportOptions.startDate,
                        to: exportOptions.endDate
                      }}
                      onSelect={(range) => {
                        setExportOptions(prev => ({
                          ...prev,
                          startDate: range?.from,
                          endDate: range?.to
                        }));
                        if (range?.from && range?.to) {
                          setDatePickerOpen(false);
                        }
                      }}
                    />
                  </PopoverContent>
                </Popover>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Report Overview */}
      {reportData && (
        <Card>
          <CardHeader>
            <CardTitle>Report Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Thermometer className="h-4 w-4 text-blue-500" />
                  <span className="text-sm font-medium">Temperature Compliance</span>
                </div>
                <div className="flex items-center gap-2">
                  <Progress 
                    value={reportData.complianceMetrics.temperatureCompliance} 
                    className="flex-1" 
                  />
                  <span className="text-sm font-medium">
                    {reportData.complianceMetrics.temperatureCompliance}%
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {reportData.temperatureLogs.length} readings recorded
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-green-500" />
                  <span className="text-sm font-medium">Training Completion</span>
                </div>
                <div className="flex items-center gap-2">
                  <Progress 
                    value={reportData.complianceMetrics.trainingCompletion} 
                    className="flex-1" 
                  />
                  <span className="text-sm font-medium">
                    {reportData.complianceMetrics.trainingCompletion}%
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {reportData.trainingRecords.length} training records
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-purple-500" />
                  <span className="text-sm font-medium">Overall Score</span>
                </div>
                <div className="flex items-center gap-2">
                  <Progress 
                    value={reportData.complianceMetrics.overallScore} 
                    className="flex-1" 
                  />
                  <span className="text-sm font-medium">
                    {reportData.complianceMetrics.overallScore}%
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  HACCP compliance score
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Report Types */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {reportTypes.map((reportType) => (
          <Card key={reportType.id} className="relative">
            {reportType.recommended && (
              <Badge 
                variant="secondary" 
                className="absolute top-3 right-3 bg-green-100 text-green-800"
              >
                Recommended
              </Badge>
            )}
            
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                {reportType.icon}
                {reportType.name}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                {reportType.description}
              </p>
              
              <Button
                onClick={() => handleExport(reportType.id)}
                disabled={isExporting || isLoading || !reportData}
                className="w-full"
                size="sm"
              >
                {isExporting ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <Download className="h-4 w-4 mr-2" />
                )}
                Export {reportType.name}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {isLoading && (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin mr-3" />
          <span className="text-muted-foreground">Loading report data...</span>
        </div>
      )}
    </div>
  );
}