import PDFDocument from 'pdfkit';
import { verificationUrl, qrPayload } from './qrService.js';
import QRCode from 'qrcode';

export async function buildCertificatePdf({ certificate, institutionName }) {
  const doc = new PDFDocument({ size: 'A4', layout: 'landscape', margin: 50 });
  const chunks = [];

  return new Promise((resolve, reject) => {
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const w = doc.page.width;
    doc.rect(30, 30, w - 60, doc.page.height - 60).stroke('#1e3a5f');

    doc.fillColor('#1e3a5f').fontSize(14).text('VerifiChain', 50, 50, { align: 'center' });
    doc.moveDown(0.5);
    doc.fontSize(28).text('Certificate of Achievement', { align: 'center' });
    doc.moveDown(1);
    doc.fontSize(12).fillColor('#444').text('This certifies that', { align: 'center' });
    doc.moveDown(0.5);
    doc.fontSize(22).fillColor('#111').text(certificate.recipientName, { align: 'center' });
    doc.moveDown(0.5);
    doc.fontSize(12).fillColor('#444').text(`has successfully completed`, { align: 'center' });
    doc.moveDown(0.3);
    doc.fontSize(18).fillColor('#1e3a5f').text(certificate.title, { align: 'center' });
    if (certificate.courseInfo) {
      doc.moveDown(0.3);
      doc.fontSize(11).fillColor('#555').text(certificate.courseInfo, { align: 'center' });
    }
    if (certificate.description) {
      doc.moveDown(0.5);
      doc.fontSize(10).fillColor('#666').text(certificate.description, { align: 'center', width: w - 120 });
    }

    doc.moveDown(1.5);
    doc.fontSize(11).fillColor('#333');
    doc.text(`Issued by: ${institutionName}`, 80, doc.y);
    doc.text(`Issue date: ${formatDisplayDate(certificate.issueDate)}`);
    if (certificate.expiryDate) {
      doc.text(`Expiry date: ${formatDisplayDate(certificate.expiryDate)}`);
    }
    doc.text(`Certificate ID: ${certificate.certificateId}`);

    const verifyUrl = verificationUrl(certificate.certificateId);
    const qrData = qrPayload(certificate.certificateId);
    doc.fontSize(10).fillColor('#111').text(`Certificate ID: ${certificate.certificateId}`, 80, doc.page.height - 120);
    doc.fontSize(8).fillColor('#666').text('Scan QR — your phone will show this certificate ID. Paste it on the verify page.', 80);
    doc.fontSize(7).fillColor('#888').text(`Web verify (optional): ${verifyUrl}`, { link: verifyUrl });

    QRCode.toBuffer(qrData, { margin: 1, width: 140 })
      .then((qrBuf) => {
        const qrY = doc.page.height - 165;
        doc.image(qrBuf, w - 175, qrY, { width: 95 });
        doc.fontSize(7).fillColor('#333').text('SCAN FOR ID', w - 175, qrY + 98, { width: 95, align: 'center' });
        doc.end();
      })
      .catch(reject);
  });
}

function formatDisplayDate(value) {
  return new Date(value).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}