const nodemailer = require('nodemailer');

/**
 * Creates and returns a nodemailer transporter configured with .env SMTP settings
 */
const createTransporter = () => {
  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = parseInt(process.env.SMTP_PORT, 10) || 587;
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: {
      user,
      pass,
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
 * @param {string} [params.assignedService] - Assigned service discipline (gym, yoga, zumba, all)
 * @param {string} params.password - Auto-generated password
 * @param {string} [params.portalUrl] - Login portal link
 */
const sendAdminCredentialsEmail = async ({ to, name, role = 'admin', domain = 'fitness', assignedService = 'gym', password, portalUrl }) => {
  try {
    const transporter = createTransporter();
    const from = process.env.SMTP_FROM || `"PAMS FITNESS AND SPORTS" <${process.env.SMTP_USER}>`;
    const loginUrl = portalUrl || 'http://localhost:5173';

    const serviceKey = (assignedService || domain || 'gym').toLowerCase();
    let serviceTitle = '🏋️ Gym & Strength Arena Administrator';
    let serviceDesc = 'Operational management for Gym, Strength & Conditioning, floor slots, and trainer rosters.';

    if (serviceKey === 'yoga') {
      serviceTitle = '🧘 Yoga & Mindfulness Administrator';
      serviceDesc = 'Operational management for Yoga, Meditation sessions, studio bookings, and attendance.';
    } else if (serviceKey === 'zumba' || serviceKey === 'dance') {
      serviceTitle = '💃 Zumba & Dance Studio Administrator';
      serviceDesc = 'Operational management for Zumba high-energy cardio classes, dance sessions, and playlists.';
    } else if (serviceKey === 'all') {
      serviceTitle = '⚡ General Arena Administrator (All Disciplines)';
      serviceDesc = 'Full operational authority across Gym, Yoga, and Zumba disciplines.';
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
        .container { max-width: 560px; margin: 0 auto; background: #0F1422; border-radius: 14px; border: 1px solid #1E293B; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.5); }
        .header { background: linear-gradient(135deg, #FF2E3B 0%, #B91C1C 100%); padding: 28px 24px; text-align: center; }
        .header h1 { margin: 0; color: #ffffff; font-size: 22px; font-weight: 800; letter-spacing: 0.5px; }
        .header p { margin: 6px 0 0 0; color: rgba(255,255,255,0.9); font-size: 13px; }
        .body { padding: 28px 24px; color: #E2E8F0; }
        .welcome-text { font-size: 15px; line-height: 1.5; margin-bottom: 20px; }
        .role-badge { display: inline-block; background: rgba(255,46,59,0.15); border: 1px solid rgba(255,46,59,0.4); color: #FF5A65; padding: 8px 16px; border-radius: 8px; font-weight: 700; font-size: 14px; margin-bottom: 12px; }
        .cred-box { background: #171E2F; border: 1px solid #2B354D; border-radius: 10px; padding: 20px; margin: 20px 0; }
        .cred-row { display: flex; justify-content: space-between; margin-bottom: 12px; padding-bottom: 12px; border-bottom: 1px solid rgba(255,255,255,0.06); font-size: 14px; }
        .cred-row:last-child { margin-bottom: 0; padding-bottom: 0; border-bottom: none; }
        .cred-label { color: #94A3B8; font-weight: 600; }
        .cred-val { color: #FFFFFF; font-weight: 700; font-family: monospace; font-size: 14px; }
        .btn-login { display: block; width: fit-content; margin: 24px auto 10px auto; background: #FF2E3B; color: #ffffff !important; text-decoration: none; padding: 12px 28px; border-radius: 8px; font-weight: 700; font-size: 14px; text-align: center; }
        .footer { background: #0B0F19; padding: 16px 24px; text-align: center; font-size: 11px; color: #64748B; border-top: 1px solid #1E293B; }
        .notice { font-size: 12px; color: #94A3B8; line-height: 1.4; background: rgba(245, 158, 11, 0.1); border-left: 3px solid #F59E0B; padding: 10px 12px; border-radius: 4px; margin-top: 18px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>PAMS FITNESS & SPORTS</h1>
          <p>Super Administrator Authority Gateway</p>
        </div>
        <div class="body">
          <p class="welcome-text">Hello <strong>${name}</strong>,</p>
          <p class="welcome-text">You have been granted administrator access to the <strong>PAMS Portal</strong> by the Super Admin. Below are your official system login credentials.</p>
          
          <div class="role-badge">
            ${serviceTitle}
          </div>
          <p style="font-size: 13px; color: #94A3B8; margin-top: -4px; margin-bottom: 16px;">
            ${serviceDesc}
          </p>

          <div class="cred-box">
            <div class="cred-row">
              <span class="cred-label">Login Email:</span>
              <span class="cred-val">${to}</span>
            </div>
            <div class="cred-row">
              <span class="cred-label">Auto-Generated Password:</span>
              <span class="cred-val" style="color: #FF5A65; background: rgba(255,46,59,0.1); padding: 3px 10px; border-radius: 4px; letter-spacing: 1px;">${password}</span>
            </div>
            <div class="cred-row">
              <span class="cred-label">Assigned Discipline:</span>
              <span class="cred-val">${serviceTitle}</span>
            </div>
          </div>

          <a href="${loginUrl}" class="btn-login" target="_blank">Login to PAMS Portal</a>

          <div class="notice">
            🔒 <strong>Security Advice:</strong> Please log in using this auto-generated password and update your password upon your first session.
          </div>
        </div>
        <div class="footer">
          <p>© 2026 PAMS Fitness & Sports Arena. All rights reserved.</p>
          <p>This is an automated system dispatch. Please do not reply directly to this email.</p>
        </div>
      </div>
    </body>
    </html>
    `;

    const info = await transporter.sendMail({
      from,
      to,
      subject: `🛡️ Your PAMS Administrator Credentials - ${serviceTitle}`,
      text: `Hello ${name},\n\nYou have been assigned as ${serviceTitle} in PAMS Fitness & Sports Arena.\n\nLogin Email: ${to}\nAuto-Generated Password: ${password}\n\nLogin Portal: ${loginUrl}\n\nPlease change your password upon logging in.`,
      html: htmlContent,
    });

    console.log('✅ Admin credentials email sent successfully to:', to, 'MessageId:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error sending admin credentials email:', error);
    return { success: false, error: error.message };
  }
};

module.exports = {
  sendAdminCredentialsEmail,
};
