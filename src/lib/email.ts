import nodemailer from 'nodemailer';

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail({ to, subject, html }: EmailOptions) {
  try {
    const transporter = nodemailer.createTransport({
      host: "live.smtp.mailtrap.io",
      port: Number(587),
      auth: {
        user: "api",
        pass: "0c51ea965ad9ab34f9d4bef9efe84604"
      },
    });

    const info = await transporter.sendMail({
      from: "hello@demomailtrap.co",
      to,
      subject,
      html,
    });

    console.log('✅ Mailtrap email sent:', info.messageId);
    return true;
  } catch (error) {
    console.error('❌ Mailtrap send error:', error);
    throw new Error('Failed to send email');
  }
}

export async function sendOTPEmail(email: string, otp: string) {
  try {
    // In development, just log the OTP
    console.log('\n=== OTP Email (Development Mode) ===');
    console.log('To:', email);
    console.log('Subject: Your UBC TA Allocation Verification Code');
    console.log('OTP:', otp);
    console.log('===================================\n');
    
    return true;
  } catch (error) {
    console.error('Error in sendOTPEmail:', error);
    throw new Error('Failed to send verification email');
  }
} 