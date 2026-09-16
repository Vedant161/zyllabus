try {
  require('dotenv').config();
} catch (e) {
  if (process.env.NODE_ENV !== 'production') {
    console.warn('dotenv not found, using system env variables');
  }
}
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
const http = require('http');

const { errorHandler, notFound } = require('./middleware/errorMiddleware');

// EXPLICIT HARD-CODED IMPORTS (Mandatory for Vercel Static Analysis)
const authRoutes = require('./routes/auth');
const fileRoutes = require('./routes/files');
const subjectRoutes = require('./routes/subjects');
const adminRoutes = require('./routes/admin');
const youtubeRoutes = require('./routes/youtube');
const interactionRoutes = require('./routes/interactions');
const aiRoutes = require('./routes/ai');
const socialRoutes = require('./routes/social');
const forumRoutes = require('./routes/forum');
const s3Routes = require('./routes/s3');

const app = express();
const server = http.createServer(app);

// Essential for Vercel/Proxies
app.set('trust proxy', 1);

// Middlewares
app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    callback(null, true); // Production-trust fallback
  },
  credentials: true
}));

app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

app.use(morgan('dev'));
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 500,
  validate: { xForwardedForHeader: false },
  message: 'Scaling limits reached.'
});
app.use('/api/', limiter);

// MOUNTING ROUTES INDIVIDUALLY
app.use('/api/auth', authRoutes);
app.use('/api/files', fileRoutes);
app.use('/api/subjects', subjectRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/youtube', youtubeRoutes);
app.use('/api/interactions', interactionRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/social', socialRoutes);
app.use('/api/forum', forumRoutes);
app.use('/api/s3', s3Routes);

app.get('/api/health', (req, res) => res.json({ status: 'Engine v4 - Operational' }));

// LOCAL FALLBACK
if (process.env.NODE_ENV !== 'production') {
  app.get('/', (req, res) => res.send('API Server Online'));
}

app.use(notFound);
app.use(errorHandler);

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/zyllabus';

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('Database Synced');
    if (process.env.NODE_ENV !== 'production') {
      server.listen(process.env.PORT || 5000, () => {
        console.log('Server online @ ' + (process.env.PORT || 5000));
      });
    }
  })
  .catch(err => console.error('DB Connection Failed', err));

module.exports = app;
