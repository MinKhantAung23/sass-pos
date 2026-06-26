import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service';

export const sendOtp = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await AuthService.sendOtp(req.body.email);
    res.status(200).json({
      status: 'success',
      message: 'OTP sent successfully to email',
    });
  } catch (error) {
    next(error);
  }
};

export const verifyOtp = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await AuthService.verifyOtp(req.body.email, req.body.otp);
    res.status(200).json({
      status: 'success',
      message: 'Email verified successfully',
    });
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await AuthService.resetPassword(req.body);
    res.status(200).json({
      status: 'success',
      message: 'Password has been reset successfully. Please log in with your new password.',
    });
  } catch (error) {
    next(error);
  }
};

export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { result, token } = await AuthService.register(req.body);
    res.status(201).json({
      status: 'success',
      message: 'Registration successful',
      data: {
        user: {
          id: result.user.id,
          name: result.user.name,
          email: result.user.email,
        },
        tenant: {
          id: result.tenant.id,
          companyName: result.tenant.companyName,
          slug: result.tenant.slug,
        },
        token
      }
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { user, accessToken, refreshToken } = await AuthService.login(
      req.body, 
      req.headers['user-agent'], 
      req.ip || 'Unknown'
    );
    res.status(200).json({
      status: 'success',
      message: 'Login successful',
      data: {
        accessToken,
        refreshToken,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          tenantId: user.tenantId,
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const refreshToken = req.body.refreshToken;
    if (refreshToken) {
      await AuthService.logout(refreshToken);
    }
    res.status(200).json({ status: 'success', message: 'Logged out successfully' });
  } catch (error) {
    next(error);
  }
};

export const posLogin = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, pinCode } = req.body;
    const userAgent = req.headers['user-agent'];
    const ipAddress = req.ip;

    const { user, accessToken, refreshToken } = await AuthService.posLogin(email, pinCode, userAgent, ipAddress);

    // Don't return password hash
    const { passwordHash, pinCodeHash, ...userWithoutPassword } = user;

    res.status(200).json({
      status: 'success',
      message: 'POS Login successful',
      data: {
        user: userWithoutPassword,
        accessToken,
        refreshToken,
      }
    });
  } catch (error) {
    next(error);
  }
};

export const refresh = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { refreshToken } = req.body;
    const userAgent = req.headers['user-agent'];
    const ipAddress = req.ip || req.socket.remoteAddress || 'Unknown';

    const tokens = await AuthService.refresh(refreshToken, userAgent, ipAddress);
    res.status(200).json({
      status: 'success',
      message: 'Token refreshed successfully',
      data: tokens
    });
  } catch (error) {
    next(error);
  }
};
