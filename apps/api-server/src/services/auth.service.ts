import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import slugify from 'slugify';
import { prisma } from '@sass-pos/database';
import { AppError } from '../utils/AppError';
import { sendEmail } from '../utils/email';
import { env } from '../config/env';

export interface RegisterDTO {
  email: string;
  password: string;
  userName: string;
  companyName: string;
}

export interface LoginDTO {
  email: string;
  password: string;
}

const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

export const AuthService = {
  async sendOtp(email: string) {
    const oneMinuteAgo = new Date(Date.now() - 60 * 1000);
    const existingOtp = await prisma.otpVerification.findFirst({
      where: {
        emailOrPhone: email,
        type: 'EMAIL_VERIFICATION',
        createdAt: { gte: oneMinuteAgo }
      }
    });

    if (existingOtp) {
      throw new AppError('Please wait a minute before requesting a new OTP', 429);
    }

    // Check hourly limit (max 5 OTPs per hour)
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const hourlyOtpsCount = await prisma.otpVerification.count({
      where: {
        emailOrPhone: email,
        type: 'EMAIL_VERIFICATION',
        createdAt: { gte: oneHourAgo }
      }
    });

    if (hourlyOtpsCount >= 5) {
      throw new AppError('Too many OTP requests. Please try again after 1 hour.', 429);
    }

    const otp = generateOTP();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 mins expiry

    await prisma.otpVerification.create({
      data: {
        emailOrPhone: email,
        code: otp,
        type: 'EMAIL_VERIFICATION',
        expiresAt,
      }
    });

    await sendEmail(
      email, 
      'SaaS POS - Your Verification Code', 
      `Your OTP code is ${otp}. It expires in 5 minutes.`
    );
  },

  async verifyOtp(email: string, otp: string) {
    // Find the latest active OTP record for this email regardless of the specific code
    const latestActiveRecord = await prisma.otpVerification.findFirst({
      where: {
        emailOrPhone: email,
        type: 'EMAIL_VERIFICATION',
        expiresAt: { gt: new Date() },
        verifiedAt: null,
      },
      orderBy: { createdAt: 'desc' }
    });

    if (!latestActiveRecord) {
      throw new AppError('No active OTP found or OTP has expired', 400);
    }

    if (latestActiveRecord.attemptsCount >= 5) {
      // Force expire it
      await prisma.otpVerification.update({
        where: { id: latestActiveRecord.id },
        data: { expiresAt: new Date() } // Expire immediately
      });
      throw new AppError('Too many failed attempts. Please request a new OTP.', 400);
    }

    if (latestActiveRecord.code !== otp) {
      await prisma.otpVerification.update({
        where: { id: latestActiveRecord.id },
        data: { attemptsCount: { increment: 1 } }
      });
      throw new AppError(`Invalid OTP. You have ${4 - latestActiveRecord.attemptsCount} attempts left.`, 400);
    }

    await prisma.otpVerification.update({
      where: { id: latestActiveRecord.id },
      data: { verifiedAt: new Date() }
    });
  },

  async resetPassword(data: any) {
    const { email, otp, newPassword } = data;

    // 1. Verify that they actually verified the OTP within the last 15 minutes
    const fifteenMinsAgo = new Date(Date.now() - 15 * 60 * 1000);
    const verifiedOtp = await prisma.otpVerification.findFirst({
      where: {
        emailOrPhone: email,
        code: otp,
        type: 'EMAIL_VERIFICATION',
        verifiedAt: { gte: fifteenMinsAgo },
      },
      orderBy: { createdAt: 'desc' }
    });

    if (!verifiedOtp) {
      throw new AppError('OTP not verified or expired. Please request and verify a new OTP.', 403);
    }

    // 2. Find user
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new AppError('User not found', 404);
    }

    // 3. Hash new password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(newPassword, salt);

    // 4. Update password and revoke all active sessions
    await prisma.$transaction([
      prisma.user.update({
        where: { id: user.id },
        data: { passwordHash }
      }),
      prisma.userSession.updateMany({
        where: { userId: user.id, isRevoked: false },
        data: { isRevoked: true }
      }),
      prisma.otpVerification.delete({
        where: { id: verifiedOtp.id } // Consume the OTP
      })
    ]);
  },

  async register(data: RegisterDTO) {
    const { email, password, userName, companyName } = data;

    const fifteenMinsAgo = new Date(Date.now() - 15 * 60 * 1000);
    const verifiedOtp = await prisma.otpVerification.findFirst({
      where: {
        emailOrPhone: email,
        type: 'EMAIL_VERIFICATION',
        verifiedAt: { gte: fifteenMinsAgo },
      },
      orderBy: { createdAt: 'desc' }
    });

    if (!verifiedOtp) {
      throw new AppError('Email not verified or verification expired. Please verify your email first.', 403);
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      throw new AppError('User with this email already exists', 400);
    }

    let freePlan = await prisma.subscriptionPlan.findFirst({ where: { name: 'FREE' } });
    if (!freePlan) {
      freePlan = await prisma.subscriptionPlan.create({
        data: {
          name: 'FREE',
          price: 0,
          billingCycle: 'MONTHLY',
        }
      });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    let baseSlug = slugify(companyName, { lower: true, strict: true });
    let slug = baseSlug;
    let counter = 1;
    while (await prisma.tenant.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    const result = await prisma.$transaction(async (tx) => {
      const tenant = await tx.tenant.create({
        data: {
          companyName,
          businessEmail: email,
          slug,
          planId: freePlan!.id,
        }
      });

      const branch = await tx.branch.create({
        data: {
          tenantId: tenant.id,
          name: 'Main Branch',
          isMainBranch: true,
        }
      });

      const role = await tx.role.create({
        data: {
          tenantId: tenant.id,
          name: 'OWNER',
          description: 'Full administrative access',
        }
      });

      const user = await tx.user.create({
        data: {
          tenantId: tenant.id,
          defaultBranchId: branch.id,
          name: userName,
          email,
          passwordHash,
          roleId: role.id,
          emailVerifiedAt: verifiedOtp.verifiedAt, 
        }
      });

      await tx.userBranch.create({
        data: {
          userId: user.id,
          branchId: branch.id,
        }
      });

      return { tenant, branch, role, user };
    });

    const token = jwt.sign(
      { userId: result.user.id, tenantId: result.tenant.id, roleId: result.role.id },
      env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    return { result, token };
  },

  async login(data: LoginDTO, userAgent: string | undefined, ipAddress: string) {
    const { email, password } = data;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.passwordHash) {
      throw new AppError('Invalid email or password', 401);
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new AppError('Invalid email or password', 401);
    }

    const accessToken = jwt.sign(
      { userId: user.id, tenantId: user.tenantId, roleId: user.roleId },
      env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    const refreshToken = jwt.sign(
      { userId: user.id },
      env.JWT_REFRESH_SECRET,
      { expiresIn: '7d' }
    );

    await prisma.userSession.create({
      data: {
        userId: user.id,
        refreshToken,
        userAgent: userAgent || 'Unknown',
        ipAddress: ipAddress || 'Unknown',
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      }
    });

    return { user, accessToken, refreshToken };
  },

  async refresh(refreshToken: string, userAgent: string | undefined, ipAddress: string) {
    if (!refreshToken) throw new AppError('Refresh token required', 400);

    // 1. Verify JWT signature
    let payload;
    try {
      payload = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as { userId: string };
    } catch (error) {
      throw new AppError('Invalid or expired refresh token', 401);
    }

    // 2. Find active session in DB
    const session = await prisma.userSession.findFirst({
      where: {
        refreshToken,
        isRevoked: false,
        expiresAt: { gt: new Date() }
      },
      include: { user: true }
    });

    if (!session || !session.user) {
      throw new AppError('Invalid session. Please login again.', 401);
    }

    // 3. Issue new tokens
    const newAccessToken = jwt.sign(
      { userId: session.user.id, tenantId: session.user.tenantId, roleId: session.user.roleId },
      env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    const newRefreshToken = jwt.sign(
      { userId: session.user.id },
      env.JWT_REFRESH_SECRET,
      { expiresIn: '7d' }
    );

    // 4. Token Rotation (Revoke old, create new)
    await prisma.$transaction([
      prisma.userSession.update({
        where: { id: session.id },
        data: { isRevoked: true }
      }),
      prisma.userSession.create({
        data: {
          userId: session.user.id,
          refreshToken: newRefreshToken,
          userAgent: userAgent || 'Unknown',
          ipAddress: ipAddress || 'Unknown',
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
        }
      })
    ]);

    return { accessToken: newAccessToken, refreshToken: newRefreshToken };
  },

  async posLogin(email: string, pinCode: string, userAgent?: string, ipAddress?: string) {
    const user = await prisma.user.findUnique({
      where: { email },
      include: { role: true, tenant: true }
    });

    if (!user || user.status !== 'ACTIVE') {
      throw new AppError('User not found or inactive', 404);
    }

    if (!user.pinCodeHash) {
      throw new AppError('PIN Code not set for this user', 400);
    }

    const isMatch = await bcrypt.compare(pinCode, user.pinCodeHash);
    if (!isMatch) {
      throw new AppError('Invalid PIN Code', 401);
    }

    if (user.tenant && user.tenant.status !== 'ACTIVE') {
      throw new AppError('Your shop is currently suspended or inactive. Please contact support.', 403);
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() }
    });

    const accessToken = jwt.sign(
      { userId: user.id, tenantId: user.tenantId, roleId: user.roleId },
      env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    const refreshToken = jwt.sign(
      { userId: user.id },
      env.JWT_REFRESH_SECRET,
      { expiresIn: '7d' }
    );

    await prisma.userSession.create({
      data: {
        userId: user.id,
        refreshToken,
        userAgent: userAgent || 'Unknown',
        ipAddress: ipAddress || 'Unknown',
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
      }
    });

    return { user, accessToken, refreshToken };
  },

  async logout(refreshToken: string) {
    if (refreshToken) {
      await prisma.userSession.updateMany({
        where: { refreshToken },
        data: { isRevoked: true }
      });
    }
  }
};
