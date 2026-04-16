const nodemailer = require('nodemailer');

const sendInviteEmail = async (userData) => {
  const { name, email, password, role } = userData;

  // Configure transporter (User needs to add these to .env)
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS, // Use App Password for Gmail
    },
  });

  const mailOptions = {
    from: `"Zyllabus Admin" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: `[Zyllabus] Institutional Invitation: ${role} Profile Activated`,
    html: `
      <div style="font-family: 'Inter', system-ui, sans-serif; max-width: 600px; margin: 0 auto; background: #fafafa; border-radius: 20px; overflow: hidden; border: 1px solid #e5e7eb;">
        <div style="background: #020617; padding: 40px; text-align: center;">
          <img src="https://zyllabus.com/logo.png" alt="Zyllabus" style="height: 40px; margin-bottom: 20px;">
          <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.02em;">Institutional Activation</h1>
        </div>
        
        <div style="padding: 40px; background: #ffffff;">
          <p style="font-size: 16px; color: #475569; line-height: 1.6;">Hello <strong>${name}</strong>,</p>
          <p style="font-size: 16px; color: #475569; line-height: 1.6;">
            A high-level <strong>${role}</strong> profile has been provisioned for you on the Zyllabus Academic Platform. You now have executive oversight of academic assets and institutional governance.
          </p>
          
          <div style="background: #f8fafc; border: 1px solid #f1f5f9; border-radius: 12px; padding: 25px; margin: 30px 0;">
            <p style="margin: 0 0 10px 0; font-size: 14px; color: #64748b; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em;">Access Credentials</p>
            <div style="font-family: monospace; font-size: 15px; color: #1e293b;">
              <strong>Email:</strong> ${email}<br/>
              <strong>Key:</strong> ${password}
            </div>
          </div>
          
          <div style="text-align: center; margin-top: 40px;">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/login" style="background: #3b82f6; color: #ffffff; padding: 16px 32px; border-radius: 12px; text-decoration: none; font-weight: 800; display: inline-block; box-shadow: 0 10px 20px rgba(59, 130, 246, 0.25);">
              Login to Command Center
            </a>
          </div>
        </div>
        
        <div style="padding: 24px; background: #f1f5f9; text-align: center; font-size: 12px; color: #94a3b8;">
          &copy; 2026 Zyllabus Academic. This is an automated institutional message.<br/>
          Restricted to authorized PCU personnel only.
        </div>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    return true;
  } catch (error) {
    console.error('Email sending failed:', error);
    return false;
  }
};

module.exports = { sendInviteEmail };
