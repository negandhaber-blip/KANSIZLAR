const express = require('express');
const User = require('../models/User');
const { auth, adminOnly } = require('../middleware/auth');

const router = express.Router();

// Get all users (admin only)
router.get('/', auth, adminOnly, async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get user by ID
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('savedNews')
      .populate('likedNews');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update user role (admin only) - Marshal assignment
router.put('/:id/role', auth, adminOnly, async (req, res) => {
  try {
    const { role } = req.body;
    
    if (!['user', 'marshal', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Save news to user's saved list
router.post('/save-news/:newsId', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const newsId = req.params.newsId;

    if (user.savedNews.includes(newsId)) {
      user.savedNews = user.savedNews.filter(id => id.toString() !== newsId);
    } else {
      user.savedNews.push(newsId);
    }

    await user.save();
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Like news
router.post('/like-news/:newsId', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const newsId = req.params.newsId;

    if (user.likedNews.includes(newsId)) {
      user.likedNews = user.likedNews.filter(id => id.toString() !== newsId);
    } else {
      user.likedNews.push(newsId);
    }

    await user.save();
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Like comment
router.post('/like-comment/:commentId', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const commentId = req.params.commentId;

    if (user.likedComments.includes(commentId)) {
      user.likedComments = user.likedComments.filter(id => id.toString() !== commentId);
    } else {
      user.likedComments.push(commentId);
    }

    await user.save();
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get user statistics
router.get('/:id/stats', async (req, res) => {
  try {
    const News = require('../models/News');
    const Comment = require('../models/Comment');

    const publishedNews = await News.countDocuments({ author: req.params.id, status: 'published' });
    const totalComments = await Comment.countDocuments({ author: req.params.id });
    const totalLikes = await Comment.aggregate([
      { $match: { author: new require('mongoose').Types.ObjectId(req.params.id) } },
      { $project: { likesCount: { $size: '$likes' } } },
      { $group: { _id: null, total: { $sum: '$likesCount' } } }
    ]);

    res.json({
      publishedNews,
      totalComments,
      totalLikesReceived: totalLikes[0]?.total || 0
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
