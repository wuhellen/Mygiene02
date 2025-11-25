import { Supplier, Product, User } from '../types';

export const demoSuppliers: Supplier[] = [
  {
    id: '1',
    name: 'Fresh Foods Dublin',
    contact: 'John Murphy',
    phone: '+353 1 234 5678',
    email: 'orders@freshfoods.ie',
    address: 'Dublin Industrial Estate, Dublin 12',
    businessId: 'demo-business',
    isActive: true,
    createdAt: new Date()
  },
  {
    id: '2',
    name: 'Premium Meats Ltd',
    contact: 'Sarah Connor',
    phone: '+353 1 987 6543',
    email: 'supply@premiummeats.ie',
    address: 'Cork Road, Dublin 8',
    businessId: 'demo-business',
    isActive: true,
    createdAt: new Date()
  }
];

export const demoProducts: Product[] = [
  {
    id: '1',
    name: 'Fresh Salmon Fillets',
    category: 'meat',
    supplierId: '2',
    unitCost: 12.50,
    unitSize: 'kg',
    shelfLife: 3,
    temperatureRange: { min: 0, max: 4 },
    businessId: 'demo-business'
  },
  {
    id: '2',
    name: 'Organic Lettuce',
    category: 'produce',
    supplierId: '1',
    unitCost: 2.50,
    unitSize: 'head',
    shelfLife: 7,
    temperatureRange: { min: 2, max: 8 },
    businessId: 'demo-business'
  },
  {
    id: '3',
    name: 'Whole Milk',
    category: 'dairy',
    supplierId: '1',
    unitCost: 1.20,
    unitSize: 'L',
    shelfLife: 5,
    temperatureRange: { min: 1, max: 4 },
    businessId: 'demo-business'
  }
];

export const createDemoUser = (userData: Omit<User, 'language' | 'trainingProgress'>, language: any): User => ({
  ...userData,
  language,
  trainingProgress: {
    level1: { completed: 1, total: 6, percentage: 17 },
    level2: { completed: 0, total: 8, percentage: 0 },
    level3: { completed: 0, total: 12, percentage: 0 }
  }
});