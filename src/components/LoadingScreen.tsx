import React from 'react';
import mygieneLogoGreen from '../assets/4ba7ae42286d806cfbb608507977e3d4c55a569c.png';

export const LoadingScreen = () => (
  <div className="min-h-screen bg-background flex items-center justify-center">
    <div className="text-center space-y-4">
      <img src={mygieneLogoGreen} alt="Mygiene.ie" className="h-16 mx-auto" />
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
      <p className="text-muted-foreground">Loading your dashboard...</p>
    </div>
  </div>
);