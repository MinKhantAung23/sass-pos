import nodemailer from 'nodemailer';
import { logger } from '../config/logger';
import { env } from '../config/env';

export const sendEmail = async (to: string, subject: string, text: string) => {
  try {
    let transporter;

    // Check if we have real SMTP credentials in environment variables
    if (env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS) {
      transporter = nodemailer.createTransport({
        host: env.SMTP_HOST,
        port: Number(env.SMTP_PORT) || 587,
        secure: Number(env.SMTP_PORT) === 465,
        auth: {
          user: env.SMTP_USER,
          pass: env.SMTP_PASS,
        },
      });
    } else {
      // Create a test account on the fly for development
      // This sends a real email to a test inbox (Ethereal) and gives you a link to view it
      const testAccount = await nodemailer.createTestAccount();
      transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false, // true for 465, false for other ports
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      });
      logger.info('⚠️ Using Ethereal Email for testing (No SMTP credentials found).');
    }

    const info = await transporter.sendMail({
      from: '"SaaS POS" <noreply@sass-pos.com>',
      to,
      subject,
      text,
      html: `<b>${text}</b>`, // Also send HTML version
    });

    logger.info(`📧 Message sent: ${info.messageId}`);
    
    // Preview URL is only available when sending through an Ethereal account
    if (info.messageId && !env.SMTP_HOST) {
      logger.info(`✨ Preview URL: ${nodemailer.getTestMessageUrl(info)}`);
    }

    return true;
  } catch (error) {
    logger.error('Email send failed: %o', error);
    return false;
  }
};
