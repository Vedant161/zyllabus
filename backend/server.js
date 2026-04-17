require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
const http = require('http');

const { errorHandler, notFound } = require('./middleware/errorMiddleware');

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
      callback(new Error('Not allowed by CORS'));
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

// Explicit Static Imports for Vercel Bundler Compatibility
app.use('/api/auth', require('./routes/auth'));
app.use('/api/files', require('./routes/files'));
app.use('/api/subjects', require('./routes/subjects'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/youtube', require('./routes/youtube'));
app.use('/api/interactions', require('./routes/interactions'));
app.use('/api/ai', require('./routes/ai'));
app.use('/api/social', require('./routes/social'));
app.use('/api/rooms', require('./routes/rooms'));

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
