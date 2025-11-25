import React from 'react';
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { User, LogOut, Settings } from "lucide-react";
import mygieneLogoGreen from 'figma:asset/4ba7ae42286d806cfbb608507977e3d4c55a569c.png';
import { User as UserType, Business, View } from '../types';

interface HeaderProps {
  user: UserType | null;
  currentView: View;
  currentUserBusiness?: Business;
  onNavigate: (view: View) => void;
  onLogout: () => void;
}

export function Header({ user, currentView, currentUserBusiness, onNavigate, onLogout }: HeaderProps) {
  return (
    <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <img 
            src={mygieneLogoGreen} 
            alt="Mygiene.ie" 
            className="h-8 cursor-pointer" 
            onClick={() => onNavigate(user ? 'main-dashboard' : 'home')}
          />
          {user?.businessId && (
            <Badge variant="outline" className="text-xs">
              {currentUserBusiness?.name || 'Business Portal'}
            </Badge>
          )}
        </div>
        <nav className="hidden md:flex items-center space-x-6">
          {user ? (
            <>
              <Button 
                variant="ghost" 
                onClick={() => onNavigate('main-dashboard')}
                className={currentView === 'main-dashboard' ? 'bg-muted' : ''}
              >
                Dashboard
              </Button>
              <Button 
                variant="ghost" 
                onClick={() => onNavigate('certificates')}
                className={currentView === 'certificates' ? 'bg-muted' : ''}
              >
                Certificates
              </Button>
              {(user.role === 'manager' || user.role === 'admin' || user.role === 'business-admin') && (
                <Button 
                  variant="ghost" 
                  onClick={() => onNavigate('reports')}
                  className={currentView === 'reports' ? 'bg-muted' : ''}
                >
                  Reports
                </Button>
              )}
              {user.role === 'business-admin' && (
                <Button 
                  variant="ghost" 
                  onClick={() => onNavigate('business-admin')}
                  className={currentView === 'business-admin' ? 'bg-muted' : ''}
                >
                  <Settings className="w-4 h-4 mr-2" />
                  Manage
                </Button>
              )}
              {(user.role === 'admin' || user.role === 'super-admin') && (
                <Button 
                  variant="ghost" 
                  onClick={() => onNavigate('admin')}
                  className={currentView === 'admin' ? 'bg-muted' : ''}
                >
                  <Settings className="w-4 h-4 mr-2" />
                  Admin
                </Button>
              )}
              <div className="flex items-center space-x-2">
                <User className="w-4 h-4" />
                <span className="text-sm">{user.name}</span>
                <Badge variant={user.role === 'super-admin' ? 'default' : user.role === 'admin' ? 'secondary' : 'outline'}>
                  {user.role.replace('-', ' ')}
                </Badge>
              </div>
              <Button variant="outline" size="sm" onClick={onLogout}>
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </>
          ) : (
            <>
              <a href="#features" className="text-foreground/80 hover:text-foreground transition-colors">Features</a>
              <a href="#pricing" className="text-foreground/80 hover:text-foreground transition-colors">Pricing</a>
              <a href="#about" className="text-foreground/80 hover:text-foreground transition-colors">About</a>
              <Button variant="outline" size="sm" onClick={() => onNavigate('login')}>
                Login
              </Button>
              <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => onNavigate('login')}>
                Get Started
              </Button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}