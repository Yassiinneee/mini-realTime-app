import mongoose from 'mongoose';
import { isDBConnected } from './dbInstance.js';
import { readJsonDb, writeJsonDb } from './jsonDb.js';

const messageSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
  },
  senderId: {
    type: String,
    required: true,
  },
  content: {
    type: String,
    required: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
  stream: {
    type: String,
    default: 'stream_a',
  },
});

// Setup a virtual 'id' mapping to '_id' for client compatibility
messageSchema.virtual('id').get(function () {
  return this._id.toHexString();
});

messageSchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => {
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

messageSchema.set('toObject', {
  virtuals: true,
  transform: (doc, ret) => {
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

const Message = mongoose.model('Message', messageSchema);

export class MessageModel {
  static async getAll() {
    if (isDBConnected()) {
      try {
        return await Message.find({}).sort({ timestamp: 1 }).exec();
      } catch (error) {
        console.warn('MongoDB query failed in MessageModel.getAll, falling back to JSON:', error.message);
      }
    }
    const db = readJsonDb();
    // Sort messages by timestamp ascending
    return db.messages.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
  }

  static async create(username, senderId, content, stream = 'stream_a') {
    if (isDBConnected()) {
      try {
        const newMessage = new Message({
          username,
          senderId,
          content,
          stream,
        });
        await newMessage.save();
        return newMessage;
      } catch (error) {
        console.warn('MongoDB save failed in MessageModel.create, falling back to JSON:', error.message);
      }
    }
    const db = readJsonDb();
    const newMessage = {
      id: Math.random().toString(36).substring(2, 11),
      username,
      senderId,
      content,
      stream,
      timestamp: new Date(),
    };
    db.messages.push(newMessage);
    writeJsonDb(db);
    return newMessage;
  }

  static async deleteById(id) {
    if (isDBConnected()) {
      try {
        if (mongoose.Types.ObjectId.isValid(id)) {
          return await Message.findByIdAndDelete(id).exec();
        }
      } catch (error) {
        console.warn('MongoDB delete failed in MessageModel.deleteById, falling back to JSON:', error.message);
      }
    }
    const db = readJsonDb();
    const initialLength = db.messages.length;
    db.messages = db.messages.filter((m) => m.id !== id);
    if (db.messages.length !== initialLength) {
      writeJsonDb(db);
      return true;
    }
    return false;
  }
}
