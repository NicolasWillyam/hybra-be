import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';

import { EmailProvider } from '../../application/ports/email-provider.port';

@Injectable()
export class ResendEmailProvider implements EmailProvider {
  private readonly resend: Resend;
  private readonly from: string;
  private readonly frontendUrl: string;

  constructor(private readonly configService: ConfigService) {
    this.resend = new Resend(
      this.configService.getOrThrow<string>('RESEND_API_KEY'),
    );

    this.from = this.configService.getOrThrow<string>('EMAIL_FROM');
    this.frontendUrl = this.configService.getOrThrow<string>('FRONTEND_URL');
  }

  async sendVerificationEmail(input: {
    email: string;
    token: string;
  }): Promise<void> {
    const verificationUrl = `${this.frontendUrl}/verify-email?token=${encodeURIComponent(input.token)}`;

    const { error } = await this.resend.emails.send({
      from: this.from,
      to: [input.email],
      subject: 'Verify your email address',
      html: `
        <h2>Verify your email</h2>
        <p>Thanks for creating your GoMart account.</p>
        <p>Please click the button below to verify your email address.</p>
        <p>
          <a
            href="${verificationUrl}"
            style="
              display:inline-block;
              padding:12px 20px;
              background:#111827;
              color:#ffffff;
              text-decoration:none;
              border-radius:6px;
            "
          >
            Verify Email
          </a>
        </p>
        <p>This link will expire soon.</p>
      `,
    });

    if (error) {
      throw new Error(`Failed to send verification email: ${error.message}`);
    }
  }

  async sendPasswordResetEmail(input: {
    email: string;
    token: string;
  }): Promise<void> {
    const resetUrl = `${this.frontendUrl}/reset-password?token=${encodeURIComponent(input.token)}`;

    const { error } = await this.resend.emails.send({
      from: this.from,
      to: [input.email],
      subject: 'Reset your password',
      html: `
        <h2>Password reset</h2>
        <p>We received a request to reset your GoMart password.</p>
        <p>Click the button below to choose a new password.</p>
        <p>
          <a
            href="${resetUrl}"
            style="
              display:inline-block;
              padding:12px 20px;
              background:#111827;
              color:#ffffff;
              text-decoration:none;
              border-radius:6px;
            "
          >
            Reset Password
          </a>
        </p>
        <p>This link will expire soon.</p>
        <p>If you did not request this, you can safely ignore this email.</p>
      `,
    });

    if (error) {
      throw new Error(`Failed to send password reset email: ${error.message}`);
    }
  }

  async sendRegistrationOtp(email: string, otp: string): Promise<void> {
    const { error } = await this.resend.emails.send({
      from: this.from,
      to: email,
      subject: 'Verify your email address',
      html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: auto;">
        <h2>Verify your email</h2>
        <p>Use the following code to complete your registration:</p>
        <div style="
          font-size: 32px;
          font-weight: bold;
          letter-spacing: 8px;
          padding: 16px;
          background: #f3f4f6;
          text-align: center;
          border-radius: 8px;
        ">
          ${otp}
        </div>
        <p>This code expires in 5 minutes.</p>
        <p>If you did not request this code, you can ignore this email.</p>
      </div>
    `,
    });

    if (error) {
      throw new Error(`Failed to send registration OTP: ${error.message}`);
    }
  }
}
