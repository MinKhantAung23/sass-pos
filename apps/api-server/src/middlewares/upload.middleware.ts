import multer from 'multer';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import cloudinary from '../config/cloudinary';

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: async (req, file) => {
    let folderPath = 'sass-pos/general';
    
    if (req.baseUrl.includes('products')) {
      folderPath = 'sass-pos/products';
    } else if (req.baseUrl.includes('tenants')) {
      folderPath = 'sass-pos/logos';
    }

    return {
      folder: folderPath,
      allowed_formats: ['jpg', 'png', 'jpeg', 'webp'],
      public_id: `${Date.now()}-${file.originalname.split('.')[0]}`,
    };
  },
});

// ဖိုင်အရွယ်အစားကို 5MB အထိပဲ ကန့်သတ်ရန် Limit ထည့်သွင်းခြင်း
export const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, 
});