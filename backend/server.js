require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
const http = require('http');
const { Server } = require('socket.io');

const { errorHandler, notFound } = require('./middleware/errorMiddleware');
const Room = require('./models/Room');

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

// Initialize Socket.io with enhanced CORS and transport settings
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173", // Explicit origin
    methods: ["GET", "POST"],
    credentials: true
  },
  allowEIO3: true,
  transports: ['websocket', 'polling']
});

// Socket.io Logic
const activeRooms = new Map();

io.on('connection', (socket) => {
  console.log('WS Client connected:', socket.id);

  socket.on('join-room', async ({ roomId, user }) => {
    socket.join(roomId);
    
    if (!activeRooms.has(roomId)) {
      activeRooms.set(roomId, new Map());
    }
    
    // Send chat history
    try {
      const ChatMessage = require('./models/ChatMessage');
      const history = await ChatMessage.find({ roomId }).sort({ createdAt: 1 }).limit(100);
      socket.emit('chat-history', history.map(h => ({
        user: h.senderName,
        userId: h.sender,
        text: h.text,
        time: h.time
      })));
    } catch (err) {
      console.error('History load error:', err);
    }

    const participantData = { 
      ...user, 
      socketId: socket.id, 
      isMicOn: false, 
      isVideoOn: false,
      isHandRaised: false 
    };
    
    activeRooms.get(roomId).set(socket.id, participantData);
    
    // Update active participants in DB
    await Room.findByIdAndUpdate(roomId, { $inc: { activeParticipants: 1 } });

    // Broadcast updated participant list
    io.to(roomId).emit('room-update', Array.from(activeRooms.get(roomId).values()));
    console.log(`User ${user.name} joined room: ${roomId}`);
  });

  socket.on('toggle-media', ({ roomId, type, status }) => {
    const room = activeRooms.get(roomId);
    if (room && room.has(socket.id)) {
      const p = room.get(socket.id);
      if (type === 'mic') p.isMicOn = status;
      if (type === 'video') p.isVideoOn = status;
      
      io.to(roomId).emit('room-update', Array.from(room.values()));
    }
  });

  socket.on('toggle-hand', ({ roomId, status }) => {
    const room = activeRooms.get(roomId);
    if (room && room.has(socket.id)) {
      room.get(socket.id).isHandRaised = status;
      io.to(roomId).emit('room-update', Array.from(room.values()));
    }
  });

  socket.on('send-reaction', ({ roomId, emoji, sender }) => {
    io.to(roomId).emit('reaction-broadcast', { emoji, sender });
  });

  socket.on('send-message', async ({ roomId, message }) => {
    try {
      const ChatMessage = require('./models/ChatMessage');
      await ChatMessage.create({
        roomId,
        sender: message.userId,
        senderName: message.user,
        text: message.text,
        time: message.time
      });
      io.to(roomId).emit('new-message', message);
    } catch (err) {
      io.to(roomId).emit('new-message', message);
    }
  });

  socket.on('toggle-timer', ({ roomId, isActive }) => {
    socket.to(roomId).emit('timer-status', isActive);
  });

  socket.on('toggle-break', ({ roomId, isBreak }) => {
    socket.to(roomId).emit('break-status', isBreak);
  });

  // Signaling for WebRTC (Simple)
  socket.on('signal', ({ roomId, to, signal }) => {
    io.to(to).emit('signal', { from: socket.id, signal });
  });

  // Moderator Commands
  socket.on('mod-action', ({ roomId, targetSocketId, action }) => {
    // In a real app, verify that current socket.id is the room's host
    if (action === 'kick') {
      io.to(targetSocketId).emit('kicked');
    } else if (action === 'mute-all') {
      socket.to(roomId).emit('force-media-off', { type: 'mic' });
    } else {
      io.to(targetSocketId).emit('force-media-off', { type: action }); // action could be 'mic' or 'video'
    }
  });

  socket.on('disconnect', () => {
    for (const [roomId, roomMap] of activeRooms.entries()) {
      if (roomMap.has(socket.id)) {
        roomMap.delete(socket.id);
        io.to(roomId).emit('room-update', Array.from(roomMap.values()));
        console.log(`User disconnected from ${roomId}`);
        
        // Update active participants in DB
        Room.findByIdAndUpdate(roomId, { $inc: { activeParticipants: -1 } }).exec();

        if (roomMap.size === 0) {
          activeRooms.delete(roomId);
          // Mark room as inactive in DB and reset count
          Room.findByIdAndUpdate(roomId, { isActive: false, activeParticipants: 0 }).exec()
            .catch(err => console.error('Error closing room:', err));
        }
        break;
      }
    }
  });
});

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

// Helmet configuration to allow cross-origin and lofi videos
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
  message: 'Scaling limits reached. Please try after 15 mins.'
});
app.use('/api/', limiter);

// Routes with safety checks
const routes = [
  { path: '/api/auth', handler: authRoutes, name: 'authRoutes' },
  { path: '/api/files', handler: fileRoutes, name: 'fileRoutes' },
  { path: '/api/subjects', handler: subjectRoutes, name: 'subjectRoutes' },
  { path: '/api/admin', handler: adminRoutes, name: 'adminRoutes' },
  { path: '/api/youtube', handler: youtubeRoutes, name: 'youtubeRoutes' },
  { path: '/api/interactions', handler: interactionRoutes, name: 'interactionRoutes' },
  { path: '/api/ai', handler: aiRoutes, name: 'aiRoutes' },
  { path: '/api/social', handler: socialRoutes, name: 'socialRoutes' },
  { path: '/api/rooms', handler: roomRoutes, name: 'roomRoutes' }
];

routes.forEach(route => {
  if (typeof route.handler === 'function' || (route.handler && typeof route.handler.use === 'function')) {
    app.use(route.path, route.handler);
  } else {
    console.error(`FATAL: ${route.name} is not a valid Express router!`);
  }
});

// Serving Frontend in Production
if (process.env.NODE_ENV === 'production') {
  const path = require('path');
  app.use(express.static(path.join(__dirname, '../frontend/dist')));
  app.get('(.*)', (req, res) => res.sendFile(path.resolve(__dirname, '..', 'frontend', 'dist', 'index.html')));
} else {
  app.get('/', (req, res) => {
    res.send('Zyllabus Mesh Engine v4');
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
