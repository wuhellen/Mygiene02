import { User, CourseProgress, Certificate } from '../types';

// HACCP Module definitions
const HACCP_MODULES = [
  {
    id: 'module1',
    title: 'Introduction to HACCP',
    description: 'Learn the fundamentals of HACCP principles and food safety management systems.'
  },
  {
    id: 'module2',
    title: 'Personal Hygiene',
    description: 'Essential personal hygiene practices for food handlers in professional environments.'
  },
  {
    id: 'module3',
    title: 'Food Contamination',
    description: 'Understanding types of contamination and how to prevent them in food preparation.'
  },
  {
    id: 'module4',
    title: 'Temperature Control',
    description: 'Critical temperature control points and safe food storage practices.'
  },
  {
    id: 'module5',
    title: 'Cleaning & Sanitization',
    description: 'Proper cleaning and sanitization procedures for food service environments.'
  },
  {
    id: 'module6',
    title: 'Record Keeping & Documentation',
    description: 'Maintaining proper HACCP records and documentation for compliance.'
  }
];

export function generateCertificate(
  user: User,
  courseProgress: CourseProgress[]
): Certificate | null {
  const completedModules = courseProgress.filter(p => p.completed);
  
  // Check if all modules are completed
  if (completedModules.length < HACCP_MODULES.length) {
    return null;
  }

  // Calculate average score
  const allScores = completedModules.flatMap(p => p.quizScores);
  const averageScore = allScores.length > 0 
    ? Math.round(allScores.reduce((a, b) => a + b, 0) / allScores.length)
    : 0;

  // Generate certificate number
  const certificateNumber = `HACCP-${new Date().getFullYear()}-${Date.now().toString().slice(-6)}`;

  const certificate: Certificate = {
    id: `cert-${Date.now()}`,
    certificateNumber,
    level: 'Level 1',
    issuedAt: new Date(),
    expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year from now
    averageScore,
    modules: completedModules.map(p => p.moduleId),
    isTransferable: true,
    userId: user.id,
    businessId: user.businessId || 'demo-business'
  };

  return certificate;
}

export function generateCertificatePDF(certificate: Certificate, user: User): Promise<Blob> {
  return new Promise((resolve) => {
    // Create a canvas for the certificate
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    
    // Set canvas size (A4 landscape proportions)
    canvas.width = 1200;
    canvas.height = 850;
    
    // Background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Border
    ctx.strokeStyle = '#059669';
    ctx.lineWidth = 8;
    ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);
    
    // Inner border
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 2;
    ctx.strokeRect(40, 40, canvas.width - 80, canvas.height - 80);
    
    // Header
    ctx.fillStyle = '#059669';
    ctx.font = 'bold 48px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('HACCP+ CERTIFICATION', canvas.width / 2, 140);
    
    // Subtitle
    ctx.fillStyle = '#6b7280';
    ctx.font = '24px Arial';
    ctx.fillText('Food Safety Management System', canvas.width / 2, 180);
    
    // Certificate text
    ctx.fillStyle = '#374151';
    ctx.font = '32px Arial';
    ctx.fillText('This is to certify that', canvas.width / 2, 260);
    
    // User name
    ctx.fillStyle = '#059669';
    ctx.font = 'bold 42px Arial';
    ctx.fillText(user.name.toUpperCase(), canvas.width / 2, 320);
    
    // Has successfully completed
    ctx.fillStyle = '#374151';
    ctx.font = '28px Arial';
    ctx.fillText('has successfully completed the', canvas.width / 2, 370);
    
    // Level
    ctx.fillStyle = '#059669';
    ctx.font = 'bold 36px Arial';
    ctx.fillText(`HACCP ${certificate.level} Training Program`, canvas.width / 2, 420);
    
    // Score
    ctx.fillStyle = '#374151';
    ctx.font = '24px Arial';
    ctx.fillText(`with an average score of ${certificate.averageScore}%`, canvas.width / 2, 470);
    
    // Date
    ctx.fillStyle = '#6b7280';
    ctx.font = '20px Arial';
    ctx.fillText(`Issued on ${certificate.issuedAt.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })}`, canvas.width / 2, 520);
    
    // Certificate number
    ctx.fillText(`Certificate #${certificate.certificateNumber}`, canvas.width / 2, 550);
    
    // Modules completed
    ctx.fillStyle = '#374151';
    ctx.font = 'bold 18px Arial';
    ctx.fillText('Training Modules Completed:', canvas.width / 2, 600);
    
    // Module list
    ctx.font = '16px Arial';
    const moduleNames = certificate.modules.map(moduleId => {
      const module = HACCP_MODULES.find(m => m.id === moduleId);
      return module ? module.title : moduleId;
    });
    
    const startY = 630;
    const lineHeight = 25;
    moduleNames.forEach((moduleName, index) => {
      ctx.fillText(`• ${moduleName}`, canvas.width / 2, startY + (index * lineHeight));
    });
    
    // Footer
    ctx.fillStyle = '#6b7280';
    ctx.font = '16px Arial';
    ctx.fillText('This certificate is valid and transferable between employers', canvas.width / 2, 780);
    ctx.fillText('Issued by HACCP+ Digital Training Platform', canvas.width / 2, 800);
    
    // Convert canvas to blob
    canvas.toBlob((blob) => {
      resolve(blob!);
    }, 'image/png', 0.9);
  });
}

export async function downloadCertificatePDF(certificate: Certificate, user: User): Promise<void> {
  try {
    const blob = await generateCertificatePDF(certificate, user);
    
    // Create download link
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `HACCP-Certificate-${certificate.certificateNumber}-${user.name.replace(/\s+/g, '-')}.png`;
    
    // Trigger download
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Clean up
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Error downloading certificate:', error);
    throw new Error('Failed to download certificate');
  }
}

export function validateCertificate(certificate: Certificate): boolean {
  // Basic validation
  if (!certificate.certificateNumber || !certificate.userId || !certificate.issuedAt) {
    return false;
  }
  
  // Check if all required modules are present
  const requiredModules = HACCP_MODULES.map(m => m.id);
  const hasAllModules = requiredModules.every(moduleId => 
    certificate.modules.includes(moduleId)
  );
  
  return hasAllModules;
}

export function getCertificateDisplayName(certificate: Certificate): string {
  return `HACCP+ ${certificate.level} Certification`;
}

export function formatCertificateNumber(certificateNumber: string): string {
  // Format certificate number for display
  return certificateNumber.replace(/(.{5})/g, '$1-').slice(0, -1);
}