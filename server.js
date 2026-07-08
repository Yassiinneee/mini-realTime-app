import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';

import { CONFIG } from './server/config/config.js';
import { connectDB, isDBConnected } from './server/models/dbInstance.js';
import authRoutes from './server/routes/authRoutes.js';
import messageRoutes from './server/routes/messageRoutes.js';
import { initSocket } from './server/socket/socketHandler.js';



dotenv.config();

const app = express();
const httpServer = createServer(app);

// JSON body parser middleware
app.use(express.json());

// Setup Socket.IO Server with wildcard CORS
const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  }
});

// Setup and wire-up real-time Sockets
initSocket(io);

// Wire-up modular HTTP API routes
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    mongodb: isDBConnected() ? 'connected' : 'offline_fallback'
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/messages', messageRoutes);

// --- Vite & Client Asset Setup ---
async function initServer() {
  // Connect to MongoDB
  await connectDB();

  if (process.env.NODE_ENV !== 'production') {
    // Development Mode: Mount Vite as middleware
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    console.log('Vite middleware integrated in development mode.');
  } else {
    // Production Mode: Serve static client build files
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log('Serving production-built static assets from /dist.');
  }

  httpServer.listen(CONFIG.PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${CONFIG.PORT}`);
  });
}

initServer().catch((error) => {
  console.error('Failed to start server:', error);
});

export { app };
