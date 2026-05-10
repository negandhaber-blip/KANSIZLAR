const express = require('express');
const Message = require('../models/Message');
const User = require('../models/User');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Send message
router.post('/', auth, async (req, res) => {
  try {
    const { recipientId, content } = req.body;

    const recipient = await User.findById(recipientId);
    if (!recipient) {
      return res.status(404).json({ message: 'Recipient not found' });
    }

    const message = await Message.create({
      sender: req.user._id,
      recipient: recipientId,
      content
    });

    await message.populate('sender', 'username avatar');
    await message.populate('recipient', 'username avatar');

    // Send real-time message
    const io = req.app.get('io');
    io.to(recipientId).emit('new_message', message);

    // Create notification for recipient
    const Notification = require('../models/Notification');
    const notification = await Notification.create({
      recipient: recipientId,
      sender: req.user._id,
      type: 'message',
      title: 'Yeni Mesaj',
      message: `${req.user.username} size bir mesaj gönderdi`,
      relatedId: message._id,
      onModel: 'Message'
    });

    io.to(recipientId).emit('notification', notification);

    res.status(201).json(message);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get conversations list
router.get('/conversations', auth, async (req, res) => {
  try {
    const userId = req.user._id;

    // Find all users that have exchanged messages with current user
    const messages = await Message.find({
      $or: [{ sender: userId }, { recipient: userId }]
    }).sort({ createdAt: -1 });

    const conversationMap = new Map();

    messages.forEach(msg => {
      const otherUserId = msg.sender.toString() === userId.toString() 
        ? msg.recipient.toString() 
        : msg.sender.toString();

      if (!conversationMap.has(otherUserId)) {
        conversationMap.set(otherUserId, {
          userId: otherUserId,
          lastMessage: msg,
          unreadCount: 0
        });
      }

      if (msg.recipient.toString() === userId.toString() && !msg.isRead) {
        conversationMap.get(otherUserId).unreadCount++;
      }
    });

    // Get user details
    const userIds = Array.from(conversationMap.keys());
    const users = await User.find({ _id: { $in: userIds } }).select('username avatar');

    const conversations = users.map(user => ({
      user,
      lastMessage: conversationMap.get(user._id.toString()).lastMessage,
      unreadCount: conversationMap.get(user._id.toString()).unreadCount
    }));

    res.json(conversations.sort((a, b) => 
      new Date(b.lastMessage.createdAt) - new Date(a.lastMessage.createdAt)
    ));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get messages with specific user
router.get('/:userId', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const otherUserId = req.params.userId;

    const messages = await Message.find({
      $or: [
        { sender: userId, recipient: otherUserId },
        { sender: otherUserId, recipient: userId }
      ]
    })
      .populate('sender', 'username avatar')
      .populate('recipient', 'username avatar')
      .sort({ createdAt: 1 });

    // Mark messages as read
    await Message.updateMany(
      { sender: otherUserId, recipient: userId, isRead: false },
      { isRead: true, readAt: new Date() }
    );

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get unread message count
router.get('/unread/count', auth, async (req, res) => {
  try {
    const count = await Message.countDocuments({
      recipient: req.user._id,
      isRead: false
    });

    res.json({ count });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete conversation
router.delete('/:userId', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const otherUserId = req.params.userId;

    await Message.deleteMany({
      $or: [
        { sender: userId, recipient: otherUserId },
        { sender: otherUserId, recipient: userId }
      ]
    });

    res.json({ message: 'Conversation deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
