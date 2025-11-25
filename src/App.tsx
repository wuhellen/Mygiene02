import React, { useState, useEffect } from 'react';
import { LanguageProvider } from './utils/languageContext';
import { getUserSession, clearUserSession } from './utils/supabaseClient';
import { User as AppUser, View, TemperatureLog, CourseProgress, Certificate } from './types';
import haccpLogo from './assets/a6facb693f3c3f0c8a3619e9cc4ea8e904136387.png';

// Import essential components
import { LoadingScreen } from './components/LoadingScreen';
import { HomePage } from './components/HomePage';
import { LoginForm } from './components/LoginForm';
import { Button } from './components/ui/button';
import { SimpleNotification, NotificationMessage, notificationService } from './components/SimpleNotification';

// Import dashboard components directly for better reliability
import { MainDashboard } from './components/MainDashboard';
import { TemperatureLogging } from './components/TemperatureLogging';
import { TrainingDashboard } from './components/TrainingDashboard';
import { ComprehensiveAdminDashboard } from './components/ComprehensiveAdminDashboard';
import { WorkingAdminDashboard } from './components/WorkingAdminDashboard';
import { ImprovedAdminDashboardV2 } from './components/ImprovedAdminDashboardV2';
import { UserOnboarding } from './components/UserOnboarding';
import { AdminOnboarding } from './components/AdminOnboarding';
import { WelcomeDashboard } from './components/WelcomeDashboard';

// Simple error boundary component
class SimpleErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback?: React.ReactNode },
  { hasError: boolean; error?: Error }
> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.error('Error boundary caught error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="min-h-screen flex items-center justify-center px-4 py-12">
          <div className="text-center space-y-4">
            <h2 className="text-xl font-semibold text-red-600">Something went wrong</h2>
            <p className="text-muted-foreground">Please reload the page to try again.</p>
            <Button onClick={() => window.location.reload()} className="bg-green-600 hover:bg-green-700">
              Reload Page
            </Button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// Main App Component
export default function App() {
  const [currentView, setCurrentView] = useState<View>('home');
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [temperatureLogs, setTemperatureLogs] = useState<TemperatureLog[]>([]);
  const [courseProgress, setCourseProgress] = useState<CourseProgress[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [simpleNotifications, setSimpleNotifications] = useState<NotificationMessage[]>([]);
  const [onboardingToken, setOnboardingToken] = useState<string | null>(null);
  const [needsAdminOnboarding, setNeedsAdminOnboarding] = useState(false);
  const [showWelcomeDashboard, setShowWelcomeDashboard] = useState(false);
  


  // Setup notification service
  useEffect(() => {
    const unsubscribe = notificationService.subscribe(setSimpleNotifications);
    return unsubscribe;
  }, []);

  useEffect(() => {
    // Basic app initialization
    const initializeApp = async () => {
      try {
        setError(null);
        
        // Check if this is an onboarding flow
        const urlParams = new URLSearchParams(window.location.search);
        const invitationToken = urlParams.get('token');
        const inviteTokenParam = urlParams.get('invitation_token'); // Alternative parameter name
        const type = urlParams.get('type'); // Supabase adds type=invite for invitations
        
        // Detect invitation flow through multiple methods
        const isInvitation = invitationToken || inviteTokenParam || type === 'invite' || 
                           window.location.pathname.includes('onboarding') ||
                           window.location.hash.includes('invite') ||
                           window.location.hash.includes('onboard');
        
        const finalToken = invitationToken || inviteTokenParam;
        
        if (isInvitation && finalToken) {
          console.log('Onboarding flow detected with token:', finalToken);
          setOnboardingToken(finalToken);
          setCurrentView('onboarding');
          setIsLoading(false);
          return;
        }
        
        // Also check if there's a Supabase auth callback with invitation data
        if (window.location.hash.includes('access_token') && window.location.hash.includes('invite')) {
          // This is likely a Supabase invitation callback
          const hashParams = new URLSearchParams(window.location.hash.substring(1));
          const accessToken = hashParams.get('access_token');
          if (accessToken) {
            console.log('Supabase invitation callback detected');
            // We'll handle this in the UserOnboarding component
            setOnboardingToken('supabase_callback');
            setCurrentView('onboarding');
            setIsLoading(false);
            return;
          }
        }
        
        // Check for existing session
        try {
          const { user, accessToken } = getUserSession();
          if (user && accessToken) {
            console.log('Found existing session for user:', user.email);

            
            // Map API user format to App user format
            const mappedUser = {
              id: user.id || '',
              name: user.fullName || (user as any).name || '',
              email: user.email || '',
              role: user.role || 'employee',
              company: user.businessName || (user as any).company || '',
              businessId: user.businessId || ''
            };
            
            console.log('Mapped user:', mappedUser);
            setCurrentUser(mappedUser);
            setCurrentView('main-dashboard');

          } else {
            console.log('No valid session found');

          }
        } catch (sessionError) {
          console.warn('Session retrieval error:', sessionError);

          clearUserSession();
        }
      } catch (error) {
        console.error('App initialization error:', error);
        setError('Failed to initialize app. Please reload the page.');
      } finally {
        setIsLoading(false);

      }
    };

    initializeApp();
  }, []);

  const handleLogin = (user: AppUser, isNewRegistration = false) => {
    try {
      console.log('Handling login for user:', user, 'isNewRegistration:', isNewRegistration);

      setCurrentUser(user);
      setError(null);
      
      // Check if this is a new admin/business-admin registration that needs onboarding
      if (isNewRegistration && ['admin', 'business-admin', 'super-admin'].includes(user.role) && !user.id.toString().startsWith('demo')) {
        console.log('New admin registration detected, starting onboarding');
        setNeedsAdminOnboarding(true);
        setCurrentView('admin-onboarding');
        notificationService.success(`Welcome to HACCP+, ${user.name}! Let's set up your business.`);
      } else {
        setCurrentView('main-dashboard');
        
        // Show role information for live users
        if (user.id && !user.id.toString().startsWith('demo')) {
          notificationService.success(`Welcome back, ${user.name}! You are logged in as ${user.role.replace('-', ' ')}.`);
        } else {
          notificationService.success(`Welcome to demo mode, ${user.name}!`);
        }
      }
      
      console.log('Login completed, user set, view changed');

    } catch (error) {
      console.error('Login handler error:', error);
      setError('An error occurred during login. Please try again.');
    }
  };

  const handleLogout = () => {
    try {
      clearUserSession();
      setCurrentUser(null);
      setCurrentView('home');
      setError(null);
      setTemperatureLogs([]);
      setCourseProgress([]);
      setCertificates([]);
      notificationService.success('Logged out successfully');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const handleLogTemperature = async (log: Omit<TemperatureLog, 'id' | 'userId' | 'userName'>) => {
    if (!currentUser) {
      notificationService.error('Please log in to record temperatures');
      return;
    }
    
    try {
      // Create a mock temperature log for demo purposes
      const newLog: TemperatureLog = {
        id: Date.now().toString(),
        userId: currentUser.id,
        userName: currentUser.name,
        businessId: currentUser.businessId || '',
        date: new Date(),
        zone: log.zone,
        equipmentType: log.equipmentType,
        temperature: log.temperature,
        isCompliant: log.temperature >= -18 && log.temperature <= 5, // Basic compliance check
        notes: log.notes
      };
      
      setTemperatureLogs(prev => [newLog, ...prev]);
      notificationService.success(`${newLog.temperature}°C recorded for ${newLog.zone}`, 'Temperature logged successfully');
    } catch (error) {
      console.error('Temperature logging error:', error);
      notificationService.error('Failed to log temperature. Please try again.');
    }
  };

  const handleStartModule = (moduleId: string) => {
    setCourseProgress(prev => {
      const existing = prev.find(p => p.moduleId === moduleId);
      if (existing) return prev;
      return [...prev, { moduleId, completed: false, quizScores: [] }];
    });
    notificationService.info(`Started ${moduleId}`);
  };

  const handleCompleteModule = async (moduleId: string, quizScore: number) => {
    setCourseProgress(prev => {
      return prev.map(p => 
        p.moduleId === moduleId 
          ? { ...p, completed: true, quizScores: [...p.quizScores, quizScore], completedAt: new Date() }
          : p
      );
    });
    notificationService.success(`You scored ${quizScore}% on ${moduleId}`, 'Module completed!');
  };

  const handleOnboardingComplete = (user: AppUser, accessToken?: string) => {
    try {
      console.log('Onboarding completed for user:', user);
      
      // Save session if accessToken is provided
      if (accessToken) {
        localStorage.setItem('haccp_user', JSON.stringify(user));
        localStorage.setItem('haccp_access_token', accessToken);
      }
      
      setCurrentUser(user);
      setCurrentView('main-dashboard');
      setOnboardingToken(null);
      
      // Clear URL parameters
      window.history.replaceState({}, document.title, window.location.pathname);
      
      notificationService.success(`Welcome to HACCP+, ${user.name}! Your account has been set up successfully.`);
    } catch (error) {
      console.error('Onboarding completion error:', error);
      setError('An error occurred while completing your setup. Please try again.');
    }
  };

  const handleAdminOnboardingComplete = () => {
    try {
      console.log('Admin onboarding completed');
      setNeedsAdminOnboarding(false);
      setShowWelcomeDashboard(true);
      setCurrentView('welcome-dashboard');
      notificationService.success('Your business setup is complete! Welcome to HACCP+.');
    } catch (error) {
      console.error('Admin onboarding completion error:', error);
      setError('An error occurred while completing your business setup. Please try again.');
    }
  };

  const handleWelcomeDashboardComplete = () => {
    try {
      console.log('Welcome dashboard completed');
      setShowWelcomeDashboard(false);
      setCurrentView('main-dashboard');
    } catch (error) {
      console.error('Welcome dashboard completion error:', error);
      setError('An error occurred while navigating to the dashboard.');
    }
  };

  const handleOnboardingError = (error: string) => {
    setError(error);
    setCurrentView('home');
    setOnboardingToken(null);
    
    // Clear URL parameters
    window.history.replaceState({}, document.title, window.location.pathname);
  };

  if (isLoading) {
    return (
      <LanguageProvider initialLanguage="en">
        <LoadingScreen />
      </LanguageProvider>
    );
  }

  return (
    <SimpleErrorBoundary>
      <LanguageProvider initialLanguage="en">
        {/* Simple notification system */}
        <SimpleNotification 
          notifications={simpleNotifications}
          onDismiss={notificationService.dismiss.bind(notificationService)}
        />
        
        {/* Show any critical errors */}
        {error && (
          <div className="fixed top-4 left-4 z-40">
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded max-w-md">
              <div className="flex justify-between items-center">
                <span className="text-sm">{error}</span>
                <button
                  onClick={() => setError(null)}
                  className="ml-2 text-red-700 hover:text-red-900"
                >
                  ×
                </button>
              </div>
            </div>
          </div>
        )}
        


        {currentView === 'home' && (
          <SimpleErrorBoundary>
            <HomePage onNavigateToLogin={() => setCurrentView('login')} />
          </SimpleErrorBoundary>
        )}

        {currentView === 'login' && (
          <SimpleErrorBoundary>
            <LoginForm 
              onLogin={handleLogin}
              onCancel={() => setCurrentView('home')}
            />
          </SimpleErrorBoundary>
        )}

        {currentView === 'onboarding' && onboardingToken && (
          <SimpleErrorBoundary>
            <UserOnboarding
              token={onboardingToken}
              onComplete={handleOnboardingComplete}
              onError={handleOnboardingError}
            />
          </SimpleErrorBoundary>
        )}

        {currentView === 'admin-onboarding' && currentUser && needsAdminOnboarding && (
          <SimpleErrorBoundary>
            <AdminOnboarding
              user={currentUser}
              onComplete={handleAdminOnboardingComplete}
            />
          </SimpleErrorBoundary>
        )}

        {currentView === 'welcome-dashboard' && currentUser && showWelcomeDashboard && (
          <SimpleErrorBoundary>
            <WelcomeDashboard
              user={currentUser}
              onContinue={handleWelcomeDashboardComplete}
            />
          </SimpleErrorBoundary>
        )}

        {currentView === 'main-dashboard' && currentUser && (
          <SimpleErrorBoundary 
            fallback={
              <div className="min-h-screen flex items-center justify-center px-4 py-12">
                <div className="text-center space-y-4">
                  <h2 className="text-xl font-semibold text-red-600">Dashboard Loading Error</h2>
                  <p className="text-muted-foreground">There was an issue loading the main dashboard.</p>
                  <div className="space-x-2">
                    <Button onClick={() => window.location.reload()} className="bg-green-600 hover:bg-green-700">
                      Reload Page
                    </Button>
                    <Button onClick={handleLogout} variant="outline">
                      Logout & Try Again
                    </Button>
                  </div>
                </div>
              </div>
            }
          >
            <div className="min-h-screen bg-background">
              <div className="bg-white border-b border-border">
                <div className="container mx-auto px-4 py-3 flex justify-between items-center">
                  <div className="flex items-center space-x-4">
                    <img src={haccpLogo} alt="HACCP+" className="h-8" />
                    <span className="text-sm text-muted-foreground">•</span>
                    <span className="text-sm text-muted-foreground">{currentUser.email}</span>
                    <span className="text-sm text-muted-foreground">•</span>
                    <span className="text-sm bg-green-100 text-green-800 px-2 py-1 rounded-full capitalize">
                      {currentUser.role.replace('-', ' ')}
                    </span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <button 
                      onClick={handleLogout} 
                      className="px-3 py-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Logout
                    </button>
                  </div>
                </div>
              </div>
              
              <MainDashboard 
                user={currentUser}
                business={currentUser.businessId ? {
                  id: currentUser.businessId,
                  name: currentUser.company || 'Your Business',
                  businessType: 'Restaurant/Food Service',
                  customZones: []
                } : undefined}
                courseProgress={courseProgress}
                temperatureLogs={temperatureLogs}
                onNavigateToTraining={() => setCurrentView('training-dashboard')}
                onNavigateToLogging={() => setCurrentView('temperature-logging')}
                onNavigateToCertificates={() => setCurrentView('certificates')}
                onNavigateToReports={() => notificationService.info('Reports coming soon!')}
                onNavigateToAdmin={() => setCurrentView('admin-dashboard')}
              />
            </div>
          </SimpleErrorBoundary>
        )}

        {currentView === 'temperature-logging' && currentUser && (
          <SimpleErrorBoundary>
            <div className="min-h-screen bg-background">
              <div className="bg-white border-b border-border">
                <div className="container mx-auto px-4 py-3 flex justify-between items-center">
                  <div className="flex items-center space-x-4">
                    <img src={haccpLogo} alt="HACCP+" className="h-8" />
                    <span className="text-sm text-muted-foreground">•</span>
                    <span className="text-lg font-semibold text-green-600">Temperature Logging</span>
                    <span className="text-sm text-muted-foreground">•</span>
                    <span className="text-sm bg-green-100 text-green-800 px-2 py-1 rounded-full capitalize">
                      {currentUser.role.replace('-', ' ')}
                    </span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentView('main-dashboard')}
                    >
                      Back to Dashboard
                    </Button>
                    <button onClick={handleLogout} className="text-sm text-muted-foreground">Logout</button>
                  </div>
                </div>
              </div>
              
              <TemperatureLogging
                user={currentUser}
                temperatureLogs={temperatureLogs}
                onLogTemperature={handleLogTemperature}
                onBack={() => setCurrentView('main-dashboard')}
              />
            </div>
          </SimpleErrorBoundary>
        )}

        {currentView === 'training-dashboard' && currentUser && (
          <SimpleErrorBoundary>
            <div className="min-h-screen bg-background">
              <div className="bg-white border-b border-border">
                <div className="container mx-auto px-4 py-3 flex justify-between items-center">
                  <div className="flex items-center space-x-4">
                    <img src={haccpLogo} alt="HACCP+" className="h-8" />
                    <span className="text-sm text-muted-foreground">•</span>
                    <span className="text-lg font-semibold text-green-600">Training</span>
                    <span className="text-sm text-muted-foreground">•</span>
                    <span className="text-sm bg-green-100 text-green-800 px-2 py-1 rounded-full capitalize">
                      {currentUser.role.replace('-', ' ')}
                    </span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentView('main-dashboard')}
                    >
                      Back to Dashboard
                    </Button>
                    <button onClick={handleLogout} className="text-sm text-muted-foreground">Logout</button>
                  </div>
                </div>
              </div>
              
              <TrainingDashboard
                user={currentUser}
                courseProgress={courseProgress}
                onStartModule={handleStartModule}
                onCompleteModule={handleCompleteModule}
                onNavigate={(view: string) => {
                  if (view === 'main-dashboard') {
                    setCurrentView('main-dashboard');
                  } else if (view === 'certificates') {
                    setCurrentView('certificates');
                  }
                }}
                onGenerateCertificate={() => notificationService.info('Certificate generation coming soon!')}
              />
            </div>
          </SimpleErrorBoundary>
        )}

        {currentView === 'certificates' && (
          <SimpleErrorBoundary>
            <div className="min-h-screen bg-background">
              <div className="bg-white border-b border-border">
                <div className="container mx-auto px-4 py-3 flex justify-between items-center">
                  <div className="flex items-center space-x-4">
                    <img src={haccpLogo} alt="HACCP+" className="h-8" />
                    <span className="text-sm text-muted-foreground">•</span>
                    <span className="text-lg font-semibold text-green-600">My Certificates</span>
                    <span className="text-sm text-muted-foreground">•</span>
                    <span className="text-sm bg-green-100 text-green-800 px-2 py-1 rounded-full capitalize">
                      {currentUser.role.replace('-', ' ')}
                    </span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentView('main-dashboard')}
                    >
                      Back to Dashboard
                    </Button>
                    <button onClick={handleLogout} className="text-sm text-muted-foreground">Logout</button>
                  </div>
                </div>
              </div>
              <div className="container mx-auto px-4 py-6">
                <div className="text-center py-12">
                  <p className="text-muted-foreground">No certificates available yet. Complete your training to earn certificates!</p>
                  <Button 
                    onClick={() => setCurrentView('training-dashboard')}
                    className="mt-4 bg-green-600 hover:bg-green-700"
                  >
                    Start Training
                  </Button>
                </div>
              </div>
            </div>
          </SimpleErrorBoundary>
        )}

        {currentView === 'admin-dashboard' && currentUser && ['admin', 'super-admin'].includes(currentUser.role) && !currentUser.id.toString().startsWith('demo') && (
          <SimpleErrorBoundary>
            <div className="min-h-screen bg-background">
              <div className="bg-white border-b border-border">
                <div className="container mx-auto px-4 py-3 flex justify-between items-center">
                  <div className="flex items-center space-x-4">
                    <img src={haccpLogo} alt="HACCP+" className="h-8" />
                    <span className="text-sm text-muted-foreground">•</span>
                    <span className="text-lg font-semibold text-green-600">Admin Dashboard</span>
                    <span className="text-sm text-muted-foreground">•</span>
                    <span className="text-sm bg-red-100 text-red-800 px-2 py-1 rounded-full capitalize">
                      {currentUser.role.replace('-', ' ')}
                    </span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentView('main-dashboard')}
                    >
                      Back to Dashboard
                    </Button>
                    <button onClick={handleLogout} className="text-sm text-muted-foreground">Logout</button>
                  </div>
                </div>
              </div>
              
              <ImprovedAdminDashboardV2
                user={currentUser}
                onNavigate={(view: string) => {
                  if (view === 'main-dashboard') {
                    setCurrentView('main-dashboard');
                  }
                }}
              />
            </div>
          </SimpleErrorBoundary>
        )}

        {/* Handle admin access for users without proper permissions */}
        {currentView === 'admin-dashboard' && currentUser && (
          (!['admin', 'super-admin'].includes(currentUser.role) || currentUser.id.toString().startsWith('demo')) && (
            <div className="min-h-screen bg-background">
              <div className="bg-white border-b border-border">
                <div className="container mx-auto px-4 py-3 flex justify-between items-center">
                  <div className="flex items-center space-x-4">
                    <img src={haccpLogo} alt="HACCP+" className="h-8" />
                    <span className="text-sm text-muted-foreground">•</span>
                    <span className="text-lg font-semibold text-red-600">Access Denied</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentView('main-dashboard')}
                    >
                      Back to Dashboard
                    </Button>
                    <button onClick={handleLogout} className="text-sm text-muted-foreground">Logout</button>
                  </div>
                </div>
              </div>
              <div className="container mx-auto px-4 py-12">
                <div className="text-center space-y-4">
                  <h2 className="text-xl font-semibold text-red-600">Admin Access Required</h2>
                  <p className="text-muted-foreground max-w-md mx-auto">
                    {currentUser.id.toString().startsWith('demo') 
                      ? 'Admin features are not available in demo mode. Please log in with a real admin account to access the admin dashboard.'
                      : 'You do not have administrator privileges. Only users with admin or super-admin roles can access this section.'
                    }
                  </p>
                  <div className="space-y-2">
                    <Button 
                      onClick={() => setCurrentView('main-dashboard')}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      Return to Main Dashboard
                    </Button>
                    {currentUser.id.toString().startsWith('demo') && (
                      <div className="mt-4">
                        <Button 
                          onClick={handleLogout}
                          variant="outline"
                        >
                          Exit Demo & Login as Admin
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )
        )}

      </LanguageProvider>
    </SimpleErrorBoundary>
  );
}