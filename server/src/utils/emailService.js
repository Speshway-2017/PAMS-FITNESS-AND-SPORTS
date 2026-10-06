const nodemailer = require('nodemailer');

/**
 * Creates and returns a nodemailer transporter configured with server .env SMTP settings
 */
const createTransporter = () => {
  const host = (process.env.SMTP_HOST || 'smtp.gmail.com').trim();
  const port = parseInt((process.env.SMTP_PORT || '587').toString().trim(), 10);
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;
  const user = (process.env.SMTP_USER || '').trim();
  let pass = (process.env.SMTP_PASS || '').trim();

  if (!user || !pass) {
    console.warn('⚠️ [SMTP EmailService] SMTP_USER or SMTP_PASS not defined in server/.env');
  }

  // Handle Gmail App passwords with spaces (e.g. "jwwv ttus kimz rhxp")
  if (host.toLowerCase().includes('gmail') || user.toLowerCase().includes('gmail')) {
    pass = pass.replace(/\s+/g, '');
    return nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user,
        pass,
      },
    });
  }

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: {
      user,
      pass,
    },
    tls: {
      rejectUnauthorized: false,
    },
  });
};

/**
 * Sends an onboarding email with login credentials to newly created Staff Member (Trainer / Receptionist / Admin)
 * @param {Object} params
 * @param {string} params.to - Recipient email
 * @param {string} params.name - Staff name
 * @param {string} [params.role] - Staff role ('trainer', 'receptionist', 'admin', 'superadmin')
 * @param {string} [params.shift] - Assigned shift timings
 * @param {string} [params.domain] - Administrator / staff domain
 * @param {string} [params.assignedService] - Assigned service discipline (gym, sports, fitness, all)
 * @param {string} params.password - Auto-generated / assigned password
 * @param {string} [params.portalUrl] - Login portal link
 */
const sendStaffCredentialsEmail = async ({
  to,
  name,
  role = 'trainer',
  shift = '06:00 AM - 02:00 PM',
  domain = 'fitness',
  assignedService = 'fitness',
  password,
  portalUrl,
}) => {
  try {
    const transporter = createTransporter();
    const from = process.env.SMTP_FROM || `"PAMS FITNESS AND SPORTS" <${process.env.SMTP_USER || 'abhigangamolla@gmail.com'}>`;
    const loginUrl = portalUrl || 'http://localhost:5173';

    const normalizedRole = (role || 'trainer').toLowerCase().trim();
    const serviceKey = (assignedService || domain || 'fitness').toLowerCase();

    let roleTitle = '🥋 Certified Coach & Trainer';
    let roleBadgeColor = '#F59E0B';
    let roleDesc = 'Athlete instruction, workout programming, and member performance coaching.';
    let emailSubject = `🥋 Welcome to PAMS Arena - Your Trainer Login Credentials`;

    if (normalizedRole === 'receptionist') {
      roleTitle = '🛎️ Front Desk Concierge & Receptionist';
      roleBadgeColor = '#3B82F6';
      roleDesc = 'Front desk check-ins, member assistance, and athlete attendance operations.';
      emailSubject = `🛎️ Welcome to PAMS Arena - Your Receptionist Login Credentials`;
    } else if (normalizedRole === 'admin' || normalizedRole === 'superadmin') {
      roleTitle = serviceKey === 'sports' ? '🏸 Sports Arena Administrator' : '🏋️ Gym & Fitness Administrator';
      roleBadgeColor = '#FF202B';
      roleDesc = 'Full operational facility oversight, booking rosters, and staff coordination.';
      emailSubject = `🛡️ Your PAMS Administrator Credentials - ${roleTitle}`;
    }

    const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Welcome to PAMS Portal</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #090D16; color: #F8FAFC; margin: 0; padding: 24px; }
        .container { max-width: 580px; margin: 0 auto; background: #0F1422; border-radius: 16px; border: 1px solid #1E293B; overflow: hidden; box-shadow: 0 12px 35px rgba(0,0,0,0.55); }
        .header { background: linear-gradient(135deg, #FF202B 0%, #B30D14 100%); padding: 32px 24px; text-align: center; }
        .header h1 { margin: 0; color: #ffffff; font-size: 24px; font-weight: 900; letter-spacing: 1px; text-transform: uppercase; }
        .header p { margin: 6px 0 0 0; color: rgba(255,255,255,0.92); font-size: 13px; font-weight: 600; letter-spacing: 0.5px; }
        .body { padding: 32px 26px; color: #E2E8F0; }
        .welcome-text { font-size: 15px; line-height: 1.6; margin-bottom: 18px; }
        .role-badge { display: inline-block; background: rgba(255,50,120,0.15); border: 1px solid rgba(255,50,120,0.4); color: #FF3278; padding: 8px 16px; border-radius: 8px; font-weight: 800; font-size: 14px; margin-bottom: 12px; }
        .cred-box { background: #171E2F; border: 1px solid #2B354D; border-radius: 12px; padding: 22px; margin: 24px 0; }
        .cred-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; padding-bottom: 14px; border-bottom: 1px solid rgba(255,255,255,0.06); font-size: 14px; }
        .cred-row:last-child { margin-bottom: 0; padding-bottom: 0; border-bottom: none; }
        .cred-label { color: #94A3B8; font-weight: 600; }
        .cred-val { color: #FFFFFF; font-weight: 700; font-family: monospace; font-size: 14px; }
        .btn-login { display: block; width: fit-content; margin: 26px auto 12px auto; background: #FF202B; color: #ffffff !important; text-decoration: none; padding: 13px 32px; border-radius: 8px; font-weight: 700; font-size: 14px; text-align: center; box-shadow: 0 4px 14px rgba(255,32,43,0.35); }
        .footer { background: #0B0F19; padding: 18px 24px; text-align: center; font-size: 11px; color: #64748B; border-top: 1px solid #1E293B; }
        .notice { font-size: 12px; color: #CBD5E1; line-height: 1.5; background: rgba(245, 158, 11, 0.12); border-left: 3px solid #F59E0B; padding: 12px 14px; border-radius: 6px; margin-top: 20px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>PAMS FITNESS & SPORTS</h1>
          <p>Official Team Onboarding & Staff Portal</p>
        </div>
        <div class="body">
          <p class="welcome-text">Hello <strong>${name}</strong>,</p>
          <p class="welcome-text">Welcome to the <strong>PAMS Fitness & Sports Arena</strong> team! Your official staff portal credentials have been provisioned by the Administrator.</p>
          
          <div class="role-badge">
            ${roleTitle}
          </div>
          <p style="font-size: 13px; color: #94A3B8; margin-top: -4px; margin-bottom: 16px;">
            ${roleDesc}
          </p>

          <div class="cred-box">
            <div class="cred-row">
              <span class="cred-label">Login Email:</span>
              <span class="cred-val">${to}</span>
            </div>
            <div class="cred-row">
              <span class="cred-label">Assigned Password:</span>
              <span class="cred-val" style="color: #FF4D58; background: rgba(255,32,43,0.12); padding: 4px 12px; border-radius: 4px; letter-spacing: 1px;">${password}</span>
            </div>
            <div class="cred-row">
              <span class="cred-label">Assigned Role:</span>
              <span class="cred-val">${normalizedRole.toUpperCase()}</span>
            </div>
            <div class="cred-row">
              <span class="cred-label">Duty Shift Timings:</span>
              <span class="cred-val">${shift}</span>
            </div>
          </div>

          <a href="${loginUrl}" class="btn-login" target="_blank">Login to PAMS Portal →</a>

          <div class="notice">
            🔒 <strong>Security Advice:</strong> Please log in using these credentials and keep your account details secure.
          </div>
        </div>
        <div class="footer">
          <p>© 2026 PAMS Fitness & Sports Arena. All rights reserved.</p>
          <p>This is an automated system dispatch. Generated securely via PAMS SMTP Gateway (${process.env.SMTP_HOST || 'smtp.gmail.com'}).</p>
        </div>
      </div>
    </body>
    </html>
    `;

    const info = await transporter.sendMail({
      from,
      to,
      subject: emailSubject,
      text: `Hello ${name},\n\nWelcome to PAMS Fitness & Sports Arena!\n\nYour Role: ${roleTitle}\nAssigned Shift: ${shift}\n\nLogin Email: ${to}\nAssigned Password: ${password}\n\nLogin Portal: ${loginUrl}\n\nPlease keep your credentials safe.`,
      html: htmlContent,
    });

    console.log(`✅ [SMTP] ${normalizedRole.toUpperCase()} credentials email sent successfully to:`, to, 'MessageId:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error(`❌ [SMTP] Error sending credentials email to ${to}:`, error);
    return { success: false, error: error.message };
  }
};

const sendAdminCredentialsEmail = sendStaffCredentialsEmail;

module.exports = {
  createTransporter,
  sendStaffCredentialsEmail,
  sendAdminCredentialsEmail,
};
