import React, { useState } from 'react';
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Shield, Users, User, Globe, Languages } from "lucide-react";
import { useLanguage } from '../utils/languageContext';
import { Language, languageNames, getLanguageFlag } from '../utils/translations';
import mygieneLogoGreen from 'figma:asset/4ba7ae42286d806cfbb608507977e3d4c55a569c.png';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface AppUser {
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

interface EnhancedLoginProps {
  onLogin: (user: AppUser) => void;
  onCancel: () => void;
}

// Language Selector Component
const LanguageSelector = ({ onLanguageChange, selectedLanguage, compact = false }: {
  onLanguageChange: (language: Language) => void;
  selectedLanguage: Language;
  compact?: boolean;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const languages: Language[] = ['en', 'ga', 'fr', 'de', 'es'];

  if (compact) {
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
            
            <div className="border-t pt-2 pb-2">
              <button
                onClick={() => {
                  onLanguageChange('en');
                  setIsOpen(false);
                }}
                className="w-full px-4 py-2 text-left hover:bg-muted transition-colors text-sm text-muted-foreground"
              >
                🇬🇧 Switch to English
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Languages className="w-5 h-5" />
          <span>Select Your Language / Roghnaigh Do Theanga</span>
        </CardTitle>
        <CardDescription>
          Choose your preferred language for the platform
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {languages.map((lang) => (
          <button
            key={lang}
            onClick={() => onLanguageChange(lang)}
            className={`w-full p-4 border rounded-lg text-left transition-all hover:shadow-md ${
              selectedLanguage === lang 
                ? 'border-green-500 bg-green-50 shadow-sm' 
                : 'border-border hover:border-green-300'
            }`}
          >
            <div className="flex items-center space-x-4">
              <span className="text-2xl">{getLanguageFlag(lang)}</span>
              <div>
                <div className="font-medium">{languageNames[lang]}</div>
                {lang === 'ga' && (
                  <div className="text-sm text-muted-foreground">Irish / Gaeilge</div>
                )}
                {lang === 'en' && (
                  <div className="text-sm text-muted-foreground">Default platform language</div>
                )}
              </div>
            </div>
          </button>
        ))}
      </CardContent>
    </Card>
  );
};

export const EnhancedLogin = ({ onLogin, onCancel }: EnhancedLoginProps) => {
  const { t, setLanguage, currentLanguage } = useLanguage();
  const [showLanguageSelection, setShowLanguageSelection] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState<Language>(currentLanguage);
  const [isLogin, setIsLogin] = useState(true);
  const [showPasswordReset, setShowPasswordReset] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error' | 'info'>('info');
  
  // Check if we're in demo mode
  const isDemoMode = !projectId || projectId === 'your-project-id' || !publicAnonKey || publicAnonKey === 'your-anon-key';
  
  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [businessType, setBusinessType] = useState('restaurant');

  const handleLanguageChange = (language: Language) => {
    setSelectedLanguage(language);
    setLanguage(language);
    setShowLanguageSelection(false);
  };

  const showMessage = (msg: string, type: 'success' | 'error' | 'info' = 'info') => {
    setMessage(msg);
    setMessageType(type);
    setTimeout(() => setMessage(''), 5000);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      showMessage('Please enter both email and password', 'error');
      return;
    }

    // Check if Supabase is configured - if not, use demo mode
    if (!projectId || projectId === 'your-project-id' || !publicAnonKey || publicAnonKey === 'your-anon-key') {
      // Demo mode - simulate login
      showMessage('Demo mode: Logging in with sample account...', 'info');
      setTimeout(() => {
        const demoUser: AppUser = {
          id: 'demo-user-1',
          name: 'Demo Business Owner',
          email: email,
          role: 'business-admin',
          company: 'Demo Restaurant',
          businessId: 'demo-business-123',
          language: selectedLanguage,
          trainingProgress: {
            level1: { completed: 1, total: 6, percentage: 17 },
            level2: { completed: 0, total: 8, percentage: 0 },
            level3: { completed: 0, total: 12, percentage: 0 }
          }
        };
        
        // Store demo session
        localStorage.setItem('mygiene_access_token', 'demo-token');
        localStorage.setItem('mygiene_current_user', JSON.stringify(demoUser));
        
        onLogin(demoUser);
        setIsLoading(false);
      }, 1000);
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-5325782b/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`
        },
        body: JSON.stringify({ email, password })
      });

      const result = await response.json();
      
      if (result.success && result.user) {
        // Store session
        localStorage.setItem('mygiene_access_token', result.accessToken);
        localStorage.setItem('mygiene_current_user', JSON.stringify(result.user));
        
        // Convert to app User format
        const user: AppUser = {
          id: result.user.id,
          name: result.user.fullName,
          email: result.user.email,
          role: result.user.role,
          company: result.user.businessName,
          businessId: result.user.businessId,
          language: selectedLanguage,
          trainingProgress: result.user.trainingProgress || {
            level1: { completed: 0, total: 6, percentage: 0 },
            level2: { completed: 0, total: 8, percentage: 0 },
            level3: { completed: 0, total: 12, percentage: 0 }
          }
        };
        
        onLogin(user);
      } else {
        showMessage(result.error || 'Login failed', 'error');
      }
    } catch (error) {
      console.error('Login error:', error);
      showMessage('Login failed. Please check your connection and try again.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || !fullName || !businessName) {
      showMessage('Please fill in all required fields', 'error');
      return;
    }

    if (password.length < 6) {
      showMessage('Password must be at least 6 characters long', 'error');
      return;
    }

    // Check if Supabase is configured - if not, use demo mode
    if (!projectId || projectId === 'your-project-id' || !publicAnonKey || publicAnonKey === 'your-anon-key') {
      // Demo mode - simulate registration
      showMessage('Demo mode: Creating demo business account...', 'info');
      setTimeout(() => {
        showMessage('Demo registration successful! You can now sign in.', 'success');
        setIsLogin(true);
        // Clear form
        setPassword('');
        setIsLoading(false);
      }, 1000);
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-5325782b/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`
        },
        body: JSON.stringify({ 
          email, 
          password, 
          fullName, 
          businessName, 
          businessType 
        })
      });

      const result = await response.json();
      
      if (result.success) {
        showMessage('Registration successful! You can now sign in with your credentials.', 'success');
        setIsLogin(true);
        // Clear form
        setPassword('');
        setFullName('');
        setBusinessName('');
      } else {
        showMessage(result.error || 'Registration failed', 'error');
      }
    } catch (error) {
      console.error('Registration error:', error);
      showMessage('Registration failed. Please check your connection and try again.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      showMessage('Please enter your email address', 'error');
      return;
    }

    // Check if Supabase is configured - if not, use demo mode
    if (!projectId || projectId === 'your-project-id' || !publicAnonKey || publicAnonKey === 'your-anon-key') {
      // Demo mode - simulate password reset
      showMessage('Demo mode: Password reset instructions would be sent to your email.', 'success');
      setTimeout(() => {
        setShowPasswordReset(false);
        setIsLoading(false);
      }, 1000);
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-5325782b/auth/reset-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`
        },
        body: JSON.stringify({ email })
      });

      const result = await response.json();
      
      if (result.success) {
        showMessage('Password reset instructions have been sent to your email.', 'success');
        setShowPasswordReset(false);
      } else {
        showMessage(result.error || 'Password reset failed', 'error');
      }
    } catch (error) {
      console.error('Password reset error:', error);
      showMessage('Password reset failed. Please try again.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  if (showLanguageSelection) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center">
            <img src={mygieneLogoGreen} alt="Mygiene.ie" className="h-12 mx-auto mb-4" />
          </div>
          <LanguageSelector 
            onLanguageChange={handleLanguageChange}
            selectedLanguage={selectedLanguage}
          />
          <Button 
            variant="outline" 
            className="w-full" 
            onClick={() => setShowLanguageSelection(false)}
          >
            {t('auth.backToHome')}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex items-center justify-between mb-4">
            <img src={mygieneLogoGreen} alt="Mygiene.ie" className="h-12" />
            <LanguageSelector 
              onLanguageChange={handleLanguageChange}
              selectedLanguage={selectedLanguage}
              compact
            />
          </div>
          <div className="mb-4">
            <Badge className="bg-green-100 text-green-800 border-green-200 px-3 py-1 mb-2">
              <Shield className="w-3 h-3 mr-1" />
              HACCP+ Certified Platform
            </Badge>
          </div>
          <CardTitle>
            {showPasswordReset ? 'Reset Password' : isLogin ? t('auth.welcome') : 'Create Business Account'}
          </CardTitle>
          <CardDescription>
            {showPasswordReset 
              ? 'Enter your email to receive reset instructions'
              : isLogin 
                ? 'Access your proprietary HACCP+ compliance dashboard'
                : 'Join Ireland\'s industry-leading HACCP+ certification platform'
            }
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isDemoMode && (
            <div className="p-3 rounded-md text-sm bg-yellow-100 text-yellow-800 border border-yellow-200">
              <strong>Demo Mode:</strong> Authentication system not configured. Any email/password will work for demonstration.
            </div>
          )}
          
          {message && (
            <div className={`p-3 rounded-md text-sm ${
              messageType === 'success' ? 'bg-green-100 text-green-700 border border-green-200' :
              messageType === 'error' ? 'bg-red-100 text-red-700 border border-red-200' :
              'bg-blue-100 text-blue-700 border border-blue-200'
            }`}>
              {message}
            </div>
          )}

          <form onSubmit={showPasswordReset ? handlePasswordReset : isLogin ? handleLogin : handleRegister}>
            <div className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium">{t('auth.email')}</label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your.email@company.com"
                  className="w-full px-3 py-2 border border-border rounded-md bg-background"
                  required
                />
              </div>

              {!showPasswordReset && (
                <div className="space-y-2">
                  <label htmlFor="password" className="text-sm font-medium">{t('auth.password')}</label>
                  <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={isLogin ? "Enter your password" : "Create a strong password (min 6 characters)"}
                    className="w-full px-3 py-2 border border-border rounded-md bg-background"
                    required
                  />
                </div>
              )}

              {!isLogin && !showPasswordReset && (
                <>
                  <div className="space-y-2">
                    <label htmlFor="fullName" className="text-sm font-medium">Your Full Name</label>
                    <input
                      id="fullName"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full px-3 py-2 border border-border rounded-md bg-background"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="businessName" className="text-sm font-medium">Business Name</label>
                    <input
                      id="businessName"
                      type="text"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="Enter your business name"
                      className="w-full px-3 py-2 border border-border rounded-md bg-background"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="businessType" className="text-sm font-medium">Business Type</label>
                    <select
                      id="businessType"
                      value={businessType}
                      onChange={(e) => setBusinessType(e.target.value)}
                      className="w-full px-3 py-2 border border-border rounded-md bg-background"
                    >
                      <option value="restaurant">Restaurant</option>
                      <option value="cafe">Café</option>
                      <option value="hotel">Hotel</option>
                      <option value="catering">Catering Company</option>
                      <option value="retail">Food Retail</option>
                      <option value="manufacturing">Food Manufacturing</option>
                      <option value="other">Other Food Business</option>
                    </select>
                  </div>
                </>
              )}

              <Button 
                type="submit"
                disabled={isLoading}
                className="w-full bg-green-600 hover:bg-green-700"
              >
                {isLoading ? 'Processing...' : 
                 showPasswordReset ? 'Send Reset Email' :
                 isLogin ? t('auth.signIn') : 'Create Account'}
              </Button>
            </div>
          </form>

          <div className="space-y-2">
            <Button variant="outline" className="w-full" onClick={onCancel}>
              {t('auth.backToHome')}
            </Button>

            {!showPasswordReset && (
              <Button 
                variant="ghost" 
                className="w-full" 
                onClick={() => setIsLogin(!isLogin)}
              >
                {isLogin ? "Don't have an account? Register your business" : "Already have an account? Sign in"}
              </Button>
            )}

            {isLogin && !showPasswordReset && (
              <>
                <Button 
                  variant="ghost" 
                  className="w-full text-sm" 
                  onClick={() => setShowPasswordReset(true)}
                >
                  Forgot your password?
                </Button>
                
                <div className="border-t pt-2">
                  <p className="text-xs text-muted-foreground mb-2">Demo Access Options:</p>
                  <div className="space-y-1">
                    <Button 
                      variant="ghost" 
                      className="w-full text-sm bg-blue-50 hover:bg-blue-100" 
                      onClick={() => {
                        const adminUser: AppUser = {
                          id: 'admin-user-1',
                          name: 'System Administrator',
                          email: 'admin@mygiene.ie',
                          role: 'super-admin',
                          company: 'Mygiene.ie Platform',
                          businessId: 'admin-business-001',
                          language: selectedLanguage,
                          trainingProgress: {
                            level1: { completed: 6, total: 6, percentage: 100 },
                            level2: { completed: 8, total: 8, percentage: 100 },
                            level3: { completed: 12, total: 12, percentage: 100 }
                          }
                        };
                        
                        localStorage.setItem('mygiene_access_token', 'admin-demo-token');
                        localStorage.setItem('mygiene_current_user', JSON.stringify(adminUser));
                        onLogin(adminUser);
                      }}
                    >
                      <Shield className="w-3 h-3 mr-1" />
                      Sign in as Platform Admin
                    </Button>
                    
                    <Button 
                      variant="ghost" 
                      className="w-full text-sm bg-green-50 hover:bg-green-100" 
                      onClick={() => {
                        const managerUser: AppUser = {
                          id: 'manager-user-1',
                          name: 'Restaurant Manager',
                          email: 'manager@demo-restaurant.ie',
                          role: 'manager',
                          company: 'Demo Restaurant Ltd',
                          businessId: 'demo-business-456',
                          language: selectedLanguage,
                          trainingProgress: {
                            level1: { completed: 4, total: 6, percentage: 67 },
                            level2: { completed: 2, total: 8, percentage: 25 },
                            level3: { completed: 0, total: 12, percentage: 0 }
                          }
                        };
                        
                        localStorage.setItem('mygiene_access_token', 'manager-demo-token');
                        localStorage.setItem('mygiene_current_user', JSON.stringify(managerUser));
                        onLogin(managerUser);
                      }}
                    >
                      <Users className="w-3 h-3 mr-1" />
                      Sign in as Manager
                    </Button>
                    
                    <Button 
                      variant="ghost" 
                      className="w-full text-sm bg-orange-50 hover:bg-orange-100" 
                      onClick={() => {
                        const employeeUser: AppUser = {
                          id: 'employee-user-1',
                          name: 'Kitchen Staff Member',
                          email: 'staff@demo-restaurant.ie',
                          role: 'employee',
                          company: 'Demo Restaurant Ltd',
                          businessId: 'demo-business-456',
                          language: selectedLanguage,
                          trainingProgress: {
                            level1: { completed: 1, total: 6, percentage: 17 },
                            level2: { completed: 0, total: 8, percentage: 0 },
                            level3: { completed: 0, total: 12, percentage: 0 }
                          }
                        };
                        
                        localStorage.setItem('mygiene_access_token', 'employee-demo-token');
                        localStorage.setItem('mygiene_current_user', JSON.stringify(employeeUser));
                        onLogin(employeeUser);
                      }}
                    >
                      <User className="w-3 h-3 mr-1" />
                      Sign in as Employee
                    </Button>
                  </div>
                </div>
              </>
            )}

            {showPasswordReset && (
              <Button 
                variant="ghost" 
                className="w-full text-sm" 
                onClick={() => setShowPasswordReset(false)}
              >
                Back to sign in
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};