import { Hono } from 'npm:hono';
import { cors } from 'npm:hono/cors';
import { logger } from 'npm:hono/logger';
import { createClient } from 'npm:@supabase/supabase-js@2';
import * as kv from './kv_store.tsx';

const app = new Hono();

// CORS configuration
app.use('*', cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
}));

app.use('*', logger(console.log));

// Initialize Supabase client
const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
);

// Helper function to determine user role based on email
function determineRoleFromEmail(email: string): 'employee' | 'manager' | 'business-admin' | 'admin' | 'super-admin' {
  const emailLower = email.toLowerCase();
  
  // Specific admin emails (hardcoded list for known admins)
  const specificAdminEmails = [
    'darrin.otoole@rainforestadventuregolf.ie',
    'admin@mygiene.ie',
    'support@mygiene.ie',
    'help@mygiene.ie'
  ];
  
  if (specificAdminEmails.includes(emailLower)) {
    console.log(`Role detection: ${emailLower} matched specific admin list -> admin`);
    return 'admin';
  }
  
  // Super admin emails
  if (emailLower.includes('super.admin@') || emailLower.includes('superadmin@')) {
    console.log(`Role detection: ${emailLower} matched super-admin pattern -> super-admin`);
    return 'super-admin';
  }
  
  // Admin emails (pattern-based)
  if (emailLower.includes('admin@') || emailLower.includes('support@') || emailLower.includes('help@')) {
    console.log(`Role detection: ${emailLower} matched admin pattern -> admin`);
    return 'admin';
  }
  
  // Business admin patterns
  if (emailLower.includes('owner@') || 
      emailLower.includes('ceo@') || 
      emailLower.includes('director@') || 
      emailLower.includes('manager@') ||
      emailLower.includes('boss@') ||
      emailLower.includes('head@') ||
      emailLower.startsWith('admin.') ||
      emailLower.startsWith('owner.') ||
      emailLower.startsWith('manager.')) {
    return 'business-admin';
  }
  
  // Manager patterns
  if (emailLower.includes('supervisor@') || 
      emailLower.includes('lead@') ||
      emailLower.includes('team.') ||
      emailLower.startsWith('supervisor.') ||
      emailLower.startsWith('lead.')) {
    return 'manager';
  }
  
  // Default to employee
  console.log(`Role detection: ${emailLower} no matches found -> employee`);
  return 'employee';
}

// Health check
app.get('/make-server-5325782b/health', (c) => {
  return c.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// User Registration
app.post('/make-server-5325782b/auth/register', async (c) => {
  try {
    const { email, password, fullName, businessName, businessType, role } = await c.req.json();

    console.log(`Registration attempt for email: ${email}, business: ${businessName}`);

    // Validate required fields
    if (!email || !password || !fullName || !businessName) {
      return c.json({ 
        error: 'Missing required fields: email, password, fullName, businessName are required' 
      }, 400);
    }

    // Automatically determine role based on email if not provided
    const detectedRole = role || determineRoleFromEmail(email);
    console.log(`Role for ${email}: ${detectedRole} ${role ? '(provided)' : '(auto-detected)'}`);

    // Create user with Supabase Auth
    const { data: userData, error: userError } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: {
        full_name: fullName,
        role: detectedRole
      },
      email_confirm: true // Auto-confirm email since we don't have email server configured
    });

    if (userError) {
      console.log(`User creation error: ${userError.message}`);
      return c.json({ error: `Failed to create user: ${userError.message}` }, 400);
    }

    const userId = userData.user?.id;
    if (!userId) {
      return c.json({ error: 'Failed to get user ID after creation' }, 500);
    }

    // Create business record
    const businessId = `business_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const businessData = {
      id: businessId,
      name: businessName,
      type: businessType || 'restaurant',
      ownerId: userId,
      createdAt: new Date().toISOString(),
      settings: {
        language: 'en',
        timezone: 'Europe/Dublin',
        currency: 'EUR'
      },
      subscription: {
        level: 1,
        status: 'trial',
        trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString() // 14 day trial
      }
    };

    await kv.set(`business:${businessId}`, businessData);

    // Create user profile record
    const userProfile = {
      id: userId,
      email,
      fullName,
      role: detectedRole,
      businessId,
      createdAt: new Date().toISOString(),
      lastLogin: new Date().toISOString(),
      trainingProgress: {
        level1: { completed: 0, total: 6, percentage: 0 },
        level2: { completed: 0, total: 8, percentage: 0 },
        level3: { completed: 0, total: 12, percentage: 0 }
      }
    };

    await kv.set(`user:${userId}`, userProfile);
    await kv.set(`user_business:${userId}`, businessId);

    console.log(`Successfully registered user ${email} with business ${businessName}`);

    return c.json({
      success: true,
      message: 'Registration successful',
      user: {
        id: userId,
        email,
        fullName,
        role: detectedRole,
        businessId,
        businessName
      }
    });

  } catch (error) {
    console.log(`Registration error: ${error}`);
    return c.json({ error: `Registration failed: ${error.message}` }, 500);
  }
});

// User Login
app.post('/make-server-5325782b/auth/login', async (c) => {
  try {
    const { email, password } = await c.req.json();

    console.log(`Login attempt for email: ${email}`);

    if (!email || !password) {
      return c.json({ error: 'Email and password are required' }, 400);
    }

    // Authenticate with Supabase
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (authError) {
      console.log(`Authentication error: ${authError.message}`);
      return c.json({ error: 'Invalid email or password' }, 401);
    }

    const userId = authData.user?.id;
    if (!userId) {
      return c.json({ error: 'Failed to get user ID after authentication' }, 500);
    }

    // Get user profile
    const userProfile = await kv.get(`user:${userId}`);
    if (!userProfile) {
      return c.json({ error: 'User profile not found' }, 404);
    }

    // Check if role needs to be updated based on current email patterns
    const currentRole = userProfile.role;
    const detectedRole = determineRoleFromEmail(userProfile.email);
    
    let updatedProfile = userProfile;
    
    // Update role if it has changed (allow upgrading to admin even from existing admin roles)
    if (detectedRole !== currentRole) {
      console.log(`Updating role for ${userProfile.email} from ${currentRole} to ${detectedRole}`);
      updatedProfile = {
        ...userProfile,
        role: detectedRole,
        lastLogin: new Date().toISOString()
      };
      await kv.set(`user:${userId}`, updatedProfile);
    } else {
      // Just update last login
      updatedProfile = {
        ...userProfile,
        lastLogin: new Date().toISOString()
      };
      await kv.set(`user:${userId}`, updatedProfile);
    }

    // Get business info
    const businessData = await kv.get(`business:${userProfile.businessId}`);

    console.log(`Successful login for user ${email} with role ${updatedProfile.role}`);

    return c.json({
      success: true,
      user: {
        ...updatedProfile,
        businessName: businessData?.name || 'Unknown Business'
      },
      accessToken: authData.session.access_token
    });

  } catch (error) {
    console.log(`Login error: ${error}`);
    return c.json({ error: `Login failed: ${error.message}` }, 500);
  }
});

// Validate Session
app.get('/make-server-5325782b/auth/validate', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken) {
      return c.json({ error: 'No access token provided' }, 401);
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || error) {
      return c.json({ error: 'Invalid session' }, 401);
    }

    const userProfile = await kv.get(`user:${user.id}`);
    if (!userProfile) {
      return c.json({ error: 'User profile not found' }, 404);
    }

    const businessData = await kv.get(`business:${userProfile.businessId}`);

    return c.json({
      success: true,
      user: {
        ...userProfile,
        businessName: businessData?.name || 'Unknown Business'
      }
    });

  } catch (error) {
    console.log(`Session validation error: ${error}`);
    return c.json({ error: 'Session validation failed' }, 500);
  }
});

// Password Reset Request
app.post('/make-server-5325782b/auth/reset-password', async (c) => {
  try {
    const { email } = await c.req.json();

    console.log(`Password reset requested for email: ${email}`);

    if (!email) {
      return c.json({ error: 'Email is required' }, 400);
    }

    const { error } = await supabase.auth.resetPasswordForEmail(email);

    if (error) {
      console.log(`Password reset error: ${error.message}`);
      return c.json({ error: 'Failed to send password reset email' }, 400);
    }

    return c.json({
      success: true,
      message: 'Password reset email sent'
    });

  } catch (error) {
    console.log(`Password reset error: ${error}`);
    return c.json({ error: 'Password reset failed' }, 500);
  }
});

// Get invitation details
app.get('/make-server-5325782b/invitation/:token', async (c) => {
  try {
    const token = c.req.param('token');
    
    if (!token) {
      return c.json({ error: 'Invitation token is required' }, 400);
    }

    const invitation = await kv.get(`invitation:${token}`);
    
    if (!invitation) {
      return c.json({ error: 'Invitation not found or has expired' }, 404);
    }

    // Check if invitation has expired
    const now = new Date();
    const expiryDate = new Date(invitation.expiresAt);
    
    if (now > expiryDate) {
      return c.json({ error: 'This invitation has expired' }, 400);
    }

    if (invitation.status === 'completed') {
      return c.json({ error: 'This invitation has already been used' }, 400);
    }

    // Return invitation details (excluding sensitive info)
    return c.json({
      success: true,
      invitation: {
        email: invitation.email,
        fullName: invitation.fullName,
        role: invitation.role,
        businessName: invitation.businessName,
        invitedBy: invitation.invitedBy,
        expiresAt: invitation.expiresAt
      }
    });

  } catch (error) {
    console.log(`Get invitation error: ${error}`);
    return c.json({ error: 'Failed to retrieve invitation' }, 500);
  }
});

// Complete user onboarding
app.post('/make-server-5325782b/auth/complete-onboarding', async (c) => {
  try {
    const { token, password, preferredLanguage, email, fullName, role, businessId } = await c.req.json();

    if (!password) {
      return c.json({ error: 'Password is required' }, 400);
    }

    if (password.length < 6) {
      return c.json({ error: 'Password must be at least 6 characters long' }, 400);
    }

    let invitation = null;
    
    // Try to find invitation by token first
    if (token && token !== 'supabase_callback') {
      invitation = await kv.get(`invitation:${token}`);
      
      if (!invitation) {
        return c.json({ error: 'Invitation not found' }, 404);
      }

      // Check if invitation has expired
      const now = new Date();
      const expiryDate = new Date(invitation.expiresAt);
      
      if (now > expiryDate) {
        return c.json({ error: 'This invitation has expired' }, 400);
      }

      if (invitation.status === 'completed') {
        return c.json({ error: 'This invitation has already been used' }, 400);
      }
    } else if (email && fullName && role && businessId) {
      // Create invitation from provided data (Supabase callback scenario)
      invitation = {
        email,
        fullName,
        role,
        businessId,
        businessName: 'Your Business',
        invitedBy: 'Administrator'
      };
    } else {
      return c.json({ error: 'Invalid invitation data' }, 400);
    }

    // Create user with Supabase Auth
    const { data: userData, error: userError } = await supabase.auth.admin.createUser({
      email: invitation.email,
      password: password,
      user_metadata: {
        full_name: invitation.fullName,
        role: invitation.role,
        business_id: invitation.businessId,
        preferred_language: preferredLanguage || 'en'
      },
      email_confirm: true // Auto-confirm since they were invited
    });

    if (userError) {
      console.log(`User creation error during onboarding: ${userError.message}`);
      return c.json({ error: `Failed to create user account: ${userError.message}` }, 400);
    }

    const userId = userData.user?.id;
    if (!userId) {
      return c.json({ error: 'Failed to get user ID after creation' }, 500);
    }

    // Create user profile
    const userProfile = {
      id: userId,
      email: invitation.email,
      fullName: invitation.fullName,
      role: invitation.role,
      businessId: invitation.businessId,
      subscriptionLevel: invitation.subscriptionLevel || 1,
      preferredLanguage: preferredLanguage || 'en',
      createdAt: new Date().toISOString(),
      lastLogin: new Date().toISOString(),
      onboardingCompletedAt: new Date().toISOString(),
      invitedBy: invitation.invitedBy,
      trainingProgress: {
        level1: { completed: 0, total: 6, percentage: 0 },
        level2: { completed: 0, total: 8, percentage: 0 },
        level3: { completed: 0, total: 12, percentage: 0 }
      }
    };

    await kv.set(`user:${userId}`, userProfile);

    // Mark invitation as completed if we have a token
    if (token && token !== 'supabase_callback') {
      const completedInvitation = {
        ...invitation,
        status: 'completed',
        completedAt: new Date().toISOString(),
        userId: userId
      };
      await kv.set(`invitation:${token}`, completedInvitation);
    }

    console.log(`User ${invitation.email} completed onboarding for business ${invitation.businessName}`);

    // Sign in the new user
    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
      email: invitation.email,
      password: password
    });

    if (signInError) {
      console.log(`Auto-signin error after onboarding: ${signInError.message}`);
      // User was created successfully, just couldn't auto-sign them in
      return c.json({
        success: true,
        message: 'Account created successfully. Please sign in with your email and password.',
        user: userProfile,
        requiresLogin: true
      });
    }

    // Get business info for the response
    const businessData = await kv.get(`business:${invitation.businessId}`);

    return c.json({
      success: true,
      message: 'Account setup completed successfully!',
      user: {
        ...userProfile,
        businessName: businessData?.name || invitation.businessName
      },
      accessToken: signInData.session.access_token
    });

  } catch (error) {
    console.log(`Complete onboarding error: ${error}`);
    return c.json({ error: `Failed to complete onboarding: ${error.message || error}` }, 500);
  }
});

// === ADMIN ENDPOINTS ===

// Get all employees (admin only)
app.get('/make-server-5325782b/admin/employees', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const requesterProfile = await kv.get(`user:${user.id}`);
    
    if (!requesterProfile || !['admin', 'super-admin'].includes(requesterProfile.role)) {
      return c.json({ error: 'Access denied: Admin privileges required' }, 403);
    }

    const allUsers = await kv.getByPrefix('user:');
    const allBusinesses = await kv.getByPrefix('business:');
    
    // Map users with business names and fix name field mapping
    const employees = allUsers.map(userProfile => {
      const business = allBusinesses.find(b => b.id === userProfile.businessId);
      return {
        id: userProfile.id,
        name: userProfile.fullName || userProfile.name || 'Unknown User', // Fix name mapping
        email: userProfile.email,
        role: userProfile.role,
        businessId: userProfile.businessId,
        businessName: business?.name || 'Unknown Business',
        trainingProgress: userProfile.trainingProgress || {
          level1: { completed: 0, total: 6, percentage: 0 },
          level2: { completed: 0, total: 8, percentage: 0 },
          level3: { completed: 0, total: 12, percentage: 0 }
        },
        lastLogin: userProfile.lastLogin || userProfile.createdAt || new Date().toISOString(),
        createdAt: userProfile.createdAt || new Date().toISOString()
      };
    });

    return c.json({ employees });

  } catch (error) {
    console.log(`Get employees error: ${error}`);
    return c.json({ error: 'Failed to get employees' }, 500);
  }
});

// Add new employee (admin only) - Passwordless invitation
app.post('/make-server-5325782b/admin/employees', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const requesterProfile = await kv.get(`user:${user.id}`);
    
    if (!requesterProfile || !['admin', 'super-admin'].includes(requesterProfile.role)) {
      return c.json({ error: 'Access denied: Admin privileges required' }, 403);
    }

    const { name, email, role, businessId, subscriptionLevel = 1 } = await c.req.json();

    console.log('Admin employee creation request:', { name, email, role, businessId, subscriptionLevel });

    if (!name || !email || !role || !businessId) {
      return c.json({ error: 'Missing required fields: name, email, role, businessId' }, 400);
    }

    // Validate subscription level
    if (![1, 2, 3].includes(subscriptionLevel)) {
      return c.json({ error: 'Invalid subscription level. Must be 1, 2, or 3' }, 400);
    }

    // Verify business exists
    const business = await kv.get(`business:${businessId}`);
    if (!business) {
      return c.json({ error: 'Business not found' }, 404);
    }

    // Check if user with this email already exists
    const existingUsers = await kv.getByPrefix('user:');
    const existingUser = existingUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (existingUser) {
      return c.json({ error: 'A user with this email address already exists' }, 400);
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return c.json({ error: 'Please enter a valid email address' }, 400);
    }

    // Validate name
    if (name.trim().length < 2) {
      return c.json({ error: 'Name must be at least 2 characters long' }, 400);
    }

    // Validate role
    const validRoles = ['employee', 'manager', 'business-admin'];
    if (!validRoles.includes(role)) {
      return c.json({ error: 'Invalid role specified' }, 400);
    }

    console.log(`Admin ${requesterProfile.email} is inviting ${email} to business ${business.name} as ${role}`);

    // Generate a unique invitation token
    const invitationToken = `invite_${Date.now()}_${Math.random().toString(36).substr(2, 16)}`;
    const invitationExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days from now

    // Create invitation record
    const invitation = {
      token: invitationToken,
      email: email.trim().toLowerCase(),
      fullName: name.trim(),
      role: role,
      businessId: businessId,
      businessName: business.name,
      subscriptionLevel: subscriptionLevel,
      invitedBy: requesterProfile.email,
      invitedByName: requesterProfile.fullName || 'Administrator',
      createdAt: new Date().toISOString(),
      expiresAt: invitationExpiry.toISOString(),
      status: 'pending'
    };

    await kv.set(`invitation:${invitationToken}`, invitation);

    // Send actual invitation email using Supabase Auth
    const frontendUrl = Deno.env.get('FRONTEND_URL') || 'https://haccp-plus.vercel.app';
    const invitationLink = `${frontendUrl}?token=${invitationToken}&type=invite`;
    
    let emailSentSuccessfully = false;
    let emailError = null;
    
    try {
      // Use Supabase's built-in invite user functionality which will send an email
      const { data: inviteData, error: inviteError } = await supabase.auth.admin.inviteUserByEmail(email, {
        data: {
          full_name: name.trim(),
          role: role,
          business_id: businessId,
          business_name: business.name,
          subscription_level: subscriptionLevel,
          invitation_token: invitationToken,
          invited_by: requesterProfile.fullName || 'Administrator'
        },
        redirectTo: invitationLink
      });

      if (inviteError) {
        emailError = inviteError;
        console.log(`Supabase invitation error: ${inviteError.message}`);
        
        // Fallback: Log the invitation details for manual processing
        console.log(`
        ==============================================
        INVITATION EMAIL NEEDS MANUAL SENDING TO: ${email}
        ==============================================
        Subject: You're invited to join ${business.name} on HACCP+
        
        Hi ${name},
        
        You have been invited by ${requesterProfile.fullName || 'Administrator'} to join ${business.name} on the HACCP+ platform.
        
        Your role: ${role.replace('-', ' ')}
        Business: ${business.name}
        Subscription Level: Level ${subscriptionLevel}
        
        To complete your account setup, please click the link below:
        ${invitationLink}
        
        This invitation will expire on ${invitationExpiry.toLocaleDateString()}.
        
        Welcome to HACCP+!
        
        NOTE: Email delivery failed - please send this invitation manually.
        ==============================================
        `);
        
        console.log(`Employee invitation created successfully for ${email} (manual email delivery required)`);
      } else {
        emailSentSuccessfully = true;
        console.log(`Employee invitation sent successfully via Supabase to ${email}`);
      }
    } catch (error) {
      emailError = error;
      console.log(`Email sending error: ${error}`);
      
      // Log for manual processing
      console.log(`
      ==============================================
      MANUAL EMAIL REQUIRED FOR: ${email}
      ==============================================
      Invitation Link: ${invitationLink}
      Token: ${invitationToken}
      Expires: ${invitationExpiry.toLocaleDateString()}
      ==============================================
      `);
    }

    return c.json({
      success: true,
      message: `Invitation created for ${email}. ${emailError ? 'Email delivery may require manual processing.' : 'Email invitation sent successfully.'}`,
      emailSent: emailSentSuccessfully,
      invitationLink: !emailSentSuccessfully ? invitationLink : undefined,
      invitation: {
        email: invitation.email,
        fullName: invitation.fullName,
        role: invitation.role,
        businessName: invitation.businessName,
        expiresAt: invitation.expiresAt,
        token: !emailSentSuccessfully ? invitationToken : undefined
      }
    });

  } catch (error) {
    console.log(`Add employee error: ${error}`);
    return c.json({ error: 'Failed to create employee invitation' }, 500);
  }
});

// Get all businesses (admin only)
app.get('/make-server-5325782b/admin/businesses', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const requesterProfile = await kv.get(`user:${user.id}`);
    
    if (!requesterProfile || !['admin', 'super-admin'].includes(requesterProfile.role)) {
      return c.json({ error: 'Access denied: Admin privileges required' }, 403);
    }

    const allBusinesses = await kv.getByPrefix('business:');
    
    console.log(`Admin ${requesterProfile.email} requested businesses list: ${allBusinesses.length} found`);

    return c.json({ businesses: allBusinesses });

  } catch (error) {
    console.log(`Get businesses error: ${error}`);
    return c.json({ error: 'Failed to get businesses' }, 500);
  }
});

// === BILLING ENDPOINTS ===

// Calculate monthly billing for a business
function calculateMonthlyBilling(employees: any[]) {
  const levelPricing = {
    1: 15, // €15 per month for Level 1
    2: 25, // €25 per month for Level 2
    3: 100 // €100 per month for Level 3
  };

  const subtotal = employees.reduce((total, emp) => {
    const level = emp.subscriptionLevel || 1;
    return total + levelPricing[level];
  }, 0);

  const vatRate = 0.23; // 23% VAT rate for Ireland
  const vatAmount = subtotal * vatRate;
  const total = subtotal + vatAmount;

  return {
    subtotal,
    vatRate,
    vatAmount,
    total,
    employeeCount: employees.length,
    levelBreakdown: {
      level1: employees.filter(e => (e.subscriptionLevel || 1) === 1).length,
      level2: employees.filter(e => (e.subscriptionLevel || 1) === 2).length,
      level3: employees.filter(e => (e.subscriptionLevel || 1) === 3).length
    }
  };
}

// Get billing information for all businesses (admin only)
app.get('/make-server-5325782b/admin/billing', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const requesterProfile = await kv.get(`user:${user.id}`);
    
    if (!requesterProfile || !['admin', 'super-admin'].includes(requesterProfile.role)) {
      return c.json({ error: 'Access denied: Admin privileges required' }, 403);
    }

    const allBusinesses = await kv.getByPrefix('business:');
    const allUsers = await kv.getByPrefix('user:');

    // Calculate billing for each business
    const billingData = allBusinesses.map(business => {
      const employees = allUsers.filter(user => user.businessId === business.id);
      const billing = calculateMonthlyBilling(employees);

      return {
        businessId: business.id,
        businessName: business.name,
        contactEmail: business.contactEmail || 'Not provided',
        employees: employees.length,
        ...billing
      };
    });

    return c.json({ 
      success: true, 
      billing: billingData,
      totalRevenue: billingData.reduce((sum, b) => sum + b.total, 0)
    });

  } catch (error) {
    console.log(`Get billing error: ${error}`);
    return c.json({ error: 'Failed to get billing information' }, 500);
  }
});

// Generate invoice for a business (admin only)
app.post('/make-server-5325782b/admin/invoices', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const requesterProfile = await kv.get(`user:${user.id}`);
    
    if (!requesterProfile || !['admin', 'super-admin'].includes(requesterProfile.role)) {
      return c.json({ error: 'Access denied: Admin privileges required' }, 403);
    }

    const { businessId, billingPeriod } = await c.req.json();

    if (!businessId) {
      return c.json({ error: 'Business ID is required' }, 400);
    }

    const business = await kv.get(`business:${businessId}`);
    if (!business) {
      return c.json({ error: 'Business not found' }, 404);
    }

    const employees = (await kv.getByPrefix('user:')).filter(user => user.businessId === businessId);
    const billing = calculateMonthlyBilling(employees);

    // Generate invoice number
    const invoiceNumber = `HACCP-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;
    const invoiceId = `invoice_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const invoice = {
      id: invoiceId,
      invoiceNumber,
      businessId,
      businessName: business.name,
      issueDate: new Date().toISOString(),
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days
      billingPeriod: billingPeriod || new Date().toISOString().slice(0, 7), // YYYY-MM
      lineItems: [
        ...(billing.levelBreakdown.level1 > 0 ? [{
          description: `HACCP+ Level 1 Subscription (${billing.levelBreakdown.level1} employees)`,
          quantity: billing.levelBreakdown.level1,
          unitPrice: 15,
          amount: billing.levelBreakdown.level1 * 15
        }] : []),
        ...(billing.levelBreakdown.level2 > 0 ? [{
          description: `HACCP+ Level 2 Subscription (${billing.levelBreakdown.level2} employees)`,
          quantity: billing.levelBreakdown.level2,
          unitPrice: 25,
          amount: billing.levelBreakdown.level2 * 25
        }] : []),
        ...(billing.levelBreakdown.level3 > 0 ? [{
          description: `HACCP+ Level 3 Subscription (${billing.levelBreakdown.level3} employees)`,
          quantity: billing.levelBreakdown.level3,
          unitPrice: 100,
          amount: billing.levelBreakdown.level3 * 100
        }] : [])
      ],
      subtotal: billing.subtotal,
      vatRate: billing.vatRate,
      vatAmount: billing.vatAmount,
      totalAmount: billing.total,
      status: 'draft',
      createdAt: new Date().toISOString(),
      createdBy: requesterProfile.email
    };

    await kv.set(`invoice:${invoiceId}`, invoice);

    console.log(`Invoice ${invoiceNumber} generated for business ${business.name} by ${requesterProfile.email}`);

    return c.json({
      success: true,
      message: `Invoice ${invoiceNumber} generated successfully`,
      invoice
    });

  } catch (error) {
    console.log(`Generate invoice error: ${error}`);
    return c.json({ error: 'Failed to generate invoice' }, 500);
  }
});

// Get all invoices (admin only)
app.get('/make-server-5325782b/admin/invoices', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const requesterProfile = await kv.get(`user:${user.id}`);
    
    if (!requesterProfile || !['admin', 'super-admin'].includes(requesterProfile.role)) {
      return c.json({ error: 'Access denied: Admin privileges required' }, 403);
    }

    const invoices = await kv.getByPrefix('invoice:');
    
    return c.json({ 
      success: true, 
      invoices: invoices.sort((a, b) => new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime())
    });

  } catch (error) {
    console.log(`Get invoices error: ${error}`);
    return c.json({ error: 'Failed to get invoices' }, 500);
  }
});

// Update invoice status (admin only)
app.put('/make-server-5325782b/admin/invoices/:invoiceId', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const requesterProfile = await kv.get(`user:${user.id}`);
    
    if (!requesterProfile || !['admin', 'super-admin'].includes(requesterProfile.role)) {
      return c.json({ error: 'Access denied: Admin privileges required' }, 403);
    }

    const invoiceId = c.req.param('invoiceId');
    const { status, paymentReference } = await c.req.json();

    const invoice = await kv.get(`invoice:${invoiceId}`);
    if (!invoice) {
      return c.json({ error: 'Invoice not found' }, 404);
    }

    const updatedInvoice = {
      ...invoice,
      status,
      ...(status === 'paid' && { 
        paidDate: new Date().toISOString(),
        paymentReference 
      }),
      ...(status === 'sent' && {
        sentDate: new Date().toISOString(),
        sentBy: requesterProfile.email
      }),
      updatedAt: new Date().toISOString(),
      updatedBy: requesterProfile.email
    };

    await kv.set(`invoice:${invoiceId}`, updatedInvoice);

    return c.json({
      success: true,
      message: `Invoice ${invoice.invoiceNumber} status updated to ${status}`,
      invoice: updatedInvoice
    });

  } catch (error) {
    console.log(`Update invoice error: ${error}`);
    return c.json({ error: 'Failed to update invoice' }, 500);
  }
});

Deno.serve(app.fetch);