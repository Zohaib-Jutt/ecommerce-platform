import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import { UPLOAD_DIR } from '../config/env.js';
import { HttpError } from '../utils/http.js';

const MAX_SIZE = 2 * 1024 * 1024; // 2 MB, same limit as the Laravel version
const ALLOWED = new Set(['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg']);

/**
 * Multer instance storing images under uploads/<folder>/.
 * Stored paths (relative to uploads/) are what we save in MongoDB, e.g. "products/ab12.jpg".
 */
export function imageUpload(folder) {
  const dir = path.join(UPLOAD_DIR, folder);
  fs.mkdirSync(dir, { recursive: true });

  const storage = multer.diskStorage({
    destination: dir,
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`);
    },
  });

  return multer({
    storage,
    limits: { fileSize: MAX_SIZE },
    fileFilter: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      if (file.mimetype.startsWith('image/') && ALLOWED.has(ext)) return cb(null, true);
      cb(new HttpError(422, `The file "${file.originalname}" must be an image (jpg, png, gif, webp or svg).`));
    },
  });
}

/** Relative path ("products/x.jpg") for a file multer just saved. */
export const storedPath = (folder, file) => `${folder}/${file.filename}`;

/** Deletes an uploaded file by its stored relative path. Never throws. */
export function deleteUpload(relPath) {
  if (!relPath) return;
  const full = path.resolve(UPLOAD_DIR, relPath);
  if (!full.startsWith(UPLOAD_DIR)) return; // never leave the uploads folder
  fs.promises.unlink(full).catch(() => {});
}

/** Removes every file multer saved for this request (used when validation fails). */
export function cleanupRequestFiles(req) {
  const files = [];
  if (req.file) files.push(req.file);
  if (Array.isArray(req.files)) files.push(...req.files);
  else if (req.files) Object.values(req.files).forEach((list) => files.push(...list));
  files.forEach((f) => fs.promises.unlink(f.path).catch(() => {}));
}
