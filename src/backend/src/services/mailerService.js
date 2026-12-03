import nodemailer from 'nodemailer';
import { config } from '../config/index.js';

class MailerService {
  constructor() {
    this.transporter = null;
  }

  async getTransporter() {
    if (this.transporter) return this.transporter;

    if (config.smtp.user && config.smtp.pass) {
      this.transporter = nodemailer.createTransport({
        host: config.smtp.host,
        port: config.smtp.port,
        secure: config.smtp.secure,
        auth: {
          user: config.smtp.user,
          pass: config.smtp.pass,
        },
      });
    } else {
      // In development without credentials, use a test stream transporter or Ethereal
      this.transporter = nodemailer.createTransport({
        streamTransport: true,
        newline: 'windows',
      });
    }

    return this.transporter;
  }

  /**
   * Sends an account verification email containing the signed token link
   */
  async sendVerificationEmail(email, username, verificationToken) {
    const verificationUrl = `${config.frontendUrl}/verify-email?token=${verificationToken}`;
    const apiFallbackUrl = `http://localhost:${config.port}/api/auth/verify-email?token=${verificationToken}`;

    const htmlContent = `
      <div style="background-color: #0b0f19; color: #ffffff; padding: 40px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; border-radius: 16px;">
        <div style="text-align: center; margin-bottom: 24px;">
          <h1 style="color: #60a5fa; margin: 0; font-size: 28px; letter-spacing: 2px;">NASA EXPLORER</h1>
          <p style="color: #94a3b8; font-size: 14px; margin-top: 4px;">Planetary Exploration & Habitability Network</p>
        </div>
        <div style="background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(255, 255, 255, 0.15); border-radius: 12px; padding: 24px; margin-bottom: 24px;">
          <h2 style="color: #f8fafc; font-size: 20px; margin-top: 0;">Welcome aboard, ${username}!</h2>
          <p style="color: #cbd5e1; line-height: 1.6;">
            Your credentials have been recorded. To activate your orbital telemetry access and explore Moon, Mars, and custom planetary surfaces, please verify your email address.
          </p>
          <div style="text-align: center; margin: 32px 0;">
            <a href="${verificationUrl}" 
               style="background: linear-gradient(135deg, #2563eb, #1d4ed8); color: #ffffff; text-decoration: none; padding: 14px 28px; border-radius: 9999px; font-weight: 600; display: inline-block; box-shadow: 0 4px 14px rgba(37, 99, 235, 0.4);">
              Verify Your Account
            </a>
          </div>
          <p style="color: #94a3b8; font-size: 12px; line-height: 1.5;">
            Or copy and paste this direct verification link into your browser:<br/>
            <a href="${verificationUrl}" style="color: #38bdf8;">${verificationUrl}</a>
          </p>
          <p style="color: #64748b; font-size: 11px;">
            Direct API Endpoint: <a href="${apiFallbackUrl}" style="color: #94a3b8;">${apiFallbackUrl}</a>
          </p>
        </div>
        <p style="text-align: center; color: #64748b; font-size: 12px;">
          If you did not initiate this registration, please disregard this transmission.
        </p>
      </div>
    `;

    try {
      const transporter = await this.getTransporter();
      await transporter.sendMail({
        from: config.smtp.from,
        to: email,
        subject: 'NASA Explorer — Activate Your Planetary Access Account',
        html: htmlContent,
      });

      console.log(`[Email] Verification email dispatched to: ${email}`);
      console.log(`[Email] Verification link: ${verificationUrl}`);
      return { success: true, verificationUrl, apiFallbackUrl };
    } catch (err) {
      console.error('[Email] Failed to send verification email:', err);
      // Do not throw fatal error in development so registration can still proceed
      return { success: false, error: err.message, verificationUrl, apiFallbackUrl };
    }
  }
}

export const mailerService = new MailerService();
