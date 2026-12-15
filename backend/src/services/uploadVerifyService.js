import { PDFParse } from 'pdf-parse';
import { Jimp } from 'jimp';
import jsQR from 'jsqr';

const ID_PATTERN = /VC-[A-Z0-9][A-Z0-9-]*/i;
const LABEL_PREFIX = /CERTIFICATE-ID:\s*(VC-[A-Z0-9-]+)/i;

export async function extractCertificateIdFromUpload(buffer, mimetype) {
  if (!buffer?.length) {
    throw new Error('Empty file');
  }

  if (mimetype === 'application/pdf' || buffer.slice(0, 4).toString() === '%PDF') {
    const text = await extractPdfText(buffer);
    const match = text.match(ID_PATTERN);
    if (match) return match[0].toUpperCase();
  }

  if (mimetype?.startsWith('image/') || isPngOrJpeg(buffer)) {
    const fromImage = await decodeQrFromImage(buffer);
    if (fromImage) return normalizeId(fromImage);
  }

  const fallback = buffer.toString('utf8', 0, Math.min(buffer.length, 50000)).match(ID_PATTERN);
  if (fallback) return fallback[0].toUpperCase();

  throw new Error('Could not find a certificate ID in this file. Upload a PDF/image with QR or ID visible.');
}

async function extractPdfText(buffer) {
  const parser = new PDFParse({ data: buffer });
  try {
    const result = await parser.getText();
    return result.text || '';
  } finally {
    await parser.destroy();
  }
}

function isPngOrJpeg(buf) {
  return (
    (buf[0] === 0x89 && buf[1] === 0x50) ||
    (buf[0] === 0xff && buf[1] === 0xd8)
  );
}

async function decodeQrFromImage(buffer) {
  const image = await Jimp.read(buffer);
  const { width, height } = image.bitmap;
  const rgba = new Uint8ClampedArray(width * height * 4);
  image.scan(0, 0, width, height, function scan(x, y, idx) {
    const p = y * width + x;
    const o = p * 4;
    rgba[o] = this.bitmap.data[idx + 0];
    rgba[o + 1] = this.bitmap.data[idx + 1];
    rgba[o + 2] = this.bitmap.data[idx + 2];
    rgba[o + 3] = 255;
  });
  const code = jsQR(rgba, width, height);
  return code?.data || null;
}

function normalizeId(raw) {
  const trimmed = String(raw).trim();
  const labeled = trimmed.match(LABEL_PREFIX);
  if (labeled) return labeled[1].toUpperCase();
  const urlMatch = trimmed.match(/\/verify\/([^/?#]+)/i);
  if (urlMatch) return decodeURIComponent(urlMatch[1]).toUpperCase();
  const idMatch = trimmed.match(ID_PATTERN);
  if (idMatch) return idMatch[0].toUpperCase();
  if (/^VC-/i.test(trimmed)) return trimmed.toUpperCase();
  return trimmed;
}