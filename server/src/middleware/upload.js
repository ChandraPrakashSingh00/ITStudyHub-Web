import path from 'node:path';
import crypto from 'node:crypto';
import { buffer } from 'node:stream/consumers';
import { finished, pipeline } from 'node:stream/promises';
import mongoose from 'mongoose';
import multer from 'multer';
import ApiError from '../utils/ApiError.js';

// Uploaded files are kept in MongoDB (GridFS: uploads.files and uploads.chunks), not on the disk: hosts like Vercel
// have no disk that lasts, and this way every server that uses the database has the same files.
const bucket = () => new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: 'uploads' });

// Vercel refuses requests over 4.5 MB
export const MAX_FILE_SIZE_MB = process.env.VERCEL ? 4 : 20;
const ALLOWED_EXTENSIONS = ['.pdf', '.doc', '.docx', '.ppt', '.pptx', '.txt', '.png', '.jpg', '.jpeg'];

const receiveFile = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE_MB * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ALLOWED_EXTENSIONS.includes(ext)) return cb(null, true);
    cb(new ApiError(400, `File type not allowed. Allowed: ${ALLOWED_EXTENSIONS.join(', ')}`));
  },
}).single('file');

async function storeFile(req, res, next) {
  if (req.file) {
    const ext = path.extname(req.file.originalname).toLowerCase();
    req.file.filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
    const upload = bucket().openUploadStream(req.file.filename);
    upload.end(req.file.buffer);
    await finished(upload);
  }
  next();
}

// Accepts one optional file in the "file" field of a multipart/form-data request.
// JSON requests pass straight through.
export const uploadFile = [receiveFile, storeFile];

export function fileInfo(file) {
  return {
    filename: file.filename,
    originalName: file.originalname,
    mimetype: file.mimetype,
    size: file.size,
  };
}

const findFile = (filename) => bucket().find({ filename }).next();

// GET /uploads/:filename
export async function sendUploadedFile(req, res) {
  const file = await findFile(req.params.filename);
  if (!file) throw new ApiError(404, 'File not found');
  res.type(path.extname(file.filename));
  // A stored file never changes: a new upload gets a new name
  res.set({ 'Content-Length': file.length, 'Cache-Control': 'private, max-age=86400' });
  if (req.method === 'HEAD') return res.end();
  try {
    await pipeline(bucket().openDownloadStream(file._id), res);
  } catch (err) {
    if (!res.headersSent) throw err;
    res.destroy(); // the reader closed the page, or the database stopped halfway
  }
}

// The whole file as a Buffer, or null when it is missing
export async function readUploadedFile(filename) {
  const file = await findFile(filename);
  return file && buffer(bucket().openDownloadStream(file._id));
}

export async function removeUploadedFile(filename) {
  if (!filename) return;
  try {
    const file = await findFile(filename);
    if (file) await bucket().delete(file._id);
  } catch (err) {
    console.warn(`Could not delete upload ${filename}:`, err.message);
  }
}
