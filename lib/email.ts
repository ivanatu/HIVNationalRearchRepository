import nodemailer from "nodemailer";

type VerificationEmail = {
  name: string;
  token: string;
  to: string;
};

function getEmailConfiguration() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT ?? 587);
  const from = process.env.SMTP_FROM ??
    process.env.SMTP_USER;
  const appUrl =
    process.env.NEXTAUTH_URL ??
    process.env.NEXT_PUBLIC_APP_URL;

  if (!host || !Number.isInteger(port) || port < 1 || port > 65535 || !from) {
    throw new Error(
      "Email verification requires SMTP_HOST, a valid SMTP_PORT, and SMTP_FROM (or SMTP_USER)."
    );
  }

  if (!appUrl) {
    throw new Error(
      "Email verification requires NEXTAUTH_URL or NEXT_PUBLIC_APP_URL."
    );
  }

  let baseUrl: URL;

  try {
    baseUrl = new URL(appUrl);
  } catch {
    throw new Error(
      "NEXTAUTH_URL or NEXT_PUBLIC_APP_URL must be a valid absolute URL."
    );
  }

  if (
    baseUrl.protocol !== "http:" &&
    baseUrl.protocol !== "https:"
  ) {
    throw new Error(
      "The application URL must use HTTP or HTTPS."
    );
  }

  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (Boolean(user) !== Boolean(pass)) {
    throw new Error(
      "SMTP_USER and SMTP_PASS must be configured together."
    );
  }

  return {
    host,
    port,
    from,
    baseUrl: baseUrl.origin,
    secure: process.env.SMTP_SECURE === "true",
    auth: user && pass
      ? { user, pass }
      : undefined,
  };
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
}

export async function sendVerificationEmail({
  name,
  token,
  to,
}: VerificationEmail) {
  const configuration =
    getEmailConfiguration();
  const verificationUrl =
    new URL("/verify-email", configuration.baseUrl);

  verificationUrl.searchParams.set(
    "token",
    token
  );

  const transporter =
    nodemailer.createTransport({
      host: configuration.host,
      port: configuration.port,
      secure: configuration.secure,
      auth: configuration.auth,
    });

  const safeName = escapeHtml(name);
  const url = verificationUrl.toString();

  await transporter.sendMail({
    from: configuration.from,
    to,
    subject: "Confirm your HIV Research Repository account",
    text: `Hello ${name},\n\nConfirm your email address and activate your account by opening this link:\n${url}\n\nThis link expires in 24 hours. If you did not create this account, you can ignore this email.`,
    html: `<p>Hello ${safeName},</p><p>Confirm your email address and activate your account:</p><p><a href="${url}">Confirm email address</a></p><p>This link expires in 24 hours. If you did not create this account, you can ignore this email.</p>`,
  });
}
