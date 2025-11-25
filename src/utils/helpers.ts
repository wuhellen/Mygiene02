import { Business, TemperatureLog, CleaningStock, CleaningUsageLog, StockAlert, User } from '../types';

export const getCurrentUserBusiness = (user: User | null, businesses: Business[]): Business | undefined => {
  if (!user?.businessId) return undefined;
  return businesses.find(b => b.id === user.businessId);
};

export const getFilteredLogsForBusiness = (user: User | null, temperatureLogs: TemperatureLog[]): TemperatureLog[] => {
  if (!user?.businessId) return temperatureLogs;
  return temperatureLogs.filter(log => log.businessId === user.businessId);
};

export const getFilteredCleaningDataForBusiness = (
  user: User | null,
  cleaningProducts: any[],
  cleaningStock: CleaningStock[],
  cleaningUsage: CleaningUsageLog[],
  stockAlerts: StockAlert[]
) => {
  const businessId = user?.businessId || 'default';
  return {
    products: cleaningProducts,
    stock: cleaningStock.filter(s => s.businessId === businessId),
    usage: cleaningUsage.filter(u => u.businessId === businessId),
    alerts: stockAlerts.filter(a => a.businessId === businessId)
  };
};

export const generateId = (): string => Date.now().toString();

export const generateToken = (): string => Math.random().toString(36).substring(2, 15);

export const addDays = (date: Date, days: number): Date => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

export const calculateAverageScore = (progress: any[]): number => {
  return Math.round(
    progress.reduce((sum, p) => 
      sum + (p.quizScores.reduce((s: number, q: number) => s + q, 0) / p.quizScores.length), 0
    ) / progress.length
  );
};