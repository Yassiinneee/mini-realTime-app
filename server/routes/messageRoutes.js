import { Router } from 'express';
import { MessageController } from '../controllers/messageController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

const router = Router();

router.get('/', authMiddleware, MessageController.getHistory);
router.delete('/:id', authMiddleware, MessageController.deleteMessage);

export default router;
