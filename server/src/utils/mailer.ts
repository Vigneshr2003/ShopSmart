import nodemailer from "nodemailer";
import type { Transporter } from "nodemailer";
import { ENV, getMissingBrevoKeys } from "../config/env.js";

let cachedTransporter: Transporter | null = null;

function getTransporter(): Transporter {
  const missing = getMissingBrevoKeys();
  if (missing.length > 0) {
    const err = new Error(
      `Email service is not configured. Missing server env keys: ${missing.join(", ")}`,
    );
    (err as Error & { code?: string }).code = "MAIL_NOT_CONFIGURED";
    throw err;
  }

  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      host: ENV.brevo.host,
      port: ENV.brevo.port,
      secure: ENV.brevo.port === 465,
      auth: {
        user: ENV.brevo.user,
        pass: ENV.brevo.pass,
      },
    });
  }

  return cachedTransporter;
}

interface SendOtpEmailOptions {
  to: string;
  name: string;
  otp: string;
  expiresInMinutes: number;
}

/**
 * Sends a clean ShopSmart-branded OTP verification email via Brevo SMTP.
 */
export async function sendOtpEmail({
  to,
  name,
  otp,
  expiresInMinutes,
}: SendOtpEmailOptions): Promise<void> {
  const transporter = getTransporter();
  const safeName = name.replace(/[<>&"']/g, "");

  const html = `
    <div style="margin:0;padding:32px 16px;background:#F4F1EA;font-family:Inter,'Helvetica Neue',Arial,sans-serif;color:#20221F;">
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:480px;margin:0 auto;background:#FFFFFF;border:1px solid #DDDCD5;">
        <tr>
          <td style="padding:28px 32px 18px;border-bottom:2px solid #49604A;background:#20221F;color:#F4F1EA;">
            <span style="font-size:20px;font-weight:700;letter-spacing:-0.03em;">Shop<span style="font-weight:400;">Smart</span></span>
          </td>
        </tr>
        <tr>
          <td style="padding:32px;">
            <p style="margin:0 0 8px;font-size:12px;letter-spacing:0.14em;text-transform:uppercase;color:#49604A;font-weight:600;">Email Verification</p>
            <h1 style="margin:0 0 12px;font-size:24px;font-weight:600;letter-spacing:-0.02em;color:#20221F;">Verify your account</h1>
            <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#555752;">
              Hi ${safeName}, use the one-time code below to finish creating your ShopSmart account.
            </p>
            <div style="margin:0 0 24px;padding:18px 24px;background:#F4F1EA;border:1px solid #DDDCD5;text-align:center;">
              <span style="font-size:32px;font-weight:700;letter-spacing:0.28em;color:#20221F;">${otp}</span>
            </div>
            <p style="margin:0 0 8px;font-size:13px;line-height:1.5;color:#73756F;">
              This code expires in <strong>${expiresInMinutes} minutes</strong>. Never share it with anyone.
            </p>
            <p style="margin:0;font-size:13px;line-height:1.5;color:#73756F;">
              If you did not request this account, you can safely ignore this email.
            </p>
          </td>
        </tr>
      </table>
    </div>
  `;

  const info = await transporter.sendMail({
    from: `"${ENV.brevo.fromName}" <${ENV.brevo.fromEmail}>`,
    to,
    subject: `${otp} is your ShopSmart verification code`,
    text: `Hi ${safeName},\n\nYour ShopSmart verification code is: ${otp}\n\nThis code expires in ${expiresInMinutes} minutes.\nIf you did not request this, please ignore this email.`,
    html,
  });

  if (!ENV.isProduction) {
    console.log(
      `[ShopSmart] OTP email queued for ${to} | from=${ENV.brevo.fromEmail} | messageId=${info.messageId}`,
    );
  }
}
