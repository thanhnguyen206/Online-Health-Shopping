import { createHash, randomBytes } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  createPasswordResetMailer,
  sendPasswordResetEmail,
} from "@/lib/password-reset-email";

const GENERIC_RESPONSE = {
  message: "If an account exists for this email, reset instructions will be sent.",
};

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (
      !body ||
      typeof body !== "object" ||
      typeof body.email !== "string" ||
      !body.email.trim()
    ) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const email = body.email.trim().toLowerCase();
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Enter a valid email address" }, { status: 400 });
    }

    let mailer: ReturnType<typeof createPasswordResetMailer>;
    try {
      mailer = createPasswordResetMailer();
      await mailer.transporter.verify();
    } catch (error) {
      console.error("Password reset SMTP configuration failed:", error);
      return NextResponse.json(
        { error: "Password reset email is temporarily unavailable" },
        { status: 503 }
      );
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return NextResponse.json(GENERIC_RESPONSE);
    }

    const recentToken = await prisma.passwordResetToken.findFirst({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    });
    if (
      recentToken &&
      Date.now() - recentToken.createdAt.getTime() < 60_000
    ) {
      return NextResponse.json(GENERIC_RESPONSE);
    }

    const token = randomBytes(32).toString("base64url");
    const tokenHash = createHash("sha256").update(token).digest("hex");
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

    await prisma.passwordResetToken.deleteMany({ where: { userId: user.id } });
    await prisma.passwordResetToken.create({
      data: { tokenHash, userId: user.id, expiresAt },
    });

    const resetUrl = `${mailer.appUrl}/reset-password?token=${encodeURIComponent(token)}`;
    try {
      await sendPasswordResetEmail(mailer.transporter, mailer.from, email, resetUrl);
    } catch (error) {
      await prisma.passwordResetToken.deleteMany({ where: { tokenHash } });
      console.error("Password reset email delivery failed:", error);
      return NextResponse.json(
        { error: "Unable to send the password reset email" },
        { status: 503 }
      );
    }

    return NextResponse.json(GENERIC_RESPONSE);
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json(
      { error: "Password reset request failed" },
      { status: 500 }
    );
  }
}
