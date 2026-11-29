import nodemailer from "nodemailer";

export function createPasswordResetMailer() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT);
  const user = process.env.SMTP_USER;
  const password = process.env.SMTP_PASSWORD;
  const from = process.env.SMTP_FROM;
  const appUrl = process.env.APP_URL;
  const secureValue = process.env.SMTP_SECURE;

  if (
    !host ||
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535 ||
    !user ||
    !password ||
    !from ||
    !appUrl ||
    (secureValue && !["true", "false"].includes(secureValue.toLowerCase()))
  ) {
    throw new Error("SMTP or APP_URL configuration is incomplete");
  }

  const parsedAppUrl = new URL(appUrl);
  if (parsedAppUrl.protocol !== "http:" && parsedAppUrl.protocol !== "https:") {
    throw new Error("APP_URL must use HTTP or HTTPS");
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: secureValue ? secureValue.toLowerCase() === "true" : port === 465,
    auth: { user, pass: password },
  });

  return {
    transporter,
    from,
    appUrl: appUrl.replace(/\/+$/, ""),
  };
}

export async function sendPasswordResetEmail(
  transporter: ReturnType<typeof nodemailer.createTransport>,
  from: string,
  email: string,
  resetUrl: string
) {
  await transporter.sendMail({
    from,
    to: email,
    subject: "Reset your VitaCare password",
    text: `Use this link to reset your VitaCare password. It expires in one hour:\n\n${resetUrl}\n\nIf you did not request this, you can ignore this email.`,
    html: `<p>Use the link below to reset your VitaCare password. It expires in one hour.</p><p><a href="${resetUrl}">Reset password</a></p><p>If you did not request this, you can ignore this email.</p>`,
  });
}
