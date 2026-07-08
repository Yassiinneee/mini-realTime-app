import { MessageModel } from '../models/message.js';

export class MessageController {
  static async getHistory(req, res) {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const messages = await MessageModel.getAll();
      return res.json(messages);
    } catch (error) {
      console.error('Error fetching message history:', error);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async deleteMessage(req, res) {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const { id } = req.params;
      if (!id) {
        return res.status(400).json({ error: 'Message ID is required' });
      }

      await MessageModel.deleteById(id);
      return res.json({ success: true, id });
    } catch (error) {
      console.error('Error deleting message:', error);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }
}
