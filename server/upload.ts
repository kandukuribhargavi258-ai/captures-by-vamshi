import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';

export const UPLOADS_ROOT = path.resolve(process.cwd(), 'server', 'uploads');
export const IMAGE_UPLOADS_DIR = path.join(UPLOADS_ROOT, 'images');
export const VIDEO_UPLOADS_DIR = path.join(UPLOADS_ROOT, 'videos');

fs.mkdirSync(IMAGE_UPLOADS_DIR, { recursive: true });
fs.mkdirSync(VIDEO_UPLOADS_DIR, { recursive: true });

const ALLOWED_IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/avif',
]);

const ALLOWED_IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif']);

const ALLOWED_VIDEO_MIMES = new Set([
  'video/mp4',
  'video/webm',
  'video/quicktime',
]);

const ALLOWED_VIDEO_EXTS = new Set(['.mp4', '.webm', '.mov']);

export const MAX_IMAGE_SIZE_BYTES = Number(process.env.MAX_IMAGE_SIZE_MB || 15) * 1024 * 1024;
export const MAX_VIDEO_SIZE_BYTES = Number(process.env.MAX_VIDEO_SIZE_MB || 150) * 1024 * 1024;

function makeSafeFilename(originalName: string): string {
  const ext = path.extname(originalName).toLowerCase();
  const base = path
    .basename(originalName, ext)
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, '-')
    .slice(0, 40) || 'media';
  const uniq = crypto.randomBytes(6).toString('hex');
  return `${Date.now()}-${uniq}-${base}${ext}`;
}

export const uploadImageMiddleware = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, IMAGE_UPLOADS_DIR),
    filename: (_req, file, cb) => cb(null, makeSafeFilename(file.originalname)),
  }),
  limits: {
    fileSize: MAX_IMAGE_SIZE_BYTES,
    files: 20,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_IMAGE_MIMES.has(file.mimetype) || !ALLOWED_IMAGE_EXTS.has(ext)) {
      cb(new Error('Unsupported image format. Please upload JPG, PNG, WebP, or AVIF files.'));
      return;
    }
    cb(null, true);
  },
});

export const uploadMediaMiddleware = multer({
  storage: multer.diskStorage({
    destination: (_req, file, cb) => {
      if (file.mimetype.startsWith('video/')) {
        cb(null, VIDEO_UPLOADS_DIR);
      } else {
        cb(null, IMAGE_UPLOADS_DIR);
      }
    },
    filename: (_req, file, cb) => cb(null, makeSafeFilename(file.originalname)),
  }),
  limits: {
    fileSize: MAX_VIDEO_SIZE_BYTES,
    files: 5,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (file.fieldname === 'video') {
      if (!ALLOWED_VIDEO_MIMES.has(file.mimetype) || !ALLOWED_VIDEO_EXTS.has(ext)) {
        cb(new Error('Unsupported video format. Please upload MP4, WebM, or MOV files.'));
        return;
      }
      cb(null, true);
      return;
    }
    if (!ALLOWED_IMAGE_MIMES.has(file.mimetype) || !ALLOWED_IMAGE_EXTS.has(ext)) {
      cb(new Error('Unsupported image format. Please upload JPG, PNG, WebP, or AVIF files.'));
      return;
    }
    cb(null, true);
  },
});

export function toPublicUploadUrl(file: Express.Multer.File): { publicUrl: string; storagePath: string } {
  const folder = file.mimetype.startsWith('video/') ? 'videos' : 'images';
  return {
    publicUrl: `/uploads/${folder}/${file.filename}`,
    storagePath: path.join(folder, file.filename),
  };
}

export function deleteLocalUploadIfExists(storagePath?: string | null): void {
  if (!storagePath) return;
  const resolved = path.resolve(UPLOADS_ROOT, storagePath);
  if (!resolved.startsWith(UPLOADS_ROOT)) return;
  if (fs.existsSync(resolved)) {
    try {
      fs.unlinkSync(resolved);
    } catch {
      // Ignore non-fatal unlink error
    }
  }
}
