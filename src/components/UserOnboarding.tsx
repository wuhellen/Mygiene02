import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { AlertCircle, CheckCircle, Eye, EyeOff, UserPlus, Building2, Globe } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface OnboardingProps {
  token: string;
  onComplete: (user: any, accessToken?: string) => void;
  onError: (error: string) => void;
}

interface InvitationDetails {
  email: string;
  fullName: string;
  role: string;
  businessName: string;
  invitedBy: string;
  expiresAt: string;
}

export function UserOnboarding({ token, onComplete, onError }: OnboardingProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [loadingInvitation, setLoadingInvitation] = useState(true);
  const [invitation, setInvitation] = useState<InvitationDetails | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState('en');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  const languages = [
    { code: 'en', name: 'English' },
    { code: 'ga', name: 'Irish (Gaeilge)' },
    { code: 'es', name: 'Spanish (Español)' },
    { code: 'fr', name: 'French (Français)' },
    { code: 'de', name: 'German (Deutsch)' },
    { code: 'pt', name: 'Portuguese (Português)' },
    { code: 'pl', name: 'Polish (Polski)' }
  ];

  // Load invitation details on component mount
  useEffect(() => {
    if (token === 'supabase_callback') {
      handleSupabaseCallback();
    } else {
      loadInvitationDetails();
    }
  }, [token]);

  const handleSupabaseCallback = async () => {
    try {
      setLoadingInvitation(true);
      
      // Check URL parameters for invitation info
      const urlParams = new URLSearchParams(window.location.search);
      const invitationToken = urlParams.get('invitation_token');
      
      if (invitationToken) {
        // We have our custom invitation token, use it
        try {
          const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-5325782b/invitation/${invitationToken}`, {
            headers: {
              'Authorization': `Bearer ${publicAnonKey}`
            }
          });

          if (response.ok) {
            const data = await response.json();
            setInvitation(data.invitation);
            return;
          }
        } catch (error) {
          console.log('Custom invitation lookup failed, falling back to URL params');
        }
      }
      
      // Get user data from Supabase hash parameters
      const hashParams = new URLSearchParams(window.location.hash.substring(1));
      const accessToken = hashParams.get('access_token');
      
      if (!accessToken) {
        // Try to extract from URL parameters as fallback
        const email = urlParams.get('email') || '';
        const fullName = urlParams.get('full_name') || 'New User';
        const role = urlParams.get('role') || 'employee';
        const businessName = urlParams.get('business_name') || 'Your Business';
        
        if (email) {
          const inviteData: InvitationDetails = {
            email,
            fullName,
            role,
            businessName,
            invitedBy: 'Administrator',
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
          };
          setInvitation(inviteData);
          return;
        }
        
        throw new Error('No access token or invitation information found in invitation link');
      }

      // Try to get user info from Supabase
      const response = await fetch(`https://${projectId}.supabase.co/auth/v1/user`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to get user information from invitation');
      }

      const userData = await response.json();
      
      // Create invitation details from Supabase user data
      const inviteData: InvitationDetails = {
        email: userData.email || '',
        fullName: userData.user_metadata?.full_name || 'New User',
        role: userData.user_metadata?.role || 'employee',
        businessName: userData.user_metadata?.business_name || 'Your Business',
        invitedBy: userData.user_metadata?.invited_by || 'Administrator',
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 24 hours from now
      };

      setInvitation(inviteData);
      
      // Store the access token for later use
      localStorage.setItem('supabase_invite_token', accessToken);
      
    } catch (error) {
      console.error('Failed to handle Supabase callback:', error);
      onError(error instanceof Error ? error.message : 'Failed to process invitation');
    } finally {
      setLoadingInvitation(false);
    }
  };

  const loadInvitationDetails = async () => {
    try {
      setLoadingInvitation(true);
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-5325782b/invitation/${token}`, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to load invitation');
      }

      const data = await response.json();
      setInvitation(data.invitation);
    } catch (error) {
      console.error('Failed to load invitation:', error);
      onError(error instanceof Error ? error.message : 'Failed to load invitation details');
    } finally {
      setLoadingInvitation(false);
    }
  };

  const validateForm = () => {
    const errors: string[] = [];

    if (!password) {
      errors.push('Password is required');
    } else if (password.length < 6) {
      errors.push('Password must be at least 6 characters long');
    }

    if (!confirmPassword) {
      errors.push('Please confirm your password');
    } else if (password !== confirmPassword) {
      errors.push('Passwords do not match');
    }

    setValidationErrors(errors);
    return errors.length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      if (token === 'supabase_callback') {
        // Handle Supabase native invitation flow
        const inviteToken = localStorage.getItem('supabase_invite_token');
        if (!inviteToken) {
          throw new Error('Invitation session expired. Please use the invitation link again.');
        }

        // Update user password through Supabase
        const updateResponse = await fetch(`https://${projectId}.supabase.co/auth/v1/user`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${inviteToken}`
          },
          body: JSON.stringify({
            password: password,
            data: {
              preferred_language: preferredLanguage,
              onboarding_completed: true
            }
          })
        });

        if (!updateResponse.ok) {
          throw new Error('Failed to set password. Please try again.');
        }

        const userData = await updateResponse.json();
        
        // Create user object for the app
        const appUser = {
          id: userData.id,
          name: userData.user_metadata?.full_name || invitation?.fullName || 'User',
          email: userData.email,
          role: userData.user_metadata?.role || invitation?.role || 'employee',
          company: userData.user_metadata?.business_name || invitation?.businessName || 'Your Business',
          businessId: userData.user_metadata?.business_id || ''
        };

        // Clean up temporary storage
        localStorage.removeItem('supabase_invite_token');
        
        onComplete(appUser, inviteToken);
      } else {
        // Handle our custom invitation system or Supabase invitation without access token
        const requestBody: any = {
          token,
          password,
          preferredLanguage
        };

        // If we're handling a Supabase callback without a stored token, include user details
        if (invitation && token === 'supabase_callback') {
          requestBody.email = invitation.email;
          requestBody.fullName = invitation.fullName;
          requestBody.role = invitation.role;
          requestBody.businessId = 'temp-business-id'; // You might need to extract this from URL params
        }

        const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-5325782b/auth/complete-onboarding`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`
          },
          body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to complete onboarding');
        }

        const data = await response.json();
        
        if (data.success) {
          onComplete(data.user, data.accessToken);
        } else {
          throw new Error(data.error || 'Onboarding failed');
        }
      }
    } catch (error) {
      console.error('Onboarding error:', error);
      setError(error instanceof Error ? error.message : 'Failed to complete account setup');
    } finally {
      setIsLoading(false);
    }
  };

  if (loadingInvitation) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-muted/30">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading invitation details...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!invitation) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-muted/30">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <AlertCircle className="h-12 w-12 text-red-500 mx-auto" />
              <h2 className="text-xl font-semibold text-red-600">Invalid Invitation</h2>
              <p className="text-muted-foreground">
                This invitation link is invalid or has expired. Please contact your administrator for a new invitation.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-muted/30">
      <div className="w-full max-w-md space-y-6">
        {/* Welcome Card */}
        <Card className="border-green-200 bg-green-50">
          <CardContent className="pt-6">
            <div className="text-center space-y-3">
              <UserPlus className="h-12 w-12 text-green-600 mx-auto" />
              <h1 className="text-xl font-semibold text-green-800">Welcome to HACCP+</h1>
              <p className="text-green-700 text-sm">
                You've been invited to join <strong>{invitation.businessName}</strong>
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Invitation Details Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Building2 className="h-5 w-5" />
              <span>Invitation Details</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <Label className="text-muted-foreground">Name</Label>
                <p className="font-medium">{invitation.fullName}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Role</Label>
                <p className="font-medium capitalize">{invitation.role.replace('-', ' ')}</p>
              </div>
              <div className="col-span-2">
                <Label className="text-muted-foreground">Email</Label>
                <p className="font-medium">{invitation.email}</p>
              </div>
              <div className="col-span-2">
                <Label className="text-muted-foreground">Invited by</Label>
                <p className="font-medium">{invitation.invitedBy}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Setup Form Card */}
        <Card>
          <CardHeader>
            <CardTitle>Complete Your Account Setup</CardTitle>
            <CardDescription>
              Choose a secure password and set your preferences to get started.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="password">Create Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter a secure password (min. 6 characters)"
                    className="pr-10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm your password"
                    className="pr-10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <Label htmlFor="language" className="flex items-center space-x-2">
                  <Globe className="h-4 w-4" />
                  <span>Preferred Language</span>
                </Label>
                <Select value={preferredLanguage} onValueChange={setPreferredLanguage}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {languages.map((lang) => (
                      <SelectItem key={lang.code} value={lang.code}>
                        {lang.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground mt-1">
                  You can change this later in your account settings.
                </p>
              </div>

              {/* Validation Errors */}
              {validationErrors.length > 0 && (
                <div className="bg-red-50 border border-red-200 p-3 rounded-lg">
                  <ul className="space-y-1">
                    {validationErrors.map((error, index) => (
                      <li key={index} className="flex items-start space-x-2 text-sm text-red-700">
                        <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                        <span>{error}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* General Error */}
              {error && (
                <div className="bg-red-50 border border-red-200 p-3 rounded-lg">
                  <div className="flex items-start space-x-2 text-sm text-red-700">
                    <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                    <span>{error}</span>
                  </div>
                </div>
              )}

              <Button 
                type="submit" 
                className="w-full bg-green-600 hover:bg-green-700"
                disabled={isLoading}
              >
                {isLoading ? (
                  <div className="flex items-center space-x-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Setting up your account...</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4" />
                    <span>Complete Setup</span>
                  </div>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Security Note */}
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="pt-4">
            <div className="text-center text-sm text-blue-700">
              <p>
                🔒 Your account will be secured with industry-standard encryption.
                You can update your password and preferences anytime in your account settings.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}