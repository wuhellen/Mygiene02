import React from 'react';
import { AlertCircle, CheckCircle, Info, AlertTriangle } from 'lucide-react';

interface AlertMessageProps {
  type: 'error' | 'success' | 'info' | 'warning';
  message: string;
  className?: string;
}

export function AlertMessage({ type, message, className = '' }: AlertMessageProps) {
  const typeConfig = {
    error: {
      bgColor: 'bg-destructive/10',
      borderColor: 'border-destructive/20',
      textColor: 'text-destructive',
      icon: AlertCircle
    },
    success: {
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
      textColor: 'text-green-700',
      icon: CheckCircle
    },
    info: {
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      textColor: 'text-blue-700',
      icon: Info
    },
    warning: {
      bgColor: 'bg-yellow-50',
      borderColor: 'border-yellow-200',
      textColor: 'text-yellow-700',
      icon: AlertTriangle
    }
  };

  const config = typeConfig[type];
  const Icon = config.icon;

  return (
    <div className={`${config.bgColor} border ${config.borderColor} p-3 rounded-lg ${className}`}>
      <div className="flex items-start space-x-2">
        <Icon className={`w-4 h-4 ${config.textColor} mt-0.5 flex-shrink-0`} />
        <p className={`text-sm ${config.textColor}`}>{message}</p>
      </div>
    </div>
  );
}