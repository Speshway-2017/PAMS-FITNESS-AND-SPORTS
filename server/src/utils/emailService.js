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
 * Sends an onboarding email with login credentials to newly created Administrator
 * @param {Object} params
 * @param {string} params.to - Recipient email
 * @param {string} params.name - Administrator name
 * @param {string} params.role - Administrator role ('admin' or 'superadmin')
 * @param {string} [params.domain] - Administrator domain
 * @param {string} [params.assignedService] - Assigned service discipline (gym, sports, fitness, all)
 * @param {string} params.password - Auto-generated password
 * @param {string} [params.portalUrl] - Login portal link
 */
const sendAdminCredentialsEmail = async ({
  to,
  name,
  role = 'admin',
  domain = 'fitness',
  assignedService = 'gym',
  password,
  portalUrl,
}) => {
  try {
    const transporter = createTransporter();
    if (!transporter) {
      console.warn('⚠️ [SMTP] Transporter could not be initialized. Check SMTP credentials in .env.');
      return { success: false, error: 'SMTP credentials missing' };
    }

    const from = process.env.SMTP_FROM || `"PAMS FITNESS AND SPORTS" <${process.env.SMTP_USER || 'abhigangamolla@gmail.com'}>`;
    const loginUrl = portalUrl || process.env.FRONTEND_URL || process.env.PORTAL_URL || 'http://localhost:5173';

    const serviceKey = (assignedService || domain || 'gym').toLowerCase();
    let serviceTitle = '🏋️ Gym & Fitness Arena Administrator';
    let serviceDesc = 'Operational management for Gym & Fitness Arena, strength conditioning, and athlete operations.';

    if (serviceKey === 'sports') {
      serviceTitle = '🏸 Sports Arenas & Academy Administrator';
      serviceDesc = 'Operational management for Badminton, Turf Cricket, Football, and Multi-Sport Arenas.';
    } else if (serviceKey === 'all') {
      serviceTitle = '⚡ General Arena Administrator (All Disciplines)';
      serviceDesc = 'Full operational management across Gym & Fitness and Sports Arenas.';
    }

    const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>PAMS Administrator Credentials</title>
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
      border-bottom: 2px solid #FF3278;
    }
    .logo-badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: rgba(255, 50, 120, 0.1);
      border: 1px solid rgba(255, 50, 120, 0.3);
      padding: 6px 14px;
      border-radius: 20px;
      color: #FF3278;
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
      background: rgba(255, 50, 120, 0.08);
      border: 1px solid rgba(255, 50, 120, 0.25);
      border-radius: 10px;
      padding: 16px 18px;
      margin-bottom: 24px;
    }
    .role-title {
      color: #FF3278;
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
    }
    .cred-label {
      color: #64748B;
      font-weight: 600;
      width: 40%;
    }
    .cred-val {
      color: #FFFFFF;
      font-weight: 700;
      text-align: right;
    }
    .cred-password-pill {
      display: inline-block;
      background: rgba(255, 50, 120, 0.15);
      color: #FF3278;
      border: 1px solid rgba(255, 50, 120, 0.4);
      padding: 4px 12px;
      border-radius: 6px;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 14px;
      font-weight: 800;
      letter-spacing: 0.8px;
    }
    .btn-container {
      text-align: center;
      margin: 28px 0 20px 0;
    }
    .btn-login {
      display: inline-block;
      background: #FF3278;
      color: #FFFFFF !important;
      text-decoration: none;
      padding: 13px 32px;
      border-radius: 8px;
      font-weight: 700;
      font-size: 14px;
      letter-spacing: 0.3px;
      box-shadow: 0 4px 16px rgba(255, 50, 120, 0.35);
    }
    .security-notice {
      background: rgba(245, 158, 11, 0.08);
      border-left: 3px solid #F59E0B;
      padding: 12px 14px;
      border-radius: 6px;
      font-size: 12px;
      color: #D1D5DB;
      line-height: 1.5;
      margin-top: 20px;
    }
    .footer {
      background: #0E1015;
      padding: 20px 28px;
      text-align: center;
      font-size: 11px;
      color: #64748B;
      border-top: 1px solid rgba(255, 255, 255, 0.06);
      line-height: 1.6;
    }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="container">
      <div class="header">
        <div class="logo-badge">⚡ PAMS.ARENA &bull; ACCESS GATEWAY</div>
        <h1>PAMS FITNESS & SPORTS</h1>
        <p>Administrator Access & Authority Dispatch</p>
      </div>
      <div class="body">
        <p class="welcome-text">
          Hello <strong>${name}</strong>,<br>
          You have been appointed as an Administrator on the <strong>PAMS Fitness & Sports Arena Platform</strong> by the Super Admin.
        </p>

        <div class="role-banner">
          <div class="role-title">${serviceTitle}</div>
          <p class="role-desc">${serviceDesc}</p>
        </div>

        <div class="cred-card">
          <div class="cred-card-title">🔒 Your Administrator Credentials</div>
          <table class="cred-table">
            <tr>
              <td class="cred-label">Login Email</td>
              <td class="cred-val">${to}</td>
            </tr>
            <tr>
              <td class="cred-label">Temporary Password</td>
              <td class="cred-val"><span class="cred-password-pill">${password}</span></td>
            </tr>
            <tr>
              <td class="cred-label">Operational Authority</td>
              <td class="cred-val" style="color: #10B981;">ACTIVE</td>
            </tr>
            <tr>
              <td class="cred-label">Portal URL</td>
              <td class="cred-val"><a href="${loginUrl}" style="color: #38BDF8; text-decoration: none;">${loginUrl}</a></td>
            </tr>
          </table>
        </div>

        <div class="btn-container">
          <a href="${loginUrl}" class="btn-login" target="_blank">Access Administrator Studio →</a>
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

    const info = await transporter.sendMail({
      from,
      to,
      subject: `🛡️ PAMS Administrator Access - Your Credentials for ${serviceTitle}`,
      text: `Hello ${name},\n\nYou have been assigned as ${serviceTitle} in PAMS Fitness & Sports Arena.\n\nLogin Email: ${to}\nTemporary Password: ${password}\nLogin Portal: ${loginUrl}\n\nPlease sign in and change your password upon your first session.\n\nPAMS Fitness & Sports Arena`,
      html: htmlContent,
    });

    console.log(`✅ [SMTP] Admin credentials email sent successfully to: ${to} (MessageId: ${info.messageId})`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ [SMTP] Error sending admin credentials email:', error.message);
    return { success: false, error: error.message };
  }
};

module.exports = {
  sendAdminCredentialsEmail,
};
