const express = require('express');
const Comment = require('../models/Comment');
const News = require('../models/News');
const Notification = require('../models/Notification');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Create comment
router.post('/', auth, async (req, res) => {
  try {
    const { content, newsId } = req.body;

    const news = await News.findById(newsId);
    if (!news) {
      return res.status(404).json({ message: 'News not found' });
    }

    const comment = await Comment.create({
      content,
      news: newsId,
      author: req.user._id
    });

    // Add comment to news
    news.comments.push(comment._id);
    await news.save();

    // Populate and return
    await comment.populate('author', 'username avatar');
    await comment.populate('news', 'title slug');

    // Create notification for news author (if not the same user)
    if (news.author.toString() !== req.user._id.toString()) {
      const notification = await Notification.create({
        recipient: news.author,
        sender: req.user._id,
        type: 'comment',
        title: 'Yeni Yorum',
        message: `${req.user.username} haberinize yorum yaptı`,
        relatedId: comment._id,
        onModel: 'Comment'
      });

      // Send real-time notification
      const io = req.app.get('io');
      io.to(news.author.toString()).emit('notification', notification);
    }

    res.status(201).json(comment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get comments by news
router.get('/news/:newsId', async (req, res) => {
  try {
    const comments = await Comment.find({ news: req.params.newsId })
      .populate('author', 'username avatar')
      .populate('replies.author', 'username avatar')
      .sort({ createdAt: -1 });

    res.json(comments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add reply to comment
router.post('/:id/reply', auth, async (req, res) => {
  try {
    const { content } = req.body;
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    const reply = {
      content,
      author: req.user._id,
      createdAt: new Date()
    };

    comment.replies.push(reply);
    await comment.save();

    await comment.populate('replies.author', 'username avatar');

    // Create notification for comment author (if not the same user)
    if (comment.author.toString() !== req.user._id.toString()) {
      const notification = await Notification.create({
        recipient: comment.author,
        sender: req.user._id,
        type: 'reply',
        title: 'Yeni Yanıt',
        message: `${req.user.username} yorumunuza yanıt verdi`,
        relatedId: comment._id,
        onModel: 'Comment'
      });

      const io = req.app.get('io');
      io.to(comment.author.toString()).emit('notification', notification);
    }

    res.json(comment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Like/unlike comment
router.post('/:id/like', auth, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    const userIndex = comment.likes.indexOf(req.user._id);
    const wasLiked = userIndex !== -1;

    if (wasLiked) {
      comment.likes.splice(userIndex, 1);
    } else {
      comment.likes.push(req.user._id);

      // Create notification for comment author (if not the same user)
      if (comment.author.toString() !== req.user._id.toString()) {
        const notification = await Notification.create({
          recipient: comment.author,
          sender: req.user._id,
          type: 'like',
          title: 'Yeni Beğeni',
          message: `${req.user.username} yorumunuzu beğendi`,
          relatedId: comment._id,
          onModel: 'Comment'
        });

        const io = req.app.get('io');
        io.to(comment.author.toString()).emit('notification', notification);
      }
    }

    await comment.save();
    await comment.populate('author', 'username avatar');

    res.json(comment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete comment (only author or admin)
router.delete('/:id', auth, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    if (comment.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Remove comment from news
    await News.findByIdAndUpdate(comment.news, {
      $pull: { comments: comment._id }
    });

    await Comment.findByIdAndDelete(req.params.id);
    res.json({ message: 'Comment deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Edit comment
router.put('/:id', auth, async (req, res) => {
  try {
    const { content } = req.body;
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    if (comment.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    comment.content = content;
    comment.isEdited = true;
    await comment.save();

    await comment.populate('author', 'username avatar');

    res.json(comment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
