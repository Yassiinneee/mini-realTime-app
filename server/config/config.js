export const CONFIG = {
  PORT: 3000,
  JWT_SECRET: process.env.JWT_SECRET || 'mini-realtime-discussion-jwt-secret-key-12345',
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/chat-app',
};
