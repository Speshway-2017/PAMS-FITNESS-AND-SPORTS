const nodemailer = require('nodemailer');

/**
 * Creates and returns a nodemailer transporter configured with .env SMTP settings
 */
const createTransporter = () => {
  const host = (process.env.SMTP_HOST || process.env.EMAIL_HOST || 'smtp.gmail.com').trim().replace(/^['"]|['"]$/g, '');
  const port = parseInt(process.env.SMTP_PORT || process.env.EMAIL_PORT || '587', 10);
  const secure = process.env.SMTP_SECURE === 'true' || process.env.EMAIL_SECURE === 'true' || port === 465;
  const user = (process.env.SMTP_USER || process.env.EMAIL_USER || '').trim().replace(/^['"]|['"]$/g, '');
  const rawPass = (process.env.SMTP_PASS || process.env.EMAIL_PASS || '').trim().replace(/^['"]|['"]$/g, '');
  const pass = rawPass.replace(/\s+/g, ''); // Removes spaces in Google App Password

  if (!user || !pass) {
    console.warn('⚠️ [SMTP] Credentials missing: SMTP_USER and SMTP_PASS must be defined in .env');
    return null;
  }

  const isGmail = host.toLowerCase().includes('gmail') || user.toLowerCase().includes('@gmail.com');

  if (isGmail) {
    return nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user,
        pass,
      },
      tls: {
        rejectUnauthorized: false,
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
 * Sends an onboarding email with login credentials to newly created Administrator or Staff member
 * Supports: Admin, Receptionist, Coach, Trainer, Staff
 *
 * @param {Object} params
 * @param {string} params.to - Recipient email
 * @param {string} params.name - Full name
 * @param {string} [params.role] - Role ('admin', 'superadmin', 'receptionist', 'coach', 'trainer', 'staff')
 * @param {string} [params.domain] - Domain ('sports', 'fitness', 'gym', 'all')
 * @param {string} [params.assignedService] - Service / Venue name
 * @param {string} params.password - Temporary password
 * @param {string} [params.portalUrl] - Login link
 * @param {string} [params.shift] - Duty shift
 * @param {string} [params.terminal] - Terminal / gate
 * @param {string} [params.specialty] - Specialization / sport
 */
const sendCredentialsEmail = async ({
  to,
  name,
  role = 'admin',
  domain = 'sports',
  assignedService = 'sports',
  password,
  portalUrl,
  shift,
  terminal,
  specialty,
}) => {
  try {
    const transporter = createTransporter();
    if (!transporter) {
      console.warn('⚠️ [SMTP] Transporter could not be initialized. Check SMTP credentials in .env.');
      return { success: false, error: 'SMTP credentials missing in .env' };
    }

    const from = process.env.SMTP_FROM || `"PAMS FITNESS AND SPORTS" <${process.env.SMTP_USER || 'abhigangamolla@gmail.com'}>`;
    const loginUrl = portalUrl || process.env.FRONTEND_URL || process.env.PORTAL_URL || 'http://localhost:5173';

    const roleLower = String(role || 'admin').toLowerCase().replace(/[\s_-]/g, '');
    const serviceKey = String(assignedService || domain || '').toLowerCase();
    const isSports = serviceKey.includes('sport') || serviceKey.includes('turf') || serviceKey.includes('badminton') || serviceKey.includes('cricket') || serviceKey.includes('football') || domain === 'sports';

    // Theme & Role metadata configuration
    let roleBadge = 'ADMINISTRATOR';
    let accentColor = isSports ? '#10B981' : '#FF3278';
    let serviceTitle = isSports ? '🏸 Sports Arenas & Academy Administrator' : '🏋️ Gym & Fitness Arena Administrator';
    let serviceDesc = isSports
      ? 'Operational authority for sports turfs, badminton & tennis courts, referee rosters, and athlete admissions.'
      : 'Operational authority for gym floor, fitness group studios, trainers, and member admissions.';
    let subjectIcon = '🛡️';
    let buttonLabel = 'Access Administrator Studio →';

    if (roleLower === 'receptionist' || roleLower === 'frontdesk') {
      roleBadge = 'FRONT DESK RECEPTIONIST';
      accentColor = '#2563EB';
      subjectIcon = '🎫';
      serviceTitle = isSports ? '🏟️ Arena Front Desk & Turnstile Receptionist' : '🏋️ Gym Front Desk & Member Receptionist';
      serviceDesc = 'Gate turnstile verification, check-in terminal operations, shift duties, and guest check-ins.';
      buttonLabel = 'Access Reception Desk Portal →';
    } else if (roleLower === 'coach' || roleLower === 'trainer' || roleLower === 'instructor') {
      roleBadge = 'CERTIFIED COACH / INSTRUCTOR';
      accentColor = '#7C3AED';
      subjectIcon = '🏅';
      serviceTitle = isSports ? `🏸 Sports Academy Coach (${specialty || 'All Disciplines'})` : '🏋️ Certified Personal Trainer & Coach';
      serviceDesc = 'Coaching rosters, athlete training schedules, technique drills, and court/floor instruction.';
      buttonLabel = 'Access Coach Portal →';
    } else if (roleLower === 'staff') {
      roleBadge = 'OPERATIONS STAFF';
      accentColor = '#0D9488';
      subjectIcon = '⚡';
      serviceTitle = '🏟️ PAMS Operations Staff';
      serviceDesc = 'Venue floor operations, maintenance management, and equipment readiness.';
      buttonLabel = 'Access Staff Portal →';
    }

    const emailSubject = `${subjectIcon} Welcome to PAMS - Your Credentials for ${serviceTitle}`;

    const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${emailSubject}</title>
  <style>
    body {
      margin: 0;
      padding: 0;
      background-color: #0E1015;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      color: #E2E8F0;
    }
    .wrapper {
      width: 100%;
      background-color: #0E1015;
      padding: 36px 12px;
    }
    .container {
      max-width: 580px;
      margin: 0 auto;
      background: #15171C;
      border-radius: 14px;
      border: 1px solid rgba(255, 255, 255, 0.08);
      overflow: hidden;
      box-shadow: 0 16px 40px rgba(0, 0, 0, 0.6);
    }
    .header {
      background: linear-gradient(135deg, #1A1D24 0%, #121418 100%);
      padding: 32px 28px;
      text-align: center;
      border-bottom: 3px solid ${accentColor};
    }
    .logo-badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid ${accentColor};
      padding: 6px 14px;
      border-radius: 20px;
      color: ${accentColor};
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 1.2px;
      text-transform: uppercase;
      margin-bottom: 12px;
    }
    .header h1 {
      margin: 0;
      color: #FFFFFF;
      font-size: 24px;
      font-weight: 800;
      letter-spacing: -0.5px;
    }
    .header p {
      margin: 6px 0 0 0;
      color: #94A3B8;
      font-size: 13px;
    }
    .body {
      padding: 32px 28px;
      color: #E2E8F0;
    }
    .welcome-text {
      font-size: 15px;
      line-height: 1.6;
      margin: 0 0 20px 0;
      color: #CBD5E1;
    }
    .role-banner {
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-left: 4px solid ${accentColor};
      border-radius: 10px;
      padding: 16px 18px;
      margin-bottom: 24px;
    }
    .role-title {
      color: ${accentColor};
      font-size: 14px;
      font-weight: 800;
      margin: 0 0 4px 0;
    }
    .role-desc {
      color: #94A3B8;
      font-size: 12px;
      margin: 0;
      line-height: 1.5;
    }
    .cred-card {
      background: #1C1F26;
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 10px;
      padding: 20px;
      margin-bottom: 24px;
    }
    .cred-card-title {
      font-size: 11px;
      font-weight: 800;
      color: #94A3B8;
      letter-spacing: 1px;
      text-transform: uppercase;
      margin: 0 0 14px 0;
      padding-bottom: 8px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.06);
    }
    .cred-table {
      width: 100%;
      border-collapse: collapse;
    }
    .cred-table td {
      padding: 8px 0;
      font-size: 13px;
      vertical-align: middle;
    }
    .cred-label {
      color: #94A3B8;
      width: 40%;
      font-weight: 600;
    }
    .cred-value {
      color: #FFFFFF;
      font-weight: 700;
    }
    .password-badge {
      display: inline-block;
      background: #0B0D11;
      border: 1px dashed ${accentColor};
      color: #F8FAFC;
      font-family: 'Courier New', Courier, monospace;
      font-size: 15px;
      font-weight: 800;
      padding: 6px 12px;
      border-radius: 6px;
      letter-spacing: 1.2px;
    }
    .btn-container {
      text-align: center;
      margin: 28px 0;
    }
    .btn-login {
      display: inline-block;
      background: ${accentColor};
      color: #FFFFFF !important;
      text-decoration: none;
      font-weight: 800;
      font-size: 14px;
      padding: 13px 28px;
      border-radius: 8px;
      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.4);
      letter-spacing: 0.3px;
    }
    .security-notice {
      background: #14171E;
      border-left: 3px solid #F59E0B;
      padding: 12px 16px;
      border-radius: 6px;
      font-size: 12px;
      color: #94A3B8;
      line-height: 1.5;
    }
    .footer {
      background: #0E1015;
      padding: 24px;
      text-align: center;
      color: #64748B;
      font-size: 11px;
      line-height: 1.6;
      border-top: 1px solid rgba(255, 255, 255, 0.05);
    }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="container">
      <div class="header">
        <div class="logo-badge">${roleBadge}</div>
        <h1>PAMS FITNESS & SPORTS</h1>
        <p>Official Credential Dispatch from Master Super Admin</p>
      </div>
      <div class="body">
        <p class="welcome-text">
          Hello <strong>${name}</strong>,<br>
          You have been registered with official authority at <strong>PAMS Fitness & Sports Arena</strong>. Your secure sign-in credentials have been generated below:
        </p>

        <div class="role-banner">
          <div class="role-title">${serviceTitle}</div>
          <div class="role-desc">${serviceDesc}</div>
        </div>

        <div class="cred-card">
          <div class="cred-card-title">🔐 Sign-in Credentials</div>
          <table class="cred-table">
            <tr>
              <td class="cred-label">Full Name:</td>
              <td class="cred-value">${name}</td>
            </tr>
            <tr>
              <td class="cred-label">Assigned Role:</td>
              <td class="cred-value" style="color: ${accentColor};">${roleBadge}</td>
            </tr>
            <tr>
              <td class="cred-label">Assigned Venue:</td>
              <td class="cred-value">${assignedService || (isSports ? 'Sports Arenas' : 'Gym & Fitness')}</td>
            </tr>
            ${shift ? `<tr><td class="cred-label">Duty Shift:</td><td class="cred-value">${shift}</td></tr>` : ''}
            ${terminal ? `<tr><td class="cred-label">Terminal / Gate:</td><td class="cred-value">${terminal}</td></tr>` : ''}
            ${specialty ? `<tr><td class="cred-label">Specialization:</td><td class="cred-value">${specialty}</td></tr>` : ''}
            <tr>
              <td class="cred-label">Sign-in Email:</td>
              <td class="cred-value">${to}</td>
            </tr>
            <tr>
              <td class="cred-label">Temporary Password:</td>
              <td class="cred-value">
                <span class="password-badge">${password}</span>
              </td>
            </tr>
            <tr>
              <td class="cred-label">Portal Access:</td>
              <td class="cred-value"><a href="${loginUrl}" style="color: ${accentColor}; text-decoration: none;">${loginUrl}</a></td>
            </tr>
          </table>
        </div>

        <div class="btn-container">
          <a href="${loginUrl}" class="btn-login" target="_blank">${buttonLabel}</a>
        </div>

        <div class="security-notice">
          <strong>🛡️ Security Advice:</strong> Please log in to your studio using these temporary credentials and update your password in the <em>Settings & Security</em> section upon your first session.
        </div>
      </div>
      <div class="footer">
        &copy; ${new Date().getFullYear()} <strong>PAMS FITNESS & SPORTS ARENA</strong>. All rights reserved.<br>
        This is an automated administrative credential dispatch from the Master Super Admin.<br>
        If you received this in error, please notify <em>abhigangamolla@gmail.com</em> immediately.
      </div>
    </div>
  </div>
</body>
</html>
    `;

    const plainText = `Hello ${name},

You have been assigned as ${roleBadge} (${serviceTitle}) in PAMS Fitness & Sports Arena.

Login Email: ${to}
Temporary Password: ${password}
Assigned Venue: ${assignedService || (isSports ? 'Sports Arenas' : 'Gym & Fitness')}
Login Portal: ${loginUrl}

Please sign in and change your password upon your first session.

PAMS Fitness & Sports Arena
Super Admin Office`;

    const info = await transporter.sendMail({
      from,
      to,
      subject: emailSubject,
      text: plainText,
      html: htmlContent,
    });

    console.log(`✅ [SMTP] ${roleBadge} credentials email sent successfully to: ${to} (MessageId: ${info.messageId})`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ [SMTP] Error sending credentials email:', error.message);
    return { success: false, error: error.message };
  }
};

/**
 * Backward compatibility alias for sendAdminCredentialsEmail
 */
const sendAdminCredentialsEmail = (params) => {
  return sendCredentialsEmail({ ...params, role: params.role || 'admin' });
};

/**
 * Dedicated helper for Staff credentials (Receptionist, Coach, Trainer)
 */
const sendStaffCredentialsEmail = (params) => {
  return sendCredentialsEmail({ ...params, role: params.role || 'staff' });
};

/**
 * Sends a 6-digit password reset verification code via SMTP
 *
 * @param {Object} params
 * @param {string} params.to - Recipient email
 * @param {string} [params.name] - User display name
 * @param {string} params.otp - 6-digit OTP verification code
 * @param {string} [params.domain] - 'sports' | 'fitness'
 */
const sendPasswordResetOtpEmail = async ({ to, name = 'Member', otp, domain = 'fitness' }) => {
  try {
    const transporter = createTransporter();
    if (!transporter) {
      return { success: false, error: 'SMTP credentials are not configured on the server.' };
    }

    const from = process.env.SMTP_FROM || `"PAMS FITNESS AND SPORTS" <${process.env.SMTP_USER}>`;
    const isSports = String(domain || '').toLowerCase() === 'sports';
    const accentColor = isSports ? '#059669' : '#D97706';
    const accentBg = isSports ? '#ECFDF5' : '#FFFBEB';
    const accentBorder = isSports ? '#A7F3D0' : '#FDE68A';
    const safeName = String(name || 'Member').replace(/[<>&"]/g, '');

    const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>PAMS Password Reset Verification</title>
</head>
<body style="margin:0;padding:0;background:#F8FAFC;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0F172A;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:16px;overflow:hidden;box-shadow:0 10px 30px rgba(15,23,42,0.06);">
          <tr>
            <td style="padding:24px 28px 18px;border-bottom:1px solid #F1F5F9;">
              <div style="font-size:11px;font-weight:800;letter-spacing:1.4px;color:${accentColor};text-transform:uppercase;margin-bottom:6px;">PAMS FITNESS &amp; SPORTS</div>
              <h1 style="margin:0;font-size:22px;font-weight:800;color:#0F172A;">Password Reset Code</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 28px;">
              <p style="margin:0 0 14px;font-size:14px;line-height:1.55;color:#334155;">Hello <strong>${safeName}</strong>,</p>
              <p style="margin:0 0 20px;font-size:14px;line-height:1.55;color:#475569;">Use the verification code below to reset your PAMS account password. This code expires in <strong>10 minutes</strong>.</p>
              <div style="background:${accentBg};border:1.5px solid ${accentBorder};border-radius:12px;padding:18px;text-align:center;margin-bottom:20px;">
                <div style="font-size:11px;font-weight:700;letter-spacing:1.5px;color:${accentColor};text-transform:uppercase;margin-bottom:6px;">Verification Code</div>
                <div style="font-size:32px;font-weight:900;letter-spacing:8px;color:#0F172A;font-family:'Courier New',monospace;">${otp}</div>
              </div>
              <p style="margin:0;font-size:12.5px;line-height:1.5;color:#64748B;">If you did not request a password reset, you can safely ignore this email—your current password will remain unchanged.</p>
            </td>
          </tr>
          <tr>
            <td style="padding:14px 28px;background:#F8FAFC;border-top:1px solid #F1F5F9;font-size:11.5px;color:#94A3B8;text-align:center;">
              &copy; ${new Date().getFullYear()} PAMS Fitness &amp; Sports. Automated security message.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

    const plainText = `Hello ${safeName},\n\nYour PAMS password reset verification code is: ${otp}\n\nThis code expires in 10 minutes. If you did not request this reset, please ignore this email.\n\nPAMS Fitness & Sports`;

    const info = await transporter.sendMail({
      from,
      to,
      subject: `${otp} is your PAMS password reset code`,
      text: plainText,
      html: htmlContent,
    });

    console.log(`✅ [SMTP] Password reset OTP sent to ${to} (MessageId: ${info.messageId})`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ [SMTP] Failed to send password reset OTP:', error.message);
    return { success: false, error: error.message };
  }
};

module.exports = {
  sendCredentialsEmail,
  sendAdminCredentialsEmail,
  sendStaffCredentialsEmail,
  sendPasswordResetOtpEmail,
};
