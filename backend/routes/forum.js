const express = require('express');
const router = express.Router();
const Community = require('../models/Community');
const ForumPost = require('../models/ForumPost');
const ForumComment = require('../models/ForumComment');
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware');

// --- COMMUNITIES ---

// Get all communities
router.get('/communities', async (req, res) => {
  try {
    const communities = await Community.find().select('-members');
    res.json(communities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get joined communities
router.get('/communities/joined', protect, async (req, res) => {
  try {
    const communities = await Community.find({ members: req.user._id }).select('name coverImage memberCount');
    res.json(communities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create community
router.post('/communities', protect, async (req, res) => {
  try {
    const { name, description, isPrivate, coverImage } = req.body;
    
    // Format name (lowercase, no spaces, just hyphens/alphanumeric)
    const formattedName = name.trim().toLowerCase().replace(/[^a-z0-9]/g, '-');

    const existing = await Community.findOne({ name: formattedName });
    if (existing) return res.status(400).json({ message: 'Community name already exists' });

    const community = await Community.create({
      name: formattedName,
      description,
      isPrivate,
      coverImage,
      creator: req.user._id,
      moderators: [req.user._id],
      members: [req.user._id]
    });

    res.status(201).json(community);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single community
router.get('/communities/:name', async (req, res) => {
  try {
    const community = await Community.findOne({ name: req.params.name });
    if (!community) return res.status(404).json({ message: 'Community not found' });
    
    // Just return member count instead of full array
    const data = community.toObject();
    data.memberCount = data.members.length;
    delete data.members;
    
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Join / Leave community
router.post('/communities/:id/join', protect, async (req, res) => {
  try {
    const community = await Community.findById(req.params.id);
    if (!community) return res.status(404).json({ message: 'Community not found' });

    const isMember = community.members.includes(req.user._id);

    if (isMember) {
      community.members = community.members.filter(id => id.toString() !== req.user._id.toString());
    } else {
      community.members.push(req.user._id);
    }
    
    await community.save();
    res.json({ joined: !isMember, memberCount: community.members.length });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Check membership status
router.get('/communities/:id/membership', protect, async (req, res) => {
  try {
    const community = await Community.findById(req.params.id);
    if (!community) return res.status(404).json({ message: 'Not found' });
    const isMember = community.members.includes(req.user._id);
    res.json({ isMember });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Star / Unstar community
router.post('/communities/:id/star', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const isStarred = user.starredCommunities.includes(req.params.id);

    if (isStarred) {
      user.starredCommunities = user.starredCommunities.filter(id => id.toString() !== req.params.id);
    } else {
      user.starredCommunities.push(req.params.id);
    }
    await user.save();
    res.json({ starred: !isStarred });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// --- POSTS ---

// Get posts (Feed)
router.get('/posts', async (req, res) => {
  try {
    const { communityId, sort = 'hot', limit = 20, page = 1 } = req.query;
    
    let query = {};
    if (communityId) query.community = communityId;
    
    let sortObj = { createdAt: -1 };
    if (sort === 'top') sortObj = { score: -1, createdAt: -1 };
    else if (sort === 'hot') sortObj = { score: -1, createdAt: -1 }; // simplified hot sorting

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const posts = await ForumPost.find(query)
      .populate('author', 'name avatar')
      .populate('community', 'name')
      .sort(sortObj)
      .skip(skip)
      .limit(parseInt(limit));
      
    // Count comments for each post
    const postsWithCounts = await Promise.all(posts.map(async (post) => {
      const commentCount = await ForumComment.countDocuments({ post: post._id });
      const p = post.toObject();
      p.commentCount = commentCount;
      return p;
    }));

    res.json(postsWithCounts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get posts (Home Feed - joined communities only)
router.get('/posts/home', protect, async (req, res) => {
  try {
    const { sort = 'hot', limit = 20, page = 1 } = req.query;
    
    // Find communities the user is a member of
    const joinedComms = await Community.find({ members: req.user._id }).select('_id');
    const commIds = joinedComms.map(c => c._id);
    
    let sortObj = { createdAt: -1 };
    if (sort === 'top') sortObj = { score: -1, createdAt: -1 };
    else if (sort === 'hot') sortObj = { score: -1, createdAt: -1 };

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const posts = await ForumPost.find({ community: { $in: commIds } })
      .populate('author', 'name avatar')
      .populate('community', 'name')
      .sort(sortObj)
      .skip(skip)
      .limit(parseInt(limit));
      
    const postsWithCounts = await Promise.all(posts.map(async (post) => {
      const commentCount = await ForumComment.countDocuments({ post: post._id });
      const p = post.toObject();
      p.commentCount = commentCount;
      return p;
    }));

    res.json(postsWithCounts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create Post
router.post('/posts', protect, async (req, res) => {
  try {
    const { communityId, title, body, type, mediaUrl, linkUrl } = req.body;

    const post = await ForumPost.create({
      community: communityId,
      author: req.user._id,
      title, body, type, mediaUrl, linkUrl,
      pollOptions: req.body.pollOptions || [],
      upvotes: [req.user._id], // Automatically upvote own post
      score: 1
    });

    res.status(201).json(post);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get Single Post
router.get('/posts/:id', async (req, res) => {
  try {
    const post = await ForumPost.findById(req.params.id)
      .populate('author', 'name avatar')
      .populate('community', 'name members creator');
    if (!post) return res.status(404).json({ message: 'Post not found' });
    res.json(post);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete Post (Mod/Author)
router.delete('/posts/:id', protect, async (req, res) => {
  try {
    const post = await ForumPost.findById(req.params.id).populate('community');
    if (!post) return res.status(404).json({ message: 'Post not found' });
    
    // Check if user is author or community creator/mod
    const isAuthor = post.author.toString() === req.user._id.toString();
    const isMod = post.community.creator.toString() === req.user._id.toString();
    
    if (!isAuthor && !isMod && !['System Root', 'Admin', 'SuperAdmin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    
    await ForumPost.findByIdAndDelete(req.params.id);
    await ForumComment.deleteMany({ post: req.params.id });
    res.json({ message: 'Post deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Edit Post (Author Only)
router.put('/posts/:id', protect, async (req, res) => {
  try {
    const post = await ForumPost.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    
    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to edit' });
    }
    
    // Only allow editing body for now
    if (req.body.body !== undefined) post.body = req.body.body;
    await post.save();
    res.json(post);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Set Post Tag (Mod Only)
router.put('/posts/:id/tag', protect, async (req, res) => {
  try {
    const post = await ForumPost.findById(req.params.id).populate('community');
    if (!post) return res.status(404).json({ message: 'Post not found' });
    
    // Check if user is community creator/mod
    const isMod = post.community.creator.toString() === req.user._id.toString();
    if (!isMod && !['System Root', 'Admin', 'SuperAdmin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Not authorized to set tags' });
    }
    
    post.tag = req.body.tag || '';
    await post.save();
    res.json(post);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Pin/Lock Post (Mod Only)
router.put('/posts/:id/mod', protect, async (req, res) => {
  try {
    const post = await ForumPost.findById(req.params.id).populate('community');
    if (!post) return res.status(404).json({ message: 'Post not found' });
    
    const isMod = post.community.creator.toString() === req.user._id.toString();
    if (!isMod && !['System Root', 'Admin', 'SuperAdmin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    
    if (req.body.isPinned !== undefined) post.isPinned = req.body.isPinned;
    if (req.body.isLocked !== undefined) post.isLocked = req.body.isLocked;
    
    await post.save();
    res.json(post);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Vote Post
router.post('/posts/:id/vote', protect, async (req, res) => {
  try {
    const { action } = req.body; // 'upvote', 'downvote', 'none'
    const post = await ForumPost.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const userId = req.user._id;

    // Remove existing votes
    post.upvotes = post.upvotes.filter(id => id.toString() !== userId.toString());
    post.downvotes = post.downvotes.filter(id => id.toString() !== userId.toString());

    if (action === 'upvote') post.upvotes.push(userId);
    if (action === 'downvote') post.downvotes.push(userId);

    post.score = post.upvotes.length - post.downvotes.length;
    await post.save();

    res.json({ score: post.score, upvotes: post.upvotes, downvotes: post.downvotes });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Vote Poll Option
router.post('/posts/:id/poll/:optionId', protect, async (req, res) => {
  try {
    const post = await ForumPost.findById(req.params.id);
    if (!post || post.type !== 'poll') return res.status(404).json({ message: 'Poll not found' });

    const userId = req.user._id;
    let hasVotedAny = false;

    // Check if already voted and remove old vote
    post.pollOptions.forEach(opt => {
      if (opt.voters.includes(userId)) {
        opt.voters = opt.voters.filter(id => id.toString() !== userId.toString());
        opt.votes = opt.voters.length;
        hasVotedAny = true;
      }
    });

    // Find new option
    const option = post.pollOptions.id(req.params.optionId);
    if (!option) return res.status(404).json({ message: 'Option not found' });

    // Add new vote
    option.voters.push(userId);
    option.votes = option.voters.length;

    await post.save();
    res.json(post);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Save / Unsave Post
router.post('/posts/:id/save', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const isSaved = user.savedPosts.includes(req.params.id);

    if (isSaved) {
      user.savedPosts = user.savedPosts.filter(id => id.toString() !== req.params.id);
    } else {
      user.savedPosts.push(req.params.id);
    }
    await user.save();
    res.json({ saved: !isSaved });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// --- COMMENTS ---

// Get Comments for Post
router.get('/posts/:id/comments', async (req, res) => {
  try {
    const comments = await ForumComment.find({ post: req.params.id })
      .populate('author', 'name avatar')
      .sort({ createdAt: 1 });
    res.json(comments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create Comment
router.post('/posts/:id/comments', protect, async (req, res) => {
  try {
    const { body, parentComment } = req.body;
    const comment = await ForumComment.create({
      post: req.params.id,
      author: req.user._id,
      body,
      parentComment,
      upvotes: [req.user._id],
      score: 1
    });

    const populated = await comment.populate('author', 'name avatar');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Vote Comment
router.post('/comments/:id/vote', protect, async (req, res) => {
  try {
    const { action } = req.body;
    const comment = await ForumComment.findById(req.params.id);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });

    const userId = req.user._id;

    comment.upvotes = comment.upvotes.filter(id => id.toString() !== userId.toString());
    comment.downvotes = comment.downvotes.filter(id => id.toString() !== userId.toString());

    if (action === 'upvote') comment.upvotes.push(userId);
    if (action === 'downvote') comment.downvotes.push(userId);

    comment.score = comment.upvotes.length - comment.downvotes.length;
    await comment.save();

    res.json({ score: comment.score, upvotes: comment.upvotes, downvotes: comment.downvotes });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Edit Comment (Author Only)
router.put('/comments/:id', protect, async (req, res) => {
  try {
    const comment = await ForumComment.findById(req.params.id);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });
    
    if (comment.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to edit' });
    }
    
    if (req.body.body !== undefined) comment.body = req.body.body;
    await comment.save();
    res.json(comment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete Comment
router.delete('/comments/:id', protect, async (req, res) => {
  try {
    const comment = await ForumComment.findById(req.params.id).populate({
      path: 'post',
      populate: { path: 'community' }
    });
    
    if (!comment) return res.status(404).json({ message: 'Comment not found' });
    
    const isAuthor = comment.author.toString() === req.user._id.toString();
    const isMod = comment.post.community.creator.toString() === req.user._id.toString();
    
    if (!isAuthor && !isMod && !['System Root', 'Admin', 'SuperAdmin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    
    // For nested, ideally we mark as [deleted] to preserve tree, but for ponytail let's just delete
    comment.body = '[deleted]';
    comment.author = null; // anonymize
    await comment.save();
    
    res.json({ message: 'Comment deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// --- EVENTS ---

// Get all events
router.get('/events', async (req, res) => {
  try {
    const Event = require('../models/Event');
    const events = await Event.find().sort({ createdAt: -1 });
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create event
router.post('/events', protect, async (req, res) => {
  try {
    const { title, time, icon } = req.body;
    
    if (!['System Root', 'Admin', 'SuperAdmin', 'Moderator'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Not authorized to create events' });
    }

    const Event = require('../models/Event');
    const event = await Event.create({
      title,
      time,
      icon,
      creator: req.user._id
    });
    res.status(201).json(event);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
