import React from 'react';
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { User, LogOut, Building2, Shield, Settings, Award, ClipboardCheck, Truck, Globe, Languages } from "lucide-react";
import { useLanguage } from '../utils/languageContext';
import { Language, languageNames, getLanguageFlag } from '../utils/translations';
import mygieneLogoGreen from 'figma:asset/4ba7ae42286d806cfbb608507977e3d4c55a569c.png';
import { User as AppUser, View } from '../types';

interface AppHeaderProps {
  user: AppUser | null;
  onNavigate: (view: View) => void;
  onLogout: () => void;
}

// Language Selector Component
const CompactLanguageSelector = ({ onLanguageChange, selectedLanguage }: {
  onLanguageChange: (language: Language) => void;
  selectedLanguage: Language;
}) => {
  const [isOpen, setIsOpen] = React.useState(false);
  const languages: Language[] = ['en', 'ga', 'fr', 'de', 'es'];

  return (
    <div className="relative">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2"
      >
        <Globe className="w-4 h-4" />
        <span>{getLanguageFlag(selectedLanguage)}</span>
      </Button>
      
      {isOpen && (
        <div className="absolute right-0 top-full mt-2 bg-background border rounded-lg shadow-lg z-50 min-w-48">
          {languages.map((lang) => (
            <button
              key={lang}
              onClick={() => {
                onLanguageChange(lang);
                setIsOpen(false);
              }}
              className={`w-full px-4 py-2 text-left hover:bg-muted transition-colors flex items-center space-x-3 ${
                selectedLanguage === lang ? 'bg-muted' : ''
              }`}
            >
              <span className="text-lg">{getLanguageFlag(lang)}</span>
              <span className="font-medium">{languageNames[lang]}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export const AppHeader: React.FC<AppHeaderProps> = ({ user, onNavigate, onLogout }) => {
  const { setLanguage, currentLanguage } = useLanguage();

  return (
    <header className="border-b bg-gradient-to-r from-green-50 to-blue-50 sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <img 
            src={mygieneLogoGreen} 
            alt="Mygiene.ie" 
            className="h-8 cursor-pointer" 
            onClick={() => onNavigate(user ? 'main-dashboard' : 'home')}
          />
          {user && (
            <div>
              <div className="flex items-center space-x-2 mb-1">
                <h1 className="font-semibold">Welcome back, {user.name}!</h1>
                <Badge className="bg-green-100 text-green-800 text-xs">
                  <Shield className="w-3 h-3 mr-1" />
                  HACCP+ Certified
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">{user.company} • Industry-Leading Compliance Platform</p>
            </div>
          )}
        </div>
        <nav className="hidden md:flex items-center space-x-6">
          {user ? (
            <>
              <Button 
                variant="ghost" 
                onClick={() => onNavigate('main-dashboard')}
                className="flex items-center space-x-2"
              >
                <Shield className="w-4 h-4" />
                <span>Dashboard</span>
              </Button>
              <Button 
                variant="ghost" 
                onClick={() => onNavigate('training-dashboard')}
                className="flex items-center space-x-2"
              >
                <Award className="w-4 h-4" />
                <span>Training</span>
              </Button>
              <Button 
                variant="ghost" 
                onClick={() => onNavigate('temperature-logging')}
                className="flex items-center space-x-2"
              >
                <ClipboardCheck className="w-4 h-4" />
                <span>Temperature</span>
              </Button>
              <Button 
                variant="ghost" 
                onClick={() => onNavigate('delivery-logging')}
                className="flex items-center space-x-2"
              >
                <Truck className="w-4 h-4" />
                <span>Deliveries</span>
              </Button>
              <Button 
                variant="ghost" 
                onClick={() => onNavigate('certificates')}
                className="flex items-center space-x-2"
              >
                <Award className="w-4 h-4" />
                <span>Certificates</span>
              </Button>
              {(user.role === 'manager' || user.role === 'admin' || user.role === 'business-admin' || user.role === 'super-admin') && (
                <Button 
                  variant="ghost" 
                  onClick={() => onNavigate('my-business')}
                  className="flex items-center space-x-2"
                >
                  <Building2 className="w-4 h-4" />
                  <span>My Business</span>
                </Button>
              )}
              {(user.role === 'admin' || user.role === 'super-admin') && (
                <Button 
                  variant="ghost" 
                  onClick={() => onNavigate('admin')}
                  className="flex items-center space-x-2"
                >
                  <Settings className="w-4 h-4" />
                  <span>Admin</span>
                </Button>
              )}
              <div className="flex items-center space-x-3 border-l pl-4">
                <CompactLanguageSelector 
                  onLanguageChange={setLanguage}
                  selectedLanguage={currentLanguage}
                />
                <div className="flex items-center space-x-2">
                  <User className="w-4 h-4" />
                  <span className="text-sm font-medium">{user.name}</span>
                  <Badge variant={user.role === 'admin' || user.role === 'super-admin' ? 'default' : 'outline'} className="text-xs">
                    {user.role === 'business-admin' ? 'Business Admin' : user.role}
                  </Badge>
                </div>
                <Button variant="outline" size="sm" onClick={onLogout}>
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign Out
                </Button>
              </div>
            </>
          ) : (
            <>
              <CompactLanguageSelector 
                onLanguageChange={setLanguage}
                selectedLanguage={currentLanguage}
              />
              <Button variant="ghost" onClick={() => document.getElementById('features-section')?.scrollIntoView({ behavior: 'smooth' })}>
                Features
              </Button>
              <Button variant="ghost" onClick={() => document.getElementById('pricing-section')?.scrollIntoView({ behavior: 'smooth' })}>
                Pricing
              </Button>
              <Button variant="outline" size="sm" onClick={() => onNavigate('login')}>
                Sign In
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
};

export default AppHeader;