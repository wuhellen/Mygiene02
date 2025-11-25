import { 
  User, 
  CourseProgress, 
  TemperatureLog, 
  Business, 
  StaffInvitation,
  CleaningProduct,
  CleaningStock,
  CleaningUsageLog,
  StockAlert,
  Invoice,
  CertificateTransfer,
  Certificate
} from '../types';

export const loadFromStorage = () => {
  const storedUser = localStorage.getItem('haccp_user');
  const storedProgress = localStorage.getItem('haccp_progress');
  const storedLogs = localStorage.getItem('haccp_temperature_logs');
  const storedBusinesses = localStorage.getItem('haccp_businesses');
  const storedInvitations = localStorage.getItem('haccp_staff_invitations');
  const storedCleaningProducts = localStorage.getItem('haccp_cleaning_products');
  const storedCleaningStock = localStorage.getItem('haccp_cleaning_stock');
  const storedCleaningUsage = localStorage.getItem('haccp_cleaning_usage');
  const storedStockAlerts = localStorage.getItem('haccp_stock_alerts');
  const storedInvoices = localStorage.getItem('haccp_invoices');
  const storedCertificateTransfers = localStorage.getItem('haccp_certificate_transfers');
  const storedCertificates = localStorage.getItem('haccp_certificates');

  return {
    user: storedUser ? JSON.parse(storedUser) : null,
    courseProgress: storedProgress ? JSON.parse(storedProgress) : [],
    temperatureLogs: storedLogs ? JSON.parse(storedLogs).map((log: any) => ({
      ...log,
      date: new Date(log.date)
    })) : [],
    businesses: storedBusinesses ? JSON.parse(storedBusinesses).map((business: any) => ({
      ...business,
      createdAt: new Date(business.createdAt),
      billingInfo: business.billingInfo ? {
        ...business.billingInfo,
        nextBillingDate: new Date(business.billingInfo.nextBillingDate)
      } : undefined
    })) : [],
    staffInvitations: storedInvitations ? JSON.parse(storedInvitations).map((invitation: any) => ({
      ...invitation,
      invitedAt: new Date(invitation.invitedAt),
      acceptedAt: invitation.acceptedAt ? new Date(invitation.acceptedAt) : undefined
    })) : [],
    cleaningProducts: storedCleaningProducts ? JSON.parse(storedCleaningProducts) : [],
    cleaningStock: storedCleaningStock ? JSON.parse(storedCleaningStock).map((stock: any) => ({
      ...stock,
      lastRestocked: new Date(stock.lastRestocked),
      expiryDate: stock.expiryDate ? new Date(stock.expiryDate) : undefined
    })) : [],
    cleaningUsage: storedCleaningUsage ? JSON.parse(storedCleaningUsage).map((usage: any) => ({
      ...usage,
      date: new Date(usage.date)
    })) : [],
    stockAlerts: storedStockAlerts ? JSON.parse(storedStockAlerts).map((alert: any) => ({
      ...alert,
      createdAt: new Date(alert.createdAt),
      acknowledgedAt: alert.acknowledgedAt ? new Date(alert.acknowledgedAt) : undefined
    })) : [],
    invoices: storedInvoices ? JSON.parse(storedInvoices).map((invoice: any) => ({
      ...invoice,
      issueDate: new Date(invoice.issueDate),
      dueDate: new Date(invoice.dueDate),
      billingPeriod: {
        startDate: new Date(invoice.billingPeriod.startDate),
        endDate: new Date(invoice.billingPeriod.endDate)
      },
      paidAt: invoice.paidAt ? new Date(invoice.paidAt) : undefined
    })) : [],
    certificateTransfers: storedCertificateTransfers ? JSON.parse(storedCertificateTransfers).map((transfer: any) => ({
      ...transfer,
      initiatedAt: new Date(transfer.initiatedAt),
      expiresAt: new Date(transfer.expiresAt),
      completedAt: transfer.completedAt ? new Date(transfer.completedAt) : undefined,
      outreachAttempts: transfer.outreachAttempts ? transfer.outreachAttempts.map((attempt: any) => ({
        ...attempt,
        attemptedAt: new Date(attempt.attemptedAt),
        followUpAt: attempt.followUpAt ? new Date(attempt.followUpAt) : undefined
      })) : []
    })) : [],
    certificates: storedCertificates ? JSON.parse(storedCertificates).map((cert: any) => ({
      ...cert,
      issuedAt: new Date(cert.issuedAt),
      expiresAt: cert.expiresAt ? new Date(cert.expiresAt) : undefined
    })) : []
  };
};

export const saveToStorage = {
  user: (user: User) => localStorage.setItem('haccp_user', JSON.stringify(user)),
  courseProgress: (progress: CourseProgress[]) => localStorage.setItem('haccp_progress', JSON.stringify(progress)),
  temperatureLogs: (logs: TemperatureLog[]) => localStorage.setItem('haccp_temperature_logs', JSON.stringify(logs)),
  businesses: (businesses: Business[]) => localStorage.setItem('haccp_businesses', JSON.stringify(businesses)),
  staffInvitations: (invitations: StaffInvitation[]) => localStorage.setItem('haccp_staff_invitations', JSON.stringify(invitations)),
  cleaningProducts: (products: CleaningProduct[]) => localStorage.setItem('haccp_cleaning_products', JSON.stringify(products)),
  cleaningStock: (stock: CleaningStock[]) => localStorage.setItem('haccp_cleaning_stock', JSON.stringify(stock)),
  cleaningUsage: (usage: CleaningUsageLog[]) => localStorage.setItem('haccp_cleaning_usage', JSON.stringify(usage)),
  stockAlerts: (alerts: StockAlert[]) => localStorage.setItem('haccp_stock_alerts', JSON.stringify(alerts)),
  invoices: (invoices: Invoice[]) => localStorage.setItem('haccp_invoices', JSON.stringify(invoices)),
  certificateTransfers: (transfers: CertificateTransfer[]) => localStorage.setItem('haccp_certificate_transfers', JSON.stringify(transfers)),
  certificates: (certificates: Certificate[]) => localStorage.setItem('haccp_certificates', JSON.stringify(certificates))
};

export const clearUserStorage = () => {
  localStorage.removeItem('haccp_user');
};