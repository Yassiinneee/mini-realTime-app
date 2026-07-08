import mongoose from 'mongoose';
import { isDBConnected } from './dbInstance.js';
import { readJsonDb, writeJsonDb } from './jsonDb.js';

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  passwordHash: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Setup a virtual 'id' mapping to '_id' for seamless compatibility
userSchema.virtual('id').get(function () {
  return this._id.toHexString();
});

userSchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => {
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

userSchema.set('toObject', {
  virtuals: true,
  transform: (doc, ret) => {
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

const User = mongoose.model('User', userSchema);

export class UserModel {
  static async getAll() {
    if (isDBConnected()) {
      try {
        return await User.find({}).exec();
      } catch (error) {
        console.warn('MongoDB query failed in UserModel.getAll, falling back to JSON:', error.message);
      }
    }
    const db = readJsonDb();
    return db.users;
  }

  static async findById(id) {
    if (isDBConnected()) {
      try {
        if (mongoose.Types.ObjectId.isValid(id)) {
          return await User.findById(id).exec();
        }
      } catch (error) {
        console.warn('MongoDB query failed in UserModel.findById, falling back to JSON:', error.message);
      }
    }
    const db = readJsonDb();
    return db.users.find((u) => u.id === id) || null;
  }

  static async findByUsername(username) {
    if (isDBConnected()) {
      try {
        return await User.findOne({ username: { $regex: new RegExp(`^${username}$`, 'i') } }).exec();
      } catch (error) {
        console.warn('MongoDB query failed in UserModel.findByUsername, falling back to JSON:', error.message);
      }
    }
    const db = readJsonDb();
    const targetUsername = username.trim().toLowerCase();
    return db.users.find((u) => u.username.trim().toLowerCase() === targetUsername) || null;
  }

  static async create(username, passwordHash) {
    const trimmedUsername = username.trim();
    if (isDBConnected()) {
      try {
        const newUser = new User({
          username: trimmedUsername,
          passwordHash,
        });
        await newUser.save();
        return newUser;
      } catch (error) {
        console.warn('MongoDB save failed in UserModel.create, falling back to JSON:', error.message);
      }
    }
    const db = readJsonDb();
    const newUser = {
      id: Math.random().toString(36).substring(2, 11),
      username: trimmedUsername,
      passwordHash,
      createdAt: new Date(),
    };
    db.users.push(newUser);
    writeJsonDb(db);
    return newUser;
  }
}
