const express = require('express');
const News = require('../models/News');
const Category = require('../models/Category');
const { auth, marshalOrAdmin } = require('../middleware/auth');
const { uploadNewsImages, handleUploadErrors } = require('../middleware/upload');

const router = express.Router();

// Generate slug
const generateSlug = (title) => {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\u00C0-\u017F]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
};

// Get all news with pagination and filters
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, category, search, author, featured } = req.query;
    const query = { status: 'published' };

    if (category) query.category = category;
    if (author) query.author = author;
    if (featured === 'true') query.isFeatured = true;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    const news = await News.find(query)
      .populate('author', 'username avatar')
      .populate('category', 'name slug color')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await News.countDocuments(query);

    res.json({
      news,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get featured news
router.get('/featured/list', async (req, res) => {
  try {
    const news = await News.find({ status: 'published', isFeatured: true })
      .populate('author', 'username avatar')
      .populate('category', 'name slug color')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json(news);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single news by slug
router.get('/slug/:slug', async (req, res) => {
  try {
    const news = await News.findOne({ slug: req.params.slug, status: 'published' })
      .populate('author', 'username avatar role')
      .populate('category', 'name slug color');

    if (!news) {
      return res.status(404).json({ message: 'News not found' });
    }

    // Increment view count
    news.views += 1;
    await news.save();

    res.json(news);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get news by ID (admin/marshal)
router.get('/:id', auth, async (req, res) => {
  try {
    const news = await News.findById(req.params.id)
      .populate('author', 'username avatar')
      .populate('category', 'name slug color');

    if (!news) {
      return res.status(404).json({ message: 'News not found' });
    }

    res.json(news);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get related news
router.get('/:id/related', async (req, res) => {
  try {
    const news = await News.findById(req.params.id);
    if (!news) {
      return res.status(404).json({ message: 'News not found' });
    }

    const related = await News.find({
      _id: { $ne: req.params.id },
      status: 'published',
      $or: [
        { category: news.category },
        { tags: { $in: news.tags } }
      ]
    })
      .populate('author', 'username avatar')
      .populate('category', 'name slug color')
      .limit(4);

    res.json(related);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create news (marshal or admin only)
router.post('/', auth, marshalOrAdmin, uploadNewsImages, handleUploadErrors, async (req, res) => {
  try {
    const { title, description, content, category, tags, videos } = req.body;
    
    // Handle file uploads
    let coverImage = '';
    let images = [];
    let videoFiles = [];

    if (req.files) {
      if (req.files.coverImage) {
        coverImage = `/uploads/images/${req.files.coverImage[0].filename}`;
      }
      if (req.files.images) {
        images = req.files.images.map(file => `/uploads/images/${file.filename}`);
      }
      if (req.files.videos) {
        videoFiles = req.files.videos.map(file => ({
          type: 'file',
          url: `/uploads/videos/${file.filename}`
        }));
      }
    }

    // Parse video URLs
    let parsedVideos = [];
    if (videos) {
      try {
        const videoUrls = JSON.parse(videos);
        parsedVideos = videoUrls.map(url => ({
          type: 'url',
          url: url
        }));
      } catch (e) {
        // If not JSON, treat as single URL
        if (videos.trim()) {
          parsedVideos = [{ type: 'url', url: videos }];
        }
      }
    }

    const allVideos = [...videoFiles, ...parsedVideos];

    const slug = generateSlug(title);
    const slugExists = await News.findOne({ slug });
    const finalSlug = slugExists ? `${slug}-${Date.now()}` : slug;

    const news = await News.create({
      title,
      slug: finalSlug,
      description,
      content,
      coverImage,
      images,
      videos: allVideos,
      category,
      author: req.user._id,
      tags: tags ? JSON.parse(tags) : []
    });

    await news.populate('author', 'username avatar');
    await news.populate('category', 'name slug color');

    res.status(201).json(news);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update news (marshal or admin only)
router.put('/:id', auth, marshalOrAdmin, uploadNewsImages, handleUploadErrors, async (req, res) => {
  try {
    const news = await News.findById(req.params.id);
    if (!news) {
      return res.status(404).json({ message: 'News not found' });
    }

    // Check if user is author or admin
    if (news.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const { title, description, content, category, tags, videos, isFeatured, status } = req.body;
    const updates = {};

    if (title) {
      updates.title = title;
      updates.slug = generateSlug(title);
    }
    if (description) updates.description = description;
    if (content) updates.content = content;
    if (category) updates.category = category;
    if (tags) updates.tags = JSON.parse(tags);
    if (isFeatured !== undefined) updates.isFeatured = isFeatured;
    if (status) updates.status = status;

    // Handle file uploads
    if (req.files) {
      if (req.files.coverImage) {
        updates.coverImage = `/uploads/images/${req.files.coverImage[0].filename}`;
      }
      if (req.files.images) {
        updates.images = req.files.images.map(file => `/uploads/images/${file.filename}`);
      }
      if (req.files.videos) {
        const videoFiles = req.files.videos.map(file => ({
          type: 'file',
          url: `/uploads/videos/${file.filename}`
        }));
        
        // Parse video URLs
        let parsedVideos = [];
        if (videos) {
          try {
            const videoUrls = JSON.parse(videos);
            parsedVideos = videoUrls.map(url => ({
              type: 'url',
              url: url
            }));
          } catch (e) {
            if (videos.trim()) {
              parsedVideos = [{ type: 'url', url: videos }];
            }
          }
        }
        
        updates.videos = [...videoFiles, ...parsedVideos];
      }
    }

    const updatedNews = await News.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    )
      .populate('author', 'username avatar')
      .populate('category', 'name slug color');

    res.json(updatedNews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete news (admin only)
router.delete('/:id', auth, marshalOrAdmin, async (req, res) => {
  try {
    const news = await News.findById(req.params.id);
    if (!news) {
      return res.status(404).json({ message: 'News not found' });
    }

    if (news.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await News.findByIdAndDelete(req.params.id);
    res.json({ message: 'News deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Like/unlike news
router.post('/:id/like', auth, async (req, res) => {
  try {
    const news = await News.findById(req.params.id);
    if (!news) {
      return res.status(404).json({ message: 'News not found' });
    }

    const userIndex = news.likes.indexOf(req.user._id);
    if (userIndex === -1) {
      news.likes.push(req.user._id);
    } else {
      news.likes.splice(userIndex, 1);
    }

    await news.save();
    res.json(news);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get news by user
router.get('/user/:userId', async (req, res) => {
  try {
    const news = await News.find({ 
      author: req.params.userId, 
      status: 'published' 
    })
      .populate('author', 'username avatar')
      .populate('category', 'name slug color')
      .sort({ createdAt: -1 });

    res.json(news);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
