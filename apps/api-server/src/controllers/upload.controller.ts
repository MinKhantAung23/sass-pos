import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/AppError';

export const uploadImage = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.file) {
      throw new AppError('No image file provided', 400);
    }

    // req.file is populated by multer-storage-cloudinary
    res.status(200).json({
      status: 'success',
      message: 'Image uploaded successfully',
      data: {
        url: req.file.path,
      },
    });
  } catch (error) {
    next(error);
  }
};
