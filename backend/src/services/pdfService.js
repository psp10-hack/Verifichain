import PDFDocument from 'pdfkit';
import { Institution } from '../models/Institution.js';
import { verificationUrl, generateQrPngBuffer } from './qrService.js';

function pdfKitFont(fontStyle) {
  const s = String(fontStyle || '').toLowerCase();
  if (s.includes('helvetica') || s.includes('montserrat')) return 'Helvetica';
  return 'Times-Roman';
}

function formatDisplayDate(value) {
  return new Date(value).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

async function resolveInstitution(institutionOrName, institutionName) {
  if (institutionOrName && typeof institutionOrName === 'object') {
    if (institutionOrName.logoData?.length) return institutionOrName;
    const id = institutionOrName._id;
    if (id) {
      return Institution.findById(id).select('name logoContentType logoData');
    }
    return institutionOrName;
  }
  return null;
}

export async function buildCertificatePdf({ certificate, institutionName, institution: institutionInput }) {
  let institution = await resolveInstitution(institutionInput, institutionName);
  const displayInstitution = institution?.name || institutionName || 'Issuing Institution';

  const doc = new PDFDocument({ size: 'A4', layout: 'landscape', margin: 40 });
  const chunks = [];

  return new Promise((resolve, reject) => {
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const w = doc.page.width;
    const h = doc.page.height;
    const bodyFont = pdfKitFont(certificate.fontStyle);
    const certId = certificate.certificateId;

    doc.save();
    doc.rect(24, 24, w - 48, h - 48).lineWidth(3).stroke('#1e3a5f');
    doc.rect(32, 32, w - 64, h - 64).lineWidth(1).stroke('#c9a227');
    doc.restore();

    doc.fillColor('#1e3a5f');
    let contentY = 52;

    if (institution?.logoData?.length) {
      try {
        const logoW = 72;
        doc.image(institution.logoData, w / 2 - logoW / 2, contentY, { fit: [logoW, 72] });
        contentY += 78;
      } catch {
        contentY += 8;
      }
    }

    doc.font(bodyFont).fontSize(11).text(displayInstitution.toUpperCase(), 60, contentY, {
      align: 'center',
      width: w - 120,
    });
    contentY += 22;

    doc.font(bodyFont).fontSize(26).fillColor('#0f172a').text('Certificate of Achievement', 60, contentY, {
      align: 'center',
      width: w - 120,
    });
    contentY += 38;

    doc.font('Helvetica').fontSize(11).fillColor('#475569').text('This is to certify that', 60, contentY, {
      align: 'center',
      width: w - 120,
    });
    contentY += 22;

    doc.font(bodyFont).fontSize(28).fillColor('#1d4ed8').text(certificate.recipientName, 60, contentY, {
      align: 'center',
      width: w - 120,
    });
    contentY += 36;

    doc.font('Helvetica').fontSize(11).fillColor('#475569').text('has successfully completed', 60, contentY, {
      align: 'center',
      width: w - 120,
    });
    contentY += 20;

    doc.font(bodyFont).fontSize(18).fillColor('#0f172a').text(certificate.title, 60, contentY, {
      align: 'center',
      width: w - 120,
    });

    const metaY = h - 120;
    doc.font('Helvetica').fontSize(10).fillColor('#334155');
    doc.text(`Issue date: ${formatDisplayDate(certificate.issueDate)}`, 56, metaY);
    if (certificate.expiryDate) {
      doc.text(`Expiry date: ${formatDisplayDate(certificate.expiryDate)}`);
    }
    doc.font('Helvetica-Bold').fontSize(11).fillColor('#0f172a');
    doc.text(`Certificate ID: ${certId}`, 56);
    doc.font('Helvetica').fontSize(9).fillColor('#111');
    doc.text(`CERTIFICATE-ID:${certId}`);

    const verifyUrl = verificationUrl(certId);
    doc.fontSize(8).fillColor('#64748b').text(`Verify at VerifiChain · ${verifyUrl}`, 56, h - 52, {
      link: verifyUrl,
      width: w - 280,
    });

    const qrBoxW = 130;
    const qrX = w - qrBoxW - 48;
    const qrY = h - 175;

    generateQrPngBuffer(certId)
      .then((qrBuf) => {
        doc.font('Helvetica-Bold').fontSize(9).fillColor('#0f172a').text('SCAN QR', qrX, qrY - 14, {
          width: qrBoxW,
          align: 'center',
        });
        doc.image(qrBuf, qrX + 10, qrY, { width: 110 });
        doc.font('Helvetica-Bold').fontSize(9).fillColor('#0f172a').text(certId, qrX, qrY + 118, {
          width: qrBoxW,
          align: 'center',
        });
        doc.font('Helvetica').fontSize(7).fillColor('#475569').text('CERTIFICATE-ID', qrX, qrY + 132, {
          width: qrBoxW,
          align: 'center',
        });
        doc.end();
      })
      .catch(reject);
  });
}