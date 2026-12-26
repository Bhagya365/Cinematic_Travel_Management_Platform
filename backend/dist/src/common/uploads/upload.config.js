"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createImageUploadOptions = createImageUploadOptions;
const common_1 = require("@nestjs/common");
const crypto_1 = require("crypto");
const fs = require("fs");
const multer_1 = require("multer");
const path = require("path");
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);
function createImageUploadOptions(subfolder) {
    const maxMb = Number(process.env.MAX_FILE_SIZE_MB || 5);
    const uploadRoot = path.resolve(process.cwd(), process.env.UPLOAD_DIR || 'uploads', subfolder);
    return {
        storage: (0, multer_1.diskStorage)({
            destination: (_req, _file, cb) => {
                fs.mkdirSync(uploadRoot, { recursive: true });
                cb(null, uploadRoot);
            },
            filename: (_req, file, cb) => {
                const ext = path.extname(file.originalname).toLowerCase();
                const safeExt = ALLOWED_EXTENSIONS.has(ext) ? ext : '.jpg';
                cb(null, `${(0, crypto_1.randomUUID)()}${safeExt}`);
            },
        }),
        limits: {
            fileSize: maxMb * 1024 * 1024,
        },
        fileFilter: (_req, file, cb) => {
            const ext = path.extname(file.originalname).toLowerCase();
            if (!ALLOWED_MIME_TYPES.has(file.mimetype) || !ALLOWED_EXTENSIONS.has(ext)) {
                return cb(new common_1.BadRequestException('Only JPEG, PNG, and WebP images are allowed.'), false);
            }
            cb(null, true);
        },
    };
}
//# sourceMappingURL=upload.config.js.map