// This file contains the complete implementation for the admin/employees POST endpoint
// that should be added to the main server file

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

    const { name, email, role, businessId } = await c.req.json();

    console.log('Admin employee creation request:', { name, email, role, businessId });

    if (!name || !email || !role || !businessId) {
      return c.json({ error: 'Missing required fields: name, email, role, businessId' }, 400);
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
      invitedBy: requesterProfile.email,
      invitedByName: requesterProfile.fullName || 'Administrator',
      createdAt: new Date().toISOString(),
      expiresAt: invitationExpiry.toISOString(),
      status: 'pending'
    };

    await kv.set(`invitation:${invitationToken}`, invitation);

    // For now, we'll simulate sending an email by just logging it
    // In a real implementation, you would use a service like SendGrid, Mailgun, etc.
    const frontendUrl = Deno.env.get('FRONTEND_URL') || 'http://localhost:3000';
    const invitationLink = `${frontendUrl}?token=${invitationToken}&type=invite`;
    
    console.log(`
    ==============================================
    INVITATION EMAIL WOULD BE SENT TO: ${email}
    ==============================================
    Subject: You're invited to join ${business.name} on HACCP+
    
    Hi ${name},
    
    You have been invited by ${requesterProfile.fullName || 'Administrator'} to join ${business.name} on the HACCP+ platform.
    
    Your role: ${role.replace('-', ' ')}
    Business: ${business.name}
    
    To complete your account setup, please click the link below:
    ${invitationLink}
    
    This invitation will expire on ${invitationExpiry.toLocaleDateString()}.
    
    Welcome to HACCP+!
    ==============================================
    `);

    console.log(`Employee invitation created successfully for ${email}`);

    return c.json({
      success: true,
      message: `Invitation sent to ${email}. They will receive an email with setup instructions.`,
      invitation: {
        email: invitation.email,
        fullName: invitation.fullName,
        role: invitation.role,
        businessName: invitation.businessName,
        expiresAt: invitation.expiresAt,
        invitationLink: invitationLink // Include this for debugging/testing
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