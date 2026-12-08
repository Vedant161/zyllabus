const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');

const OFFICE_EXTS = new Set(['doc', 'docx', 'ppt', 'pptx', 'xls', 'xlsx', 'odt', 'ods', 'odp', 'rtf']);

function getExt(url = '') {
  const clean = url.split('?')[0].split('#')[0];
  return clean.includes('.') ? clean.split('.').pop().toLowerCase() : '';
}

/**
 * Converts an Office document at `fileUrl` to PDF using a Gotenberg service
 * (`GOTENBERG_URL`) and uploads the resulting PDF to S3 under `previews/`.
 * Returns the public PDF URL, or '' if conversion is skipped/unavailable.
 */
async function convertOfficeUrlToPdf(fileUrl) {
  const gotenbergUrl = process.env.GOTENBERG_URL?.trim().replace(/\/+$/, '');
  const ext = getExt(fileUrl);
  if (!gotenbergUrl || !OFFICE_EXTS.has(ext)) {
    return '';
  }

  const accessKeyId = process.env.AWS_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY?.trim();
  const region = process.env.AWS_REGION?.trim() || 'ap-south-1';
  const bucket = process.env.AWS_S3_BUCKET?.trim() || 'zyllabus-media-files';
  if (!accessKeyId || !secretAccessKey) {
    return '';
  }

  try {
    const fileRes = await fetch(fileUrl);
    if (!fileRes.ok) return '';
    const arrayBuffer = await fileRes.arrayBuffer();

    const fileName = decodeURIComponent(fileUrl.split('?')[0].split('/').pop() || `document.${ext}`);
    const form = new FormData();
    form.append('files', new Blob([arrayBuffer]), fileName);

    const headers = {};
    if (process.env.GOTENBERG_API_KEY) {
      headers['Authorization'] = `Bearer ${process.env.GOTENBERG_API_KEY.trim()}`;
    }

    const convertRes = await fetch(`${gotenbergUrl}/forms/libreoffice/convert`, {
      method: 'POST',
      headers,
      body: form,
    });
    if (!convertRes.ok) {
      console.error('Gotenberg conversion failed:', convertRes.status);
      return '';
    }

    const pdfBuffer = Buffer.from(await convertRes.arrayBuffer());
    const baseName = fileName.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]+/g, '_');
    const objectKey = `previews/${Date.now()}_${baseName}.pdf`;

    const s3 = new S3Client({ region, credentials: { accessKeyId, secretAccessKey } });
    await s3.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: objectKey,
        Body: pdfBuffer,
        ContentType: 'application/pdf',
      })
    );

    return `https://${bucket}.s3.${region}.amazonaws.com/${objectKey}`;
  } catch (err) {
    console.error('PDF conversion error:', err.message);
    return '';
  }
}

module.exports = { convertOfficeUrlToPdf };
