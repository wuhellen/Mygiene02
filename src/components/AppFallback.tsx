import React from 'react';
import { Button } from './ui/button';

interface AppFallbackProps {
  error?: string;
}

export const AppFallback = ({ error }: AppFallbackProps) => {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md text-center space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-green-600">HACCP+</h1>
          <p className="text-muted-foreground">
            Ireland's Advanced HACCP Compliance Platform
          </p>
        </div>
        
        {error && (
          <div className="bg-red-50 border border-red-200 p-4 rounded-lg">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}
        
        <div className="space-y-4">
          <div className="text-center">
            <p className="text-sm text-muted-foreground">
              The application is starting up...
            </p>
          </div>
          
          <div className="flex justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
          </div>
          
          <div className="space-y-2">
            <Button 
              onClick={() => window.location.reload()}
              className="w-full bg-green-600 hover:bg-green-700"
            >
              Reload Application
            </Button>
            
            <Button 
              variant="outline"
              onClick={() => {
                localStorage.clear();
                window.location.reload();
              }}
              className="w-full"
            >
              Clear Cache & Reload
            </Button>
          </div>
          
          <div className="text-center">
            <p className="text-xs text-muted-foreground">
              If this issue persists, please contact support.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};