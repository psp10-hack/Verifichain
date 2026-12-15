import multer from 'multer';

export const certificateUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter(_req, file, cb) {
    const ok =
      file.mimetype === 'application/pdf' ||
      file.mimetype.startsWith('image/');
    cb(ok ? null : new Error('Only PDF or image files are allowed'), ok);
  },
});