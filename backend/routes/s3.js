const express = require('express');
const router = express.Router();
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const { protect } = require('../middleware/authMiddleware');

function getS3Client() {
  const accessKeyId = process.env.AWS_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY?.trim();
  const region = process.env.AWS_REGION?.trim() || 'ap-south-1';

  if (!accessKeyId || !secretAccessKey) {
    return null;
  }

  return {
    region,
    client: new S3Client({
      region,
      credentials: { accessKeyId, secretAccessKey },
    }),
  };
}

// GET /api/s3/presigned-url
router.get('/presigned-url', protect, async (req, res) => {
  try {
    const { fileName, fileType, folder = 'uploads' } = req.query;

    if (!fileName || !fileType) {
      return res.status(400).json({ message: 'fileName and fileType are required' });
    }

    const s3 = getS3Client();
    if (!s3) {
      return res.status(500).json({
        message: 'S3 storage is not configured: missing AWS_ACCESS_KEY_ID or AWS_SECRET_ACCESS_KEY',
      });
    }

    const bucketName = process.env.AWS_S3_BUCKET?.trim() || 'zyllabus-media-files';
    const sanitizedName = fileName.replace(/\s+/g, '_');
    const objectKey =
      folder === 'avatars'
        ? `avatars/${req.user._id}/profile.${fileName.includes('.') ? fileName.split('.').pop() : 'png'}`
        : `${folder}/${Date.now()}_${sanitizedName}`;

    const command = new PutObjectCommand({
      Bucket: bucketName,
      Key: objectKey,
      ContentType: fileType,
    });

    const presignedUrl = await getSignedUrl(s3.client, command, { expiresIn: 3600 });
    const publicUrl = `https://${bucketName}.s3.${s3.region}.amazonaws.com/${objectKey}`;

    res.json({ presignedUrl, publicUrl, objectKey });
  } catch (error) {
    console.error('Error generating presigned URL:', error);
    res.status(500).json({ message: 'Could not generate presigned URL' });
  }
});

module.exports = router;
