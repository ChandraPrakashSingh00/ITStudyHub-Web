import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import multer from 'multer';
import ApiError from '../utils/ApiError.js';

// server/uploads (served at /uploads)
export const UPLOAD_DIR = fileURLToPath(new URL('../../uploads', import.meta.url));
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

export const MAX_FILE_SIZE_MB = 20;
const ALLOWED_EXTENSIONS = ['.pdf', '.doc', '.docx', '.ppt', '.pptx', '.txt', '.png', '.jpg', '.jpeg'];

const storage = multer.diskStorage({
  destination: UPLOAD_DIR,
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`);
  },
});

// Accepts one optional file in the "file" field of a multipart/form-data request.
// JSON requests pass straight through.
export const uploadFile = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE_MB * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ALLOWED_EXTENSIONS.includes(ext)) return cb(null, true);
    cb(new ApiError(400, `File type not allowed. Allowed: ${ALLOWED_EXTENSIONS.join(', ')}`));
  },
}).single('file');

export function fileInfo(file) {
  return {
    filename: file.filename,
    originalName: file.originalname,
    mimetype: file.mimetype,
    size: file.size,
  };
}

export async function removeUploadedFile(filename) {
  if (!filename) return;
  try {
    await fs.promises.unlink(path.join(UPLOAD_DIR, filename));
  } catch (err) {
    if (err.code !== 'ENOENT') console.warn(`Could not delete upload ${filename}:`, err.message);
  }
}
