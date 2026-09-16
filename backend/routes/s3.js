const express = require('express');
const router = express.Router();
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const { protect } = require('../middleware/authMiddleware');

const s3Client = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
  }
});

// GET /api/s3/presigned-url
router.get('/presigned-url', protect, async (req, res) => {
  try {
    const { fileName, fileType, folder = 'uploads' } = req.query;

    if (!fileName || !fileType) {
      return res.status(400).json({ message: 'fileName and fileType are required' });
    }

    const bucketName = process.env.AWS_S3_BUCKET_NAME;
    const sanitizedName = fileName.replace(/\s+/g, '_');
    const objectKey = `${folder}/${Date.now()}_${sanitizedName}`;

    const command = new PutObjectCommand({
      Bucket: bucketName,
      Key: objectKey,
      ContentType: fileType,
    });

    const presignedUrl = await getSignedUrl(s3Client, command, { expiresIn: 3600 });
    
    const publicUrl = `https://${bucketName}.s3.${process.env.AWS_REGION}.amazonaws.com/${objectKey}`;

    res.json({ presignedUrl, publicUrl, objectKey });
  } catch (error) {
    console.error('Error generating presigned URL:', error);
    res.status(500).json({ message: 'Could not generate presigned URL' });
  }
});

module.exports = router;
