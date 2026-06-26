import { Request, Response, NextFunction } from 'express';
import { UserProfileService } from '../services/user-profile.service';

export const getMyProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const profile = await UserProfileService.getProfile(req.user!.userId);
    res.status(200).json({ status: 'success', data: { profile } });
  } catch (error) { next(error); }
};

export const updateMyProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const profile = await UserProfileService.updateProfile(req.user!.userId, req.body);
    res.status(200).json({ status: 'success', message: 'Profile updated successfully', data: { profile } });
  } catch (error) { next(error); }
};

export const changeMyPassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await UserProfileService.changePassword(req.user!.userId, req.body);
    res.status(200).json({ status: 'success', message: 'Password changed successfully. Please log in again.' });
  } catch (error) { next(error); }
};
