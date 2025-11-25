import { Language } from '../utils/translations';

export type View = 'home' | 'login' | 'main-dashboard' | 'training-dashboard' | 'course' | 'certificates' | 'temperature-logging' | 'delivery-logging' | 'my-business' | 'admin' | 'admin-dashboard' | 'business-onboarding' | 'reports' | 'supplier-management' | 'onboarding' | 'admin-onboarding' | 'welcome-dashboard';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'employee' | 'manager' | 'admin' | 'super-admin' | 'business-admin';
  company?: string;
  businessId?: string;
  language?: Language;
  trainingProgress?: {
    level1: { completed: number; total: number; percentage: number };
    level2: { completed: number; total: number; percentage: number };
    level3: { completed: number; total: number; percentage: number };
  };
}

export interface Supplier {
  id: string;
  name: string;
  contact: string;
  phone: string;
  email: string;
  address: string;
  businessId: string;
  isActive: boolean;
  createdAt: Date;
}

export interface Product {
  id: string;
  name: string;
  category: 'meat' | 'dairy' | 'produce' | 'frozen' | 'dry-goods' | 'beverages' | 'other';
  supplierId: string;
  unitCost: number;
  unitSize: string;
  shelfLife: number;
  temperatureRange: {
    min: number;
    max: number;
  };
  businessId: string;
}

export interface DeliveryLog {
  id: string;
  userId: string;
  userName: string;
  businessId: string;
  supplierId: string;
  productId: string;
  deliveryNumber: string;
  batchCode: string;
  deliveryDate: Date;
  quantity: number;
  unitCost: number;
  totalCost: number;
  temperature: number;
  isCompliant: boolean;
  expiryDate: Date;
  notes?: string;
  signature: string;
  photos?: string[];
  status: 'accepted' | 'rejected' | 'partial';
  rejectionReason?: string;
  wasteAmount?: number;
  wasteCost?: number;
}

export interface CourseProgress {
  moduleId: string;
  completed: boolean;
  quizScores: number[];
  completedAt?: Date;
}

export interface TemperatureLog {
  id: string;
  userId: string;
  userName: string;
  businessId: string;
  date: Date;
  zone: string;
  equipmentType: 'fridge' | 'freezer';
  temperature: number;
  isCompliant: boolean;
  action?: 'rerecord' | 'notify_manager' | 'none';
  notes?: string;
}

export interface HACCPZone {
  id: string;
  name: string;
  type: 'cold-storage' | 'hot-food' | 'preparation' | 'storage' | 'cleaning' | 'waste';
  temperatureRange: {
    min: number;
    max: number;
  };
  equipment: string[];
  lastCheck?: Date;
  isCompliant: boolean;
  businessId: string;
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  role: 'employee' | 'manager' | 'admin' | 'business-admin';
  status: 'active' | 'pending' | 'suspended';
  invitedAt: Date;
  lastLogin?: Date;
  businessId: string;
  trainingProgress: number;
  subscriptionLevel: 1 | 2 | 3;
}

export interface Certificate {
  id: string;
  userId: string;
  userName: string;
  businessName: string;
  certificateNumber: string;
  level: number;
  issueDate: Date;
  expiryDate: Date;
  completedModules: string[];
  averageScore: number;
  isTransferable?: boolean;
  businessId?: string;
}

// Billing and Invoice Types
export interface BillingInfo {
  businessName: string;
  contactEmail: string;
  address: string;
  vatNumber?: string;
  paymentMethod?: 'bank_transfer' | 'credit_card' | 'direct_debit';
  nextBillingDate: Date;
}

export interface Business {
  id: string;
  name: string;
  type: string;
  ownerId: string;
  createdAt: string;
  contactEmail?: string;
  subscriptionTier: 'level1' | 'level2' | 'level3';
  employeeCount: number;
  status: 'active' | 'suspended' | 'trial';
  subscription: {
    level: number;
    status: string;
    trialEndsAt?: string;
  };
  billingInfo?: BillingInfo;
}

export interface InvoiceLineItem {
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  businessId: string;
  issueDate: string;
  dueDate: string;
  lineItems: InvoiceLineItem[];
  subtotal: number;
  vatRate: number;
  vatAmount: number;
  totalAmount: number;
  status: 'draft' | 'sent' | 'paid' | 'overdue';
  paidDate?: string;
  paymentReference?: string;
}