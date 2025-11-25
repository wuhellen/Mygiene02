export type Language = 'en' | 'ga' | 'fr' | 'de' | 'es';

export const languageNames: Record<Language, string> = {
  en: 'English',
  ga: 'Gaeilge',
  fr: 'Français',
  de: 'Deutsch',
  es: 'Español'
};

export function getLanguageFlag(language: Language): string {
  const flags: Record<Language, string> = {
    en: '🇬🇧',
    ga: '🇮🇪',
    fr: '🇫🇷',
    de: '🇩🇪',
    es: '🇪🇸'
  };
  return flags[language];
}

export interface Translations {
  // Navigation & Header
  'nav.dashboard': string;
  'nav.deliveries': string;
  'nav.suppliers': string;
  'nav.training': string;
  'nav.logout': string;
  'nav.login': string;
  'nav.getStarted': string;
  'nav.features': string;
  'nav.pricing': string;
  'nav.myBusiness': string;
  
  // Authentication
  'auth.welcome': string;
  'auth.signIn': string;
  'auth.signInDescription': string;
  'auth.email': string;
  'auth.password': string;
  'auth.backToHome': string;
  'auth.demoAccounts': string;
  'auth.loginAsManager': string;
  'auth.loginAsAdmin': string;
  'auth.selectLanguage': string;
  'auth.languageDescription': string;
  
  // Dashboard
  'dashboard.welcome': string;
  'dashboard.welcomeDescription': string;
  'dashboard.trainingProgress': string;
  'dashboard.todaysDeliveries': string;
  'dashboard.complianceRate': string;
  'dashboard.wasteCost': string;
  'dashboard.loggedDeliveries': string;
  'dashboard.lastSevenDays': string;
  'dashboard.thisMonth': string;
  'dashboard.myTraining': string;
  'dashboard.trainingDescription': string;
  'dashboard.temperatureChecks': string;
  'dashboard.temperatureDescription': string;
  'dashboard.deliveryLogging': string;
  'dashboard.deliveryDescription': string;
  'dashboard.recentCompliance': string;
  'dashboard.todayChecks': string;
  'dashboard.nonCompliant': string;
  'dashboard.backToDashboard': string;
  'dashboard.nextModule': string;
  'dashboard.continueLearning': string;
  'dashboard.logTemperature': string;
  'dashboard.logDelivery': string;
  
  // My Business
  'business.myBusiness': string;
  'business.businessManagement': string;
  'business.haccpZones': string;
  'business.employeeManagement': string;
  'business.dataOverview': string;
  'business.setupZones': string;
  'business.manageStaff': string;
  'business.viewReports': string;
  'business.totalEmployees': string;
  'business.activeZones': string;
  'business.complianceScore': string;
  'business.monthlyReports': string;
  'business.addNewZone': string;
  'business.editZone': string;
  'business.deleteZone': string;
  'business.zoneName': string;
  'business.zoneType': string;
  'business.temperatureRange': string;
  'business.equipment': string;
  'business.addZone': string;
  'business.inviteEmployee': string;
  'business.employeeName': string;
  'business.employeeEmail': string;
  'business.employeeRole': string;
  'business.sendInvitation': string;
  'business.activeEmployees': string;
  'business.pendingInvitations': string;
  'business.recentActivity': string;
  'business.systemAlerts': string;
  'business.employee': string;
  'business.manager': string;
  'business.admin': string;
  'business.businessAdmin': string;
  'business.status': string;
  'business.actions': string;
  'business.active': string;
  'business.pending': string;
  'business.suspended': string;
  'business.edit': string;
  'business.suspend': string;
  'business.delete': string;
  'business.resend': string;
  'business.cancel': string;
  'business.businessOverview': string;
  'business.quickStats': string;
  'business.recentAlerts': string;
  'business.systemStatus': string;
  'business.allSystemsOperational': string;
  'business.temperatureAlert': string;
  'business.complianceAlert': string;
  'business.lowStock': string;
  'business.staffInvited': string;
  'business.zoneAdded': string;
  'business.reportGenerated': string;
  
  // Training
  'training.haccpLevel1': string;
  'training.completeModules': string;
  'training.moduleCompleted': string;
  'training.startModule': string;
  'training.locked': string;
  'training.modules.intro': string;
  'training.modules.hygiene': string;
  'training.modules.contamination': string;
  'training.modules.temperature': string;
  'training.modules.cleaning': string;
  'training.modules.documentation': string;
  'training.modulesComplete': string;
  
  // Temperature Logging
  'temp.temperatureLogging': string;
  'temp.recordChecks': string;
  'temp.logNewTemperature': string;
  'temp.recordTemperatureCheck': string;
  'temp.zoneArea': string;
  'temp.equipmentType': string;
  'temp.temperature': string;
  'temp.notes': string;
  'temp.optional': string;
  'temp.additionalNotes': string;
  'temp.recordTemperature': string;
  'temp.recentLogs': string;
  'temp.todaysChecks': string;
  'temp.compliant': string;
  'temp.alert': string;
  'temp.fridge': string;
  'temp.freezer': string;
  
  // Delivery Logging
  'delivery.deliveryLogging': string;
  'delivery.recordVerify': string;
  'delivery.logNewDelivery': string;
  'delivery.recordDetails': string;
  'delivery.supplier': string;
  'delivery.product': string;
  'delivery.deliveryNumber': string;
  'delivery.batchCode': string;
  'delivery.quantity': string;
  'delivery.temperature': string;
  'delivery.expiryDate': string;
  'delivery.deliveryStatus': string;
  'delivery.rejectionReason': string;
  'delivery.wasteAmount': string;
  'delivery.notes': string;
  'delivery.digitalSignature': string;
  'delivery.selectSupplier': string;
  'delivery.selectProduct': string;
  'delivery.amountDelivered': string;
  'delivery.deliveryTemperature': string;
  'delivery.explainRejection': string;
  'delivery.amountWasted': string;
  'delivery.additionalNotes': string;
  'delivery.yourFullName': string;
  'delivery.logDelivery': string;
  'delivery.todaysDeliveries': string;
  'delivery.deliveriesLogged': string;
  'delivery.noDeliveries': string;
  'delivery.accepted': string;
  'delivery.partial': string;
  'delivery.rejected': string;
  'delivery.totalCost': string;
  'delivery.time': string;
  'delivery.wasteCost': string;
  'delivery.expected': string;
  
  // General
  'general.required': string;
  'general.switchToEnglish': string;
  'general.language': string;
  'general.save': string;
  'general.cancel': string;
  'general.add': string;
  'general.edit': string;
  'general.delete': string;
  'general.view': string;
  'general.close': string;
  'general.confirm': string;
  
  // Home Page
  'home.industryFirst': string;
  'home.smartHACCP': string;
  'home.foodSafetySolutions': string;
  'home.empowerBusiness': string;
  'home.startFreeTrial': string;
  'home.bookDemo': string;
  'home.revolutionaryFeatures': string;
  'home.firstSaasDescription': string;
  'home.tieredCertification': string;
  'home.tieredDescription': string;
  'home.realTimeMonitoring': string;
  'home.realTimeDescription': string;
  'home.deliveryManagement': string;
  'home.deliveryDescription': string;
  'home.dataInsights': string;
  'home.dataDescription': string;
  'home.ongoingTraining': string;
  'home.ongoingDescription': string;
  'home.complianceAssurance': string;
  'home.complianceDescription': string;
  'home.footerDescription': string;
  'home.copyright': string;
  
  // Pricing
  'home.simpleTransparentPricing': string;
  'home.pricingDescription': string;
  'home.level1': string;
  'home.level2': string;
  'home.level3': string;
  'home.basicHACCP': string;
  'home.advancedHACCP': string;
  'home.enterpriseHACCP': string;
  'home.month': string;
  'home.mostPopular': string;
  'home.basicTraining': string;
  'home.temperatureLogging': string;
  'home.basicReporting': string;
  'home.certificateGeneration': string;
  'home.allLevel1Features': string;
  'home.supplierManagement': string;
  'home.advancedReporting': string;
  'home.cleaningManagement': string;
  'home.allLevel2Features': string;
  'home.multiLocationSupport': string;
  'home.customBranding': string;
  'home.apiIntegration': string;
  'home.prioritySupport': string;
  'home.allPlansInclude': string;
  'home.multilingualSupport': string;
  'home.mobileAccess': string;
  'home.cloudStorage': string;
  'home.regularUpdates': string;
  'home.demoBookingMessage': string;
}

// English translations (main)
const englishTranslations: Translations = {
  // Navigation & Header
  'nav.dashboard': 'Dashboard',
  'nav.deliveries': 'Deliveries',
  'nav.suppliers': 'Suppliers',
  'nav.training': 'Training',
  'nav.logout': 'Logout',
  'nav.login': 'Login',
  'nav.getStarted': 'Get Started',
  'nav.features': 'Features',
  'nav.pricing': 'Pricing',
  'nav.myBusiness': 'My Business',
  
  // Authentication
  'auth.welcome': 'Welcome to HACCP+',
  'auth.signIn': 'Sign In',
  'auth.signInDescription': 'Sign in to access your food safety training',
  'auth.email': 'Email',
  'auth.password': 'Password',
  'auth.backToHome': 'Back to Home',
  'auth.demoAccounts': 'Demo Accounts:',
  'auth.loginAsManager': 'Login as Manager',
  'auth.loginAsAdmin': 'Login as Admin',
  'auth.selectLanguage': 'Select Your Language',
  'auth.languageDescription': 'Choose your preferred language for the platform',
  
  // Dashboard
  'dashboard.welcome': 'Welcome to HACCP+',
  'dashboard.welcomeDescription': 'Manage your food safety training and compliance in one place',
  'dashboard.trainingProgress': 'Training Progress',
  'dashboard.todaysDeliveries': 'Today\'s Deliveries',
  'dashboard.complianceRate': 'Compliance Rate',
  'dashboard.wasteCost': 'Waste Cost',
  'dashboard.loggedDeliveries': 'Logged deliveries',
  'dashboard.lastSevenDays': 'Last 7 days',
  'dashboard.thisMonth': 'This month',
  'dashboard.myTraining': 'My HACCP+ Training',
  'dashboard.trainingDescription': 'Continue your food safety certification training',
  'dashboard.temperatureChecks': 'Temperature Checks',
  'dashboard.temperatureDescription': 'Record HACCP temperature monitoring',
  'dashboard.deliveryLogging': 'Delivery Logging',
  'dashboard.deliveryDescription': 'Log and verify food deliveries',
  'dashboard.recentCompliance': 'Recent compliance:',
  'dashboard.todayChecks': 'Today: 3 checks',
  'dashboard.nonCompliant': 'non-compliant',
  'dashboard.backToDashboard': 'Back to Dashboard',
  'dashboard.nextModule': 'Next: Module 2',
  'dashboard.continueLearning': 'Continue Learning',
  'dashboard.logTemperature': 'Log Temperature',
  'dashboard.logDelivery': 'Log Delivery',
  
  // My Business
  'business.myBusiness': 'My Business',
  'business.businessManagement': 'Comprehensive business management and HACCP compliance control',
  'business.haccpZones': 'HACCP Zones',
  'business.employeeManagement': 'Employee Management',
  'business.dataOverview': 'Data Overview',
  'business.setupZones': 'Setup and manage your critical control points',
  'business.manageStaff': 'Invite and manage your team members',
  'business.viewReports': 'Access comprehensive compliance reports',
  'business.totalEmployees': 'Total Employees',
  'business.activeZones': 'Active Zones',
  'business.complianceScore': 'Compliance Score',
  'business.monthlyReports': 'Monthly Reports',
  'business.addNewZone': 'Add New Zone',
  'business.editZone': 'Edit Zone',
  'business.deleteZone': 'Delete Zone',
  'business.zoneName': 'Zone Name',
  'business.zoneType': 'Zone Type',
  'business.temperatureRange': 'Temperature Range',
  'business.equipment': 'Equipment',
  'business.addZone': 'Add Zone',
  'business.inviteEmployee': 'Invite New Employee',
  'business.employeeName': 'Employee Name',
  'business.employeeEmail': 'Employee Email',
  'business.employeeRole': 'Employee Role',
  'business.sendInvitation': 'Send Invitation',
  'business.activeEmployees': 'Active Employees',
  'business.pendingInvitations': 'Pending Invitations',
  'business.recentActivity': 'Recent Activity',
  'business.systemAlerts': 'System Alerts',
  'business.employee': 'Employee',
  'business.manager': 'Manager',
  'business.admin': 'Admin',
  'business.businessAdmin': 'Business Admin',
  'business.status': 'Status',
  'business.actions': 'Actions',
  'business.active': 'Active',
  'business.pending': 'Pending',
  'business.suspended': 'Suspended',
  'business.edit': 'Edit',
  'business.suspend': 'Suspend',
  'business.delete': 'Delete',
  'business.resend': 'Resend',
  'business.cancel': 'Cancel',
  'business.businessOverview': 'Business Overview',
  'business.quickStats': 'Quick Statistics',
  'business.recentAlerts': 'Recent Alerts',
  'business.systemStatus': 'System Status',
  'business.allSystemsOperational': 'All systems operational',
  'business.temperatureAlert': 'Temperature monitoring alert',
  'business.complianceAlert': 'Compliance issue detected',
  'business.lowStock': 'Low cleaning stock levels',
  'business.staffInvited': 'New staff member invited',
  'business.zoneAdded': 'New HACCP zone configured',
  'business.reportGenerated': 'Monthly compliance report generated',
  
  // Training
  'training.haccpLevel1': 'HACCP Level 1 Certification',
  'training.completeModules': 'Complete all modules to earn your certificate',
  'training.moduleCompleted': 'Completed',
  'training.startModule': 'Start Module',
  'training.locked': 'Locked',
  'training.modules.intro': 'Introduction to HACCP',
  'training.modules.hygiene': 'Personal Hygiene',
  'training.modules.contamination': 'Food Contamination',
  'training.modules.temperature': 'Temperature Control',
  'training.modules.cleaning': 'Cleaning & Sanitization',
  'training.modules.documentation': 'Documentation & Records',
  'training.modulesComplete': 'modules complete',
  
  // Temperature Logging
  'temp.temperatureLogging': 'Temperature Logging',
  'temp.recordChecks': 'Record temperature checks for HACCP compliance',
  'temp.logNewTemperature': 'Log New Temperature',
  'temp.recordTemperatureCheck': 'Record a temperature check',
  'temp.zoneArea': 'Zone/Area',
  'temp.equipmentType': 'Equipment Type',
  'temp.temperature': 'Temperature (°C)',
  'temp.notes': 'Notes',
  'temp.optional': 'Optional',
  'temp.additionalNotes': 'Additional notes...',
  'temp.recordTemperature': 'Record Temperature',
  'temp.recentLogs': 'Recent Logs',
  'temp.todaysChecks': 'Today\'s temperature checks',
  'temp.compliant': 'Compliant',
  'temp.alert': 'Alert',
  'temp.fridge': 'Fridge',
  'temp.freezer': 'Freezer',
  
  // Delivery Logging
  'delivery.deliveryLogging': 'Delivery Logging',
  'delivery.recordVerify': 'Record and verify food deliveries for HACCP compliance',
  'delivery.logNewDelivery': 'Log New Delivery',
  'delivery.recordDetails': 'Record delivery details and temperature check',
  'delivery.supplier': 'Supplier',
  'delivery.product': 'Product',
  'delivery.deliveryNumber': 'Delivery Number',
  'delivery.batchCode': 'Batch Code',
  'delivery.quantity': 'Quantity',
  'delivery.temperature': 'Temperature (°C)',
  'delivery.expiryDate': 'Expiry Date',
  'delivery.deliveryStatus': 'Delivery Status',
  'delivery.rejectionReason': 'Rejection Reason',
  'delivery.wasteAmount': 'Waste Amount',
  'delivery.notes': 'Notes',
  'delivery.digitalSignature': 'Digital Signature',
  'delivery.selectSupplier': 'Select supplier',
  'delivery.selectProduct': 'Select product',
  'delivery.amountDelivered': 'Amount delivered',
  'delivery.deliveryTemperature': 'Delivery temperature',
  'delivery.explainRejection': 'Explain why the delivery was rejected...',
  'delivery.amountWasted': 'Amount rejected/wasted',
  'delivery.additionalNotes': 'Additional notes about the delivery...',
  'delivery.yourFullName': 'Your full name',
  'delivery.logDelivery': 'Log Delivery',
  'delivery.todaysDeliveries': 'Today\'s Deliveries',
  'delivery.deliveriesLogged': 'deliveries logged today',
  'delivery.noDeliveries': 'No deliveries logged today',
  'delivery.accepted': 'accepted',
  'delivery.partial': 'partial',
  'delivery.rejected': 'rejected',
  'delivery.totalCost': 'Total Cost',
  'delivery.time': 'Time',
  'delivery.wasteCost': 'Waste Cost:',
  'delivery.expected': 'Expected:',
  
  // General
  'general.required': '*',
  'general.switchToEnglish': 'Switch to English',
  'general.language': 'Language',
  'general.save': 'Save',
  'general.cancel': 'Cancel',
  'general.add': 'Add',
  'general.edit': 'Edit',
  'general.delete': 'Delete',
  'general.view': 'View',
  'general.close': 'Close',
  'general.confirm': 'Confirm',
  
  // Home Page
  'home.industryFirst': 'Industry-First HACCP+ Platform',
  'home.smartHACCP': 'Smart HACCP Certification &',
  'home.foodSafetySolutions': 'Food Safety Solutions',
  'home.empowerBusiness': 'Empower your food business with accessible, cutting-edge HACCP certification, ongoing training, and data-driven insights to ensure food safety excellence and regulatory compliance.',
  'home.startFreeTrial': 'Start Free Trial',
  'home.bookDemo': 'Book a Demo',
  'home.revolutionaryFeatures': 'Revolutionary HACCP+ Platform Features',
  'home.firstSaasDescription': 'The first SAAS platform combining ongoing certification, real-time monitoring, and data-driven insights for complete food safety management.',
  'home.tieredCertification': 'Tiered HACCP Certification',
  'home.tieredDescription': 'Three levels of certification tailored to different roles - from entry-level staff to management.',
  'home.realTimeMonitoring': 'Real-Time Monitoring',
  'home.realTimeDescription': 'Track food safety checks, temperature logs, and compliance records in real-time across all locations.',
  'home.deliveryManagement': 'Delivery Management',
  'home.deliveryDescription': 'Complete supplier and delivery tracking with temperature verification and cost analysis.',
  'home.dataInsights': 'Data-Driven Insights',
  'home.dataDescription': 'Leverage analytics to identify patterns, reduce costs, and improve food safety performance.',
  'home.ongoingTraining': 'Ongoing Training',
  'home.ongoingDescription': 'Continuous learning and skill development throughout employees\' career journey in food safety.',
  'home.complianceAssurance': 'Compliance Assurance',
  'home.complianceDescription': 'Stay up-to-date with Irish and EU regulations with automatically updated content and tracking.',
  'home.footerDescription': 'Empowering food businesses with accessible, cutting-edge HACCP certification and innovative digital solutions for food safety excellence.',
  'home.copyright': '© 2025 Mygiene.ie. All rights reserved. HACCP+ is a trademark of Mygiene.ie',
  
  // Pricing
  'home.simpleTransparentPricing': 'Simple, Transparent Pricing',
  'home.pricingDescription': 'Choose the plan that fits your business needs with no hidden fees',
  'home.level1': 'Level 1',
  'home.level2': 'Level 2',
  'home.level3': 'Level 3',
  'home.basicHACCP': 'Basic HACCP Training',
  'home.advancedHACCP': 'Advanced HACCP Management',
  'home.enterpriseHACCP': 'Enterprise HACCP Solution',
  'home.month': 'month',
  'home.mostPopular': 'Most Popular',
  'home.basicTraining': 'Basic HACCP training modules',
  'home.temperatureLogging': 'Temperature logging system',
  'home.basicReporting': 'Basic compliance reporting',
  'home.certificateGeneration': 'Digital certificate generation',
  'home.allLevel1Features': 'All Level 1 features included',
  'home.supplierManagement': 'Supplier management system',
  'home.advancedReporting': 'Advanced analytics & reporting',
  'home.cleaningManagement': 'Cleaning stock management',
  'home.allLevel2Features': 'All Level 2 features included',
  'home.multiLocationSupport': 'Multi-location support',
  'home.customBranding': 'Custom branding options',
  'home.apiIntegration': 'API integration capabilities',
  'home.prioritySupport': 'Priority customer support',
  'home.allPlansInclude': 'All plans include:',
  'home.multilingualSupport': 'Multilingual support',
  'home.mobileAccess': 'Mobile app access',
  'home.cloudStorage': 'Secure cloud storage',
  'home.regularUpdates': 'Regular updates & maintenance',
  'home.demoBookingMessage': 'Thank you for your interest! We will contact you soon to schedule a demo.'
};

// Irish translations (simplified version)
const irishTranslations: Translations = {
  ...englishTranslations, // Use English as fallback
  // Navigation & Header
  'nav.dashboard': 'Painéal',
  'nav.deliveries': 'Seachadtaí',
  'nav.suppliers': 'Soláthraithe',
  'nav.training': 'Oiliúint',
  'nav.logout': 'Logáil Amach',
  'nav.login': 'Logáil Isteach',
  'nav.getStarted': 'Tosaigh',
  'nav.features': 'Gnéithe',
  'nav.pricing': 'Praghsáil',
  'nav.myBusiness': 'Mo Ghnó',
  
  // Training
  'training.modules.intro': 'Réamhrá le HACCP',
  'training.modules.hygiene': 'Sláinteachas Pearsanta',
  'training.modules.contamination': 'Truailliú Bia',
  'training.modules.temperature': 'Rialú Teochta',
  'training.modules.cleaning': 'Glanadh & Sláintíocht',
  'training.modules.documentation': 'Doiciméadú & Taifid'
};

export const translations: Record<Language, Translations> = {
  en: englishTranslations,
  ga: irishTranslations,
  fr: englishTranslations, // Use English as fallback for French
  de: englishTranslations, // Use English as fallback for German
  es: englishTranslations  // Use English as fallback for Spanish
};

export function getTranslation(key: keyof Translations, language: Language): string {
  try {
    const translation = translations[language]?.[key];
    if (translation) {
      return translation;
    }
    // Fallback to English if the key is missing
    return translations.en[key] || key;
  } catch (error) {
    console.warn(`Missing translation for key: ${key} in language: ${language}`);
    return translations.en[key] || key;
  }
}