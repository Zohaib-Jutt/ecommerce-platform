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

  const upload = multer({
    storage,
    limits: { fileSize: MAX_SIZE },
    fileFilter: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      if (file.mimetype.startsWith('image/') && ALLOWED.has(ext)) return cb(null, true);
      cb(new HttpError(422, `The file "${file.originalname}" must be an image (jpg, png, gif, webp or svg).`));
    },
  });

  // Same API as multer (single / array / any), plus a check of each file's real content.
  const checked = (middleware) => (req, res, next) =>
    middleware(req, res, (err) => {
      if (err) return next(err);
      try {
        filesOf(req).forEach(assertRealImage);
        return next();
      } catch (e) {
        return next(e);
      }
    });
  return {
    single: (field) => checked(upload.single(field)),
    array: (field, max) => checked(upload.array(field, max)),
    any: () => checked(upload.any()),
  };
}

function filesOf(req) {
  const files = [];
  if (req.file) files.push(req.file);
  if (Array.isArray(req.files)) files.push(...req.files);
  else if (req.files) Object.values(req.files).forEach((list) => files.push(...list));
  return files;
}

/** Rejects files whose content is not really an image (e.g. a renamed text or script file). */
function assertRealImage(file) {
  const fd = fs.openSync(file.path, 'r');
  const head = Buffer.alloc(4096); // SVG files can start with a long XML header
  const n = fs.readSync(fd, head, 0, head.length, 0);
  fs.closeSync(fd);
  const b = head.subarray(0, n);
  const ext = path.extname(file.filename).toLowerCase();
  const ok =
    ((ext === '.jpg' || ext === '.jpeg') && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) ||
    (ext === '.png' && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) ||
    (ext === '.gif' && /^GIF8[79]a/.test(b.toString('latin1', 0, 6))) ||
    (ext === '.webp' && b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') ||
    (ext === '.svg' && /<svg[\s>]/i.test(b.toString('utf8')));
  if (!ok) throw new HttpError(422, `The file "${file.originalname}" is not a valid image.`);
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
  filesOf(req).forEach((f) => fs.promises.unlink(f.path).catch(() => {}));
}
