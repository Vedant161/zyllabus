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
    callback(null, true);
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
  message: 'Scaling limits reached.'
});
app.use('/api/', limiter);

// CRITICAL DIAGNOSTIC ROUTE LOADER
const registerFinal = (path, modulePath) => {
  try {
    console.log(`[Mesh Engine] Attempting to load: ${modulePath}`);
    const router = require(modulePath);
    
    if (typeof router === 'function' || (router && typeof router.use === 'function')) {
      app.use(path, router);
      console.log(`[Mesh Engine] SUCCESS: ${path} active.`);
    } else {
      console.error(`[Mesh Engine] ERROR in ${modulePath}: Exported ${typeof router}. Details:`, router);
      // If it's an object, it might be the result of a failed ESM/CJS mix
      if (typeof router === 'object' && Object.keys(router).length === 0) {
        console.error(`[Mesh Engine] ALERT: ${modulePath} exported an EMPTY object. Usually a syntax error or circular hit.`);
      }
    }
  } catch (err) {
    console.error(`[Mesh Engine] CRASH while requiring ${modulePath}:`);
    console.error(`MESSAGE: ${err.message}`);
    console.error(`STACK: ${err.stack}`);
  }
};

registerFinal('/api/auth', './routes/auth');
registerFinal('/api/files', './routes/files');
registerFinal('/api/subjects', './routes/subjects');
registerFinal('/api/admin', './routes/admin');
registerFinal('/api/youtube', './routes/youtube');
registerFinal('/api/interactions', './routes/interactions');
registerFinal('/api/ai', './routes/ai');
registerFinal('/api/social', './routes/social');
registerFinal('/api/rooms', './routes/rooms');

app.get('/api/health', (req, res) => res.json({ status: 'Engine v4 - Diagnostic Mode' }));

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
