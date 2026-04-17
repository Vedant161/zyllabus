require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
const http = require('http');

const { errorHandler, notFound } = require('./middleware/errorMiddleware');

// PRE-IMPORT ROUTES (Static Analysis Friendly)
const authRoutes = require('./routes/auth');
const fileRoutes = require('./routes/files');
const subjectRoutes = require('./routes/subjects');
const adminRoutes = require('./routes/admin');
const youtubeRoutes = require('./routes/youtube');
const interactionRoutes = require('./routes/interactions');
const aiRoutes = require('./routes/ai');
const socialRoutes = require('./routes/social');
const roomRoutes = require('./routes/rooms');

const app = express();
const server = http.createServer(app);

// Middlewares
app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    const allowedOrigins = [process.env.FRONTEND_URL, "http://localhost:5173", "http://localhost:5000"];
    const isVercel = origin.endsWith(".vercel.app");
    if (allowedOrigins.includes(origin) || isVercel) {
      callback(null, true);
    } else {
      callback(null, true); // Fallback to trust in production if logic fails
    }
  },
  credentials: true
}));

app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

app.use(morgan('dev'));
app.use(express.json());

// Serving Uploads
app.use('/uploads', express.static('uploads'));

// Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 500,
  message: 'Scaling limits reached. Please try after 15 mins.'
});
app.use('/api/', limiter);

// Register Routes with Validation
const registerSafe = (path, router, name) => {
  if (router && (typeof router === 'function' || typeof router.use === 'function')) {
    app.use(path, router);
    console.log(`[Mesh Engine] Mounted ${name} at ${path}`);
  } else {
    console.error(`[Mesh Engine] FAILED to mount ${name}. Router is ${typeof router}`);
  }
};

registerSafe('/api/auth', authRoutes, 'Auth');
registerSafe('/api/files', fileRoutes, 'Files');
registerSafe('/api/subjects', subjectRoutes, 'Subjects');
registerSafe('/api/admin', adminRoutes, 'Admin');
registerSafe('/api/youtube', youtubeRoutes, 'YouTube');
registerSafe('/api/interactions', interactionRoutes, 'Interactions');
registerSafe('/api/ai', aiRoutes, 'AI');
registerSafe('/api/social', socialRoutes, 'Social');
registerSafe('/api/rooms', roomRoutes, 'Rooms');

// API Health Check
app.get('/api/health', (req, res) => res.json({ status: 'Mesh Engine v4 Online' }));

// For Local fallback only
if (process.env.NODE_ENV !== 'production') {
  app.get('/', (req, res) => {
    res.send('Zyllabus API Server Online');
  });
}

// Error Handling
app.use(notFound);
app.use(errorHandler);

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/zyllabus';

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('Database Synced');
    if (process.env.NODE_ENV !== 'production') {
      server.listen(process.env.PORT || 5000, () => {
        console.log('Mesh Server online at port ' + (process.env.PORT || 5000));
      });
    }
  })
  .catch(err => {
    console.error('DB Connection Failed', err);
  });

module.exports = app;
