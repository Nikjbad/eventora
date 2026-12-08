const nodemailer = require("nodemailer");
const path = require("path");
const dotenv = require("dotenv");

dotenv.config({ path: path.join(__dirname, "..", ".env") });

const COMPANY_NAME = "Eventora";

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const formatOtpType = (type) => {
  const normalized = String(type || "accountVerification").trim();
  if (normalized === "accountVerification") return "Account Verification";
  if (normalized === "event booking" || normalized === "eventBooking") return "Event Booking";
  return normalized.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/\b\w/g, (c) => c.toUpperCase());
};

const wrapEmailLayout = ({ preheader, title, bodyHtml }) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background-color:#f3f4f6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#111827;">
  <span style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preheader)}</span>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f3f4f6;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background-color:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e5e7eb;">
          <tr>
            <td style="background-color:#111827;padding:24px 32px;text-align:left;">
              <div style="font-size:20px;font-weight:800;letter-spacing:1.5px;color:#ffffff;text-transform:uppercase;">${COMPANY_NAME}</div>
              <div style="font-size:12px;color:#9ca3af;margin-top:4px;">Event Ticketing &amp; Management Platform</div>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="background-color:#f9fafb;padding:20px 32px;border-top:1px solid #e5e7eb;font-size:12px;line-height:1.6;color:#6b7280;">
              <p style="margin:0 0 6px 0;">This is an automated message from <strong>${COMPANY_NAME}</strong>. Please do not reply directly to this email.</p>
              <p style="margin:0;">&copy; ${new Date().getFullYear()} ${COMPANY_NAME}. All rights reserved.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`.trim();

const getTransporter = () => {
  const user = process.env.EMAIL_USER?.trim();
  const pass = process.env.EMAIL_PASS?.replace(/\s+/g, "");

  if (!user || !pass) {
    throw new Error("EMAIL_USER and EMAIL_PASS must be configured");
  }

  return {
    user,
    transporter: nodemailer.createTransport({
      service: process.env.EMAIL_SERVICE || "gmail",
      auth: { user, pass },
    }),
  };
};

const deliverEmail = async ({ to, toName, subject, text, html }) => {
  const brevoApiKey = process.env.BREVO_API_KEY?.trim();
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  const senderEmail = (process.env.EMAIL_FROM || process.env.EMAIL_USER || "").trim();

  if (brevoApiKey) {
    if (!senderEmail) {
      throw new Error("EMAIL_FROM or EMAIL_USER must be configured for Brevo");
    }
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        accept: "application/json",
        "api-key": brevoApiKey,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        sender: { name: COMPANY_NAME, email: senderEmail },
        to: [{ email: to, ...(toName ? { name: toName } : {}) }],
        subject,
        htmlContent: html,
        textContent: text,
      }),
    });

    if (!response.ok) {
      const details = await response.text();
      throw new Error(`Brevo API error (${response.status}): ${details}`);
    }
    return true;
  }

  if (resendApiKey) {
    const fromAddress = senderEmail || "onboarding@resend.dev";
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: `${COMPANY_NAME} <${fromAddress}>`,
        to: [to],
        subject,
        html,
        text,
      }),
    });

    if (!response.ok) {
      const details = await response.text();
      throw new Error(`Resend API error (${response.status}): ${details}`);
    }
    return true;
  }

  const { user, transporter } = getTransporter();
  await transporter.sendMail({
    from: `"${COMPANY_NAME}" <${user}>`,
    to,
    subject,
    text,
    html,
  });
  return true;
};

const sendBookingEmail = async (userEmail, username, eventTitle) => {
  if (!userEmail || !username || !eventTitle) {
    throw new Error("Recipient, username, and event title are required");
  }

  const safeName = escapeHtml(username);
  const safeEvent = escapeHtml(eventTitle);

  const text = [
    `Dear ${username},`,
    "",
    `We are pleased to confirm your booking with ${COMPANY_NAME}.`,
    "",
    `Event: ${eventTitle}`,
    "Booking Status: Confirmed",
    "",
    "You can view and manage your booking details anytime from your Eventora dashboard.",
    "",
    "Thank you for choosing Eventora.",
    "",
    "Best regards,",
    `${COMPANY_NAME} Events Team`,
  ].join("\n");

  const html = wrapEmailLayout({
    preheader: `Your booking for ${eventTitle} is confirmed.`,
    title: `Booking Confirmed - ${eventTitle}`,
    bodyHtml: `
      <div style="display:inline-block;background-color:#ecfdf5;color:#065f46;font-size:12px;font-weight:700;padding:4px 10px;border-radius:9999px;text-transform:uppercase;letter-spacing:0.6px;margin-bottom:16px;">
        Booking Confirmed
      </div>
      <h1 style="margin:0 0 16px 0;font-size:22px;font-weight:700;color:#111827;">Your reservation is confirmed</h1>
      <p style="margin:0 0 16px 0;font-size:15px;line-height:1.6;color:#374151;">Dear <strong>${safeName}</strong>,</p>
      <p style="margin:0 0 20px 0;font-size:15px;line-height:1.6;color:#374151;">
        Thank you for booking with ${COMPANY_NAME}. Your registration has been reviewed and officially confirmed.
      </p>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;margin-bottom:24px;">
        <tr>
          <td style="padding:16px 20px;">
            <div style="font-size:12px;text-transform:uppercase;letter-spacing:0.6px;color:#6b7280;font-weight:600;margin-bottom:4px;">Event</div>
            <div style="font-size:16px;font-weight:700;color:#111827;margin-bottom:12px;">${safeEvent}</div>
            <div style="font-size:12px;text-transform:uppercase;letter-spacing:0.6px;color:#6b7280;font-weight:600;margin-bottom:4px;">Status</div>
            <div style="font-size:14px;font-weight:700;color:#059669;">Confirmed</div>
          </td>
        </tr>
      </table>
      <p style="margin:0 0 20px 0;font-size:14px;line-height:1.6;color:#4b5563;">
        You can view and manage your booking anytime by signing in to your ${COMPANY_NAME} dashboard.
      </p>
      <p style="margin:0;font-size:14px;line-height:1.6;color:#374151;">
        Best regards,<br />
        <strong>${COMPANY_NAME} Events Team</strong>
      </p>
    `,
  });

  await deliverEmail({
    to: userEmail,
    toName: username,
    subject: `${COMPANY_NAME} | Booking Confirmed: ${eventTitle}`,
    text,
    html,
  });

  return true;
};

const sendOtpEmail = async (userEmail, otp, type = "accountVerification") => {
  if (!userEmail || !otp) {
    throw new Error("Recipient email and OTP are required");
  }

  const actionLabel = formatOtpType(type);
  const safeAction = escapeHtml(actionLabel);
  const safeOtp = escapeHtml(otp);

  const text = [
    "Hello,",
    "",
    `We received a request for ${actionLabel} on your ${COMPANY_NAME} account.`,
    "",
    `Your One-Time Password (OTP): ${otp}`,
    "",
    "This verification code will expire in 5 minutes.",
    "For your security, please do not share this code with anyone. Eventora representatives will never ask you for your OTP.",
    "",
    "If you did not request this verification, you may safely ignore this email.",
    "",
    "Regards,",
    `${COMPANY_NAME} Security & Support Team`,
  ].join("\n");

  const html = wrapEmailLayout({
    preheader: `Your ${COMPANY_NAME} verification code is ${otp}. Valid for 5 minutes.`,
    title: `${COMPANY_NAME} Verification Code`,
    bodyHtml: `
      <h1 style="margin:0 0 12px 0;font-size:22px;font-weight:700;color:#111827;">Verification Code</h1>
      <p style="margin:0 0 20px 0;font-size:15px;line-height:1.6;color:#374151;">
        We received a request for <strong>${safeAction}</strong> on your ${COMPANY_NAME} account. Please use the one-time password below to complete your verification:
      </p>
      <div style="background-color:#f9fafb;border:1px solid #e5e7eb;border-radius:10px;padding:20px;text-align:center;margin-bottom:20px;">
        <div style="font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#6b7280;font-weight:700;margin-bottom:8px;">One-Time Password</div>
        <div style="font-size:32px;font-weight:800;letter-spacing:8px;color:#111827;font-family:'Courier New',Courier,monospace;">${safeOtp}</div>
      </div>
      <p style="margin:0 0 12px 0;font-size:14px;line-height:1.6;color:#374151;">
        This code is valid for <strong>5 minutes</strong>.
      </p>
      <p style="margin:0 0 20px 0;font-size:13px;line-height:1.6;color:#6b7280;">
        For your protection, never share this code with anyone. ${COMPANY_NAME} staff will never ask you for your verification code. If you did not initiate this request, you can safely ignore this email.
      </p>
      <p style="margin:0;font-size:14px;line-height:1.6;color:#374151;">
        Regards,<br />
        <strong>${COMPANY_NAME} Security &amp; Support Team</strong>
      </p>
    `,
  });

  await deliverEmail({
    to: userEmail,
    subject: `${COMPANY_NAME} | Verification Code for ${actionLabel}`,
    text,
    html,
  });

  return true;
};

module.exports = { sendBookingEmail, sendOtpEmail };
