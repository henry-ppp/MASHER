interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail({ to, subject, html }: EmailOptions) {
  try {
    // In development, just log the email
    console.log('\n=== Email (Development Mode) ===');
    console.log('To:', to);
    console.log('Subject:', subject);
    console.log('Content:', html);
    console.log('===================================\n');
    
    return true;
  } catch (error) {
    console.error('Error in sendEmail:', error);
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