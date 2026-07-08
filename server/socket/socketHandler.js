import jwt from 'jsonwebtoken';
import { CONFIG } from '../config/config.js';
import { MessageModel } from '../models/message.js';

// Map to track active socket connections to their user details
const activeSockets = new Map();

// Helper to get unique online users list
const getOnlineUsers = () => {
  const uniqueUsers = new Map();
  activeSockets.forEach((user) => {
    uniqueUsers.set(user.username.toLowerCase(), user);
  });
  return Array.from(uniqueUsers.values());
};

export const initSocket = (io) => {
  // Socket.IO Middleware for JWT Authentication
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.query?.token;
    if (!token) {
      return next(new Error('Authentication error: Token is required'));
    }

    try {
      const decoded = jwt.verify(token, CONFIG.JWT_SECRET);
      socket.data = { userId: decoded.id, username: decoded.username };
      next();
    } catch (err) {
      return next(new Error('Authentication error: Session expired or invalid'));
    }
  });

  io.on('connection', (socket) => {
    const user = socket.data;
    activeSockets.set(socket.id, user);

    console.log(`User connected: ${user.username} (${socket.id})`);

    // Broadcast updated online users list to all clients
    io.emit('online_users', getOnlineUsers());

    // Handle incoming message
    socket.on('send_message', async (data) => {
      let content = '';
      let stream = 'stream_a';

      if (typeof data === 'string') {
        content = data;
      } else if (data && typeof data === 'object') {
        content = data.content;
        stream = data.stream || 'stream_a';
      }

      if (!content || typeof content !== 'string' || content.trim() === '') {
        return;
      }

      try {
        const trimmedContent = content.trim();
        const savedMessage = await MessageModel.create(user.username, user.userId, trimmedContent, stream);
        
        // Broadcast new message to all clients
        io.emit('new_message', savedMessage);
      } catch (err) {
        console.error('Error saving message:', err);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // Handle message deletion
    socket.on('delete_message', async (messageId) => {
      if (!messageId) return;
      try {
        await MessageModel.deleteById(messageId);
        io.emit('message_deleted', messageId);
      } catch (err) {
        console.error('Error deleting message via socket:', err);
      }
    });

    // Handle manual typing indicator
    socket.on('typing', (data) => {
      let isTyping = false;
      let stream = 'stream_a';
      if (typeof data === 'boolean') {
        isTyping = data;
      } else if (data && typeof data === 'object') {
        isTyping = !!data.isTyping;
        stream = data.stream || 'stream_a';
      }
      socket.broadcast.emit('user_typing', { username: user.username, isTyping, stream });
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${user.username} (${socket.id})`);
      activeSockets.delete(socket.id);
      // Broadcast updated list
      io.emit('online_users', getOnlineUsers());
    });
  });
};
