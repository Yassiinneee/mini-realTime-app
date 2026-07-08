import jwt from 'jsonwebtoken';
import { CONFIG } from '../config/config.js';
import { UserModel } from '../models/user.js';

export const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No authorization token provided' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, CONFIG.JWT_SECRET);

    const user = await UserModel.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ error: 'User no longer exists' });
    }

    req.user = { id: user.id, username: user.username };
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Session expired or invalid' });
  }
};
