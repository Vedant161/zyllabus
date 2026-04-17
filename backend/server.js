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

// Dynamic Route Loader with Error Handling
const registerRoute = (path, modulePath) => {
  try {
    const route = require(modulePath);
    if (typeof route === 'function' || (route && typeof route.use === 'function')) {
      app.use(path, route);
      console.log(`Registered: ${path}`);
    } else {
      console.error(`FATAL: ${modulePath} failed to export a valid router! Type: ${typeof route}`);
    }
  } catch (err) {
    console.error(`ERROR loading ${modulePath}:`, err.message);
    console.error(err.stack);
  }
};

registerRoute('/api/auth', './routes/auth');
registerRoute('/api/files', './routes/files');
registerRoute('/api/subjects', './routes/subjects');
registerRoute('/api/admin', './routes/admin');
registerRoute('/api/youtube', './routes/youtube');
registerRoute('/api/interactions', './routes/interactions');
registerRoute('/api/ai', './routes/ai');
registerRoute('/api/social', './routes/social');
registerRoute('/api/rooms', './routes/rooms');

// Deployment Note: 
// In Vercel, the Frontend is handled by the "experimentalServices" in vercel.json.
// We only serve the API here.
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
