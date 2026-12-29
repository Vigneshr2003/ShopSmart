import nodemailer from "nodemailer";
import type { Transporter } from "nodemailer";
import { ENV, getMissingBrevoKeys } from "../config/env.js";

let cachedTransporter: Transporter | null = null;

const BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";
const MAIL_TIMEOUT_MS = 8000;

function ensureBrevoConfigured(): void {
  const missing = getMissingBrevoKeys();
  if (missing.length > 0) {
    const err = new Error(
      `Email service is not configured. Missing server env keys: ${missing.join(", ")}`,
    );
    (err as Error & { code?: string }).code = "MAIL_NOT_CONFIGURED";
    throw err;
  }
}

function getTransporter(): Transporter {
  ensureBrevoConfigured();

  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      host: ENV.brevo.host,
      port: ENV.brevo.port,
      secure: ENV.brevo.port === 465,
      connectionTimeout: MAIL_TIMEOUT_MS,
      greetingTimeout: MAIL_TIMEOUT_MS,
      socketTimeout: 10000,
      auth: {
        user: ENV.brevo.user,
        pass: ENV.brevo.pass,
      },
    });
  }

  return cachedTransporter;
}

interface MailPayload {
  to: string;
  toName?: string;
  subject: string;
  text: string;
  html: string;
}

/**
 * Sends email over Brevo HTTPS API (port 443, works on Render Free Tier) when
 * BREVO_API_KEY is set; otherwise falls back to Nodemailer SMTP with timeouts.
 */
async function sendMail(payload: MailPayload): Promise<void> {
  ensureBrevoConfigured();

  if (ENV.brevo.apiKey) {
    const response = await fetch(BREVO_API_URL, {
      method: "POST",
      headers: {
        "api-key": ENV.brevo.apiKey,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        sender: {
          name: ENV.brevo.fromName,
          email: ENV.brevo.fromEmail,
        },
        to: [
          payload.toName
            ? { email: payload.to, name: payload.toName }
            : { email: payload.to },
        ],
        subject: payload.subject,
        textContent: payload.text,
        htmlContent: payload.html,
      }),
      signal: AbortSignal.timeout(MAIL_TIMEOUT_MS),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => "");
      throw new Error(
        `Brevo API request failed with status ${response.status}${errorText ? `: ${errorText.slice(0, 200)}` : ""}`,
      );
    }
    return;
  }

  const transporter = getTransporter();
  await transporter.sendMail({
    from: `"${ENV.brevo.fromName}" <${ENV.brevo.fromEmail}>`,
    to: payload.to,
    subject: payload.subject,
    text: payload.text,
    html: payload.html,
  });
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

  await sendMail({
    to,
    toName: name,
    subject: `${otp} is your ShopSmart verification code`,
    text: `Hi ${safeName},\n\nYour ShopSmart verification code is: ${otp}\n\nThis code expires in ${expiresInMinutes} minutes.\nIf you did not request this, please ignore this email.`,
    html,
  });
}

interface OrderEmailItem {
  title: string;
  color: string | null;
  size: string | null;
  quantity: number;
  lineTotal: number;
}

interface SendOrderConfirmationEmailOptions {
  to: string;
  name: string;
  orderNumber: string;
  paymentMethod: "COD" | "RAZORPAY";
  paymentStatus: string;
  items: OrderEmailItem[];
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
  shippingAddress: {
    fullName: string;
    houseNumber: string;
    street: string;
    city: string;
    state: string;
    pinCode: string;
    mobileNumber: string;
  };
}

function escapeHtml(value: string): string {
  return value.replace(/[<>&"']/g, (ch) => {
    switch (ch) {
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case "&":
        return "&amp;";
      case '"':
        return "&quot;";
      case "'":
        return "&#39;";
      default:
        return ch;
    }
  });
}

function formatInrPlain(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Sends a branded ShopSmart order confirmation email via Brevo SMTP.
 */
export async function sendOrderConfirmationEmail(
  options: SendOrderConfirmationEmailOptions,
): Promise<void> {
  const safeName = escapeHtml(options.name);
  const safeOrderNo = escapeHtml(options.orderNumber);
  const addr = options.shippingAddress;

  const itemRowsHtml = options.items
    .map((item) => {
      const variantMeta = [item.color, item.size].filter(Boolean).join(" · ");
      return `
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #DDDCD5;font-size:14px;color:#20221F;">
            <strong>${escapeHtml(item.title)}</strong>
            ${variantMeta ? `<br /><span style="font-size:12px;color:#73756F;">${escapeHtml(variantMeta)}</span>` : ""}
            <br /><span style="font-size:12px;color:#73756F;">Qty: ${item.quantity}</span>
          </td>
          <td style="padding:10px 0;border-bottom:1px solid #DDDCD5;font-size:14px;color:#20221F;text-align:right;white-space:nowrap;">
            ${formatInrPlain(item.lineTotal)}
          </td>
        </tr>
      `;
    })
    .join("");

  const paymentLabel =
    options.paymentMethod === "COD"
      ? "Cash on Delivery (Pending)"
      : `Online Payment (${options.paymentStatus})`;

  const html = `
    <div style="margin:0;padding:32px 16px;background:#F4F1EA;font-family:Inter,'Helvetica Neue',Arial,sans-serif;color:#20221F;">
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #DDDCD5;">
        <tr>
          <td style="padding:26px 32px;border-bottom:2px solid #49604A;background:#20221F;color:#F4F1EA;">
            <span style="font-size:20px;font-weight:700;letter-spacing:-0.03em;">Shop<span style="font-weight:400;">Smart</span></span>
          </td>
        </tr>
        <tr>
          <td style="padding:32px;">
            <p style="margin:0 0 8px;font-size:12px;letter-spacing:0.14em;text-transform:uppercase;color:#49604A;font-weight:600;">Order Confirmation</p>
            <h1 style="margin:0 0 10px;font-size:24px;font-weight:600;letter-spacing:-0.02em;color:#20221F;">Thank you for your order</h1>
            <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#555752;">
              Hi ${safeName}, we have received order <strong>${safeOrderNo}</strong> (${escapeHtml(paymentLabel)}).
            </p>

            <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-top:1px solid #DDDCD5;margin-bottom:20px;">
              ${itemRowsHtml}
              <tr>
                <td style="padding:10px 0 4px;font-size:13px;color:#73756F;">Subtotal</td>
                <td style="padding:10px 0 4px;font-size:13px;color:#20221F;text-align:right;">${formatInrPlain(options.subtotal)}</td>
              </tr>
              <tr>
                <td style="padding:4px 0;font-size:13px;color:#73756F;">Delivery</td>
                <td style="padding:4px 0;font-size:13px;color:#49604A;text-align:right;">${options.deliveryFee === 0 ? "FREE" : formatInrPlain(options.deliveryFee)}</td>
              </tr>
              <tr>
                <td style="padding:12px 0 0;border-top:1px solid #DDDCD5;font-size:16px;font-weight:700;color:#20221F;">Total</td>
                <td style="padding:12px 0 0;border-top:1px solid #DDDCD5;font-size:16px;font-weight:700;color:#20221F;text-align:right;">${formatInrPlain(options.totalAmount)}</td>
              </tr>
            </table>

            <div style="padding:16px;background:#F4F1EA;border:1px solid #DDDCD5;font-size:13px;line-height:1.6;color:#20221F;">
              <p style="margin:0 0 6px;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#49604A;font-weight:600;">Delivery Address</p>
              <strong>${escapeHtml(addr.fullName)}</strong><br />
              ${escapeHtml(addr.houseNumber)}, ${escapeHtml(addr.street)}<br />
              ${escapeHtml(addr.city)}, ${escapeHtml(addr.state)} — ${escapeHtml(addr.pinCode)}<br />
              Phone: ${escapeHtml(addr.mobileNumber)}
            </div>
          </td>
        </tr>
      </table>
    </div>
  `;

  const textItems = options.items
    .map((item) => `- ${item.title} (x${item.quantity}): ${formatInrPlain(item.lineTotal)}`)
    .join("\n");

  await sendMail({
    to: options.to,
    toName: options.name,
    subject: `ShopSmart Order Confirmed — ${options.orderNumber}`,
    text: `Hi ${options.name},\n\nYour order ${options.orderNumber} (${paymentLabel}) is confirmed.\n\n${textItems}\n\nSubtotal: ${formatInrPlain(options.subtotal)}\nDelivery: ${options.deliveryFee === 0 ? "FREE" : formatInrPlain(options.deliveryFee)}\nTotal: ${formatInrPlain(options.totalAmount)}\n\nDelivery to:\n${addr.fullName}\n${addr.houseNumber}, ${addr.street}\n${addr.city}, ${addr.state} - ${addr.pinCode}\nPhone: ${addr.mobileNumber}`,
    html,
  });
}

/**
 * Sends a branded ShopSmart password reset OTP email via Brevo SMTP.
 */
export async function sendPasswordResetOtpEmail({
  to,
  name,
  otp,
  expiresInMinutes,
}: SendOtpEmailOptions): Promise<void> {
  const safeName = escapeHtml(name);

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
            <p style="margin:0 0 8px;font-size:12px;letter-spacing:0.14em;text-transform:uppercase;color:#49604A;font-weight:600;">Password Reset</p>
            <h1 style="margin:0 0 12px;font-size:24px;font-weight:600;letter-spacing:-0.02em;color:#20221F;">Reset your password</h1>
            <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#555752;">
              Hi ${safeName}, use the one-time code below to set a new password for your ShopSmart account.
            </p>
            <div style="margin:0 0 24px;padding:18px 24px;background:#F4F1EA;border:1px solid #DDDCD5;text-align:center;">
              <span style="font-size:32px;font-weight:700;letter-spacing:0.28em;color:#20221F;">${otp}</span>
            </div>
            <p style="margin:0 0 8px;font-size:13px;line-height:1.5;color:#73756F;">
              This code expires in <strong>${expiresInMinutes} minutes</strong>. Never share it with anyone.
            </p>
            <p style="margin:0;font-size:13px;line-height:1.5;color:#73756F;">
              If you did not request a password reset, you can safely ignore this email.
            </p>
          </td>
        </tr>
      </table>
    </div>
  `;

  await sendMail({
    to,
    toName: name,
    subject: `${otp} is your ShopSmart password reset code`,
    text: `Hi ${name},\n\nYour ShopSmart password reset code is: ${otp}\n\nThis code expires in ${expiresInMinutes} minutes.\nIf you did not request this, please ignore this email.`,
    html,
  });
}
