import { BadRequestException } from '@nestjs/common';
import { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';
import { randomUUID } from 'crypto';
import * as fs from 'fs';
import { diskStorage } from 'multer';
import * as path from 'path';

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);

export function createImageUploadOptions(subfolder: 'destinations' | 'packages'): MulterOptions {
  const maxMb = Number(process.env.MAX_FILE_SIZE_MB || 5);
  const uploadRoot = path.resolve(process.cwd(), process.env.UPLOAD_DIR || 'uploads', subfolder);

  return {
    storage: diskStorage({
      destination: (_req, _file, cb) => {
        fs.mkdirSync(uploadRoot, { recursive: true });
        cb(null, uploadRoot);
      },
      filename: (_req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        const safeExt = ALLOWED_EXTENSIONS.has(ext) ? ext : '.jpg';
        cb(null, `${randomUUID()}${safeExt}`);
      },
    }),
    limits: {
      fileSize: maxMb * 1024 * 1024,
    },
    fileFilter: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      if (!ALLOWED_MIME_TYPES.has(file.mimetype) || !ALLOWED_EXTENSIONS.has(ext)) {
        return cb(new BadRequestException('Only JPEG, PNG, and WebP images are allowed.'), false);
      }
      cb(null, true);
    },
  };
}
