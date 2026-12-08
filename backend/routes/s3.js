const express = require('express');
const router = express.Router();
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const { protect } = require('../middleware/authMiddleware');

const s3Config = {
  region: process.env.AWS_REGION || 'ap-south-1',
};

if (process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY) {
  s3Config.credentials = {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
  };
}

const s3Client = new S3Client(s3Config);

// GET /api/s3/presigned-url
router.get('/presigned-url', protect, async (req, res) => {
  try {
    const { fileName, fileType, folder = 'uploads' } = req.query;

    if (!fileName || !fileType) {
      return res.status(400).json({ message: 'fileName and fileType are required' });
    }

    const bucketName = 'zyllabus-media-files'; // Hardcoded to bypass terminal environment overrides
    const sanitizedName = fileName.replace(/\s+/g, '_');
    let objectKey;
    
    if (folder === 'avatars') {
      const ext = fileName.includes('.') ? fileName.split('.').pop() : 'png';
      objectKey = `avatars/${req.user._id}/profile.${ext}`;
    } else {
      objectKey = `${folder}/${Date.now()}_${sanitizedName}`;
    }

    const command = new PutObjectCommand({
      Bucket: bucketName,
      Key: objectKey,
      ContentType: fileType,
    });

    const presignedUrl = await getSignedUrl(s3Client, command, { expiresIn: 3600 });
    
    const publicUrl = `https://${bucketName}.s3.${s3Config.region}.amazonaws.com/${objectKey}`;

    res.json({ presignedUrl, publicUrl, objectKey });
  } catch (error) {
    console.error('Error generating presigned URL:', error);
    res.status(500).json({ message: 'Could not generate presigned URL' });
  }
});

module.exports = router;
