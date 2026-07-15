import Post from './post.model.js';
import Comment from './comment.model.js';
import AppError from '../../utils/AppError.js';
import { uploadToCloudinary } from '../../config/cloudinary.js';
import { createNotification } from '../notifications/notifications.service.js';

const AUTHOR_FIELDS = 'name profilePhoto headline';

const findPostOr404 = async (postId) => {
  const post = await Post.findById(postId);
  if (!post) throw new AppError('Post not found', 404);
  return post;
};

const assertOwner = (post, userId) => {
  if (String(post.author) !== String(userId)) {
    throw new AppError('You are not authorized to manage this post', 403);
  }
};

// Viewer-specific isLiked + likesCount; strip the raw likes array before sending to the client.
const decoratePost = (post, userId) => {
  const { likes = [], ...rest } = post;
  return {
    ...rest,
    likesCount: likes.length,
    isLiked: likes.some((id) => String(id) === String(userId)),
  };
};

export const getFeed = async (userId, { page = 1, limit = 10 } = {}) => {
  const safeLimit = Math.min(Number(limit) || 10, 50);
  const safePage = Math.max(Number(page) || 1, 1);
  const skip = (safePage - 1) * safeLimit;

  const [posts, total] = await Promise.all([
    Post.find()
      .populate('author', AUTHOR_FIELDS)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(safeLimit)
      .lean(),
    Post.countDocuments(),
  ]);

  return {
    posts: posts.map((post) => decoratePost(post, userId)),
    page: safePage,
    hasMore: skip + posts.length < total,
    total,
  };
};

export const getUserPosts = async (targetUserId, viewerId) => {
  const posts = await Post.find({ author: targetUserId })
    .populate('author', AUTHOR_FIELDS)
    .sort({ createdAt: -1 })
    .lean();

  return posts.map((post) => decoratePost(post, viewerId));
};

export const getPostById = async (postId, userId) => {
  const post = await Post.findById(postId).populate('author', AUTHOR_FIELDS).lean();
  if (!post) throw new AppError('Post not found', 404);
  return decoratePost(post, userId);
};

export const createPost = async (userId, { content = '', imageBuffer } = {}) => {
  let image = '';
  if (imageBuffer) {
    const result = await uploadToCloudinary(imageBuffer, { folder: 'linkedin-replica/posts' });
    image = result.secure_url;
  }

  const post = await Post.create({
    author: userId,
    content: content.trim(),
    image,
  });

  return decoratePost(
    await Post.findById(post._id).populate('author', AUTHOR_FIELDS).lean(),
    userId
  );
};

export const updatePost = async (postId, userId, content) => {
  const post = await findPostOr404(postId);
  assertOwner(post, userId);

  post.content = content.trim();
  await post.save();

  return decoratePost(
    await Post.findById(post._id).populate('author', AUTHOR_FIELDS).lean(),
    userId
  );
};

export const deletePost = async (postId, userId) => {
  const post = await findPostOr404(postId);
  assertOwner(post, userId);

  await Comment.deleteMany({ post: postId });
  await post.deleteOne();

  return { id: postId };
};

export const toggleLike = async (postId, userId) => {
  const post = await findPostOr404(postId);

  const alreadyLiked = post.likes.some((id) => String(id) === String(userId));
  if (alreadyLiked) {
    post.likes.pull(userId);
  } else {
    post.likes.push(userId);
  }
  await post.save();

  if (!alreadyLiked) {
    await createNotification(post.author, userId, 'post_like', null, null, post._id);
  }

  return { liked: !alreadyLiked, likesCount: post.likes.length };
};

export const getComments = async (postId) => {
  await findPostOr404(postId);

  return Comment.find({ post: postId })
    .populate('author', AUTHOR_FIELDS)
    .sort({ createdAt: -1 })
    .lean();
};

export const addComment = async (postId, userId, content) => {
  const post = await findPostOr404(postId);

  const comment = await Comment.create({
    post: postId,
    author: userId,
    content: content.trim(),
  });

  post.commentsCount += 1;
  await post.save();

  await createNotification(post.author, userId, 'post_comment', null, null, post._id);

  return Comment.findById(comment._id).populate('author', AUTHOR_FIELDS).lean();
};

export const deleteComment = async (postId, commentId, userId) => {
  const post = await findPostOr404(postId);
  const comment = await Comment.findOne({ _id: commentId, post: postId });
  if (!comment) throw new AppError('Comment not found', 404);

  const isCommentAuthor = String(comment.author) === String(userId);
  const isPostAuthor = String(post.author) === String(userId);
  if (!isCommentAuthor && !isPostAuthor) {
    throw new AppError('You are not authorized to delete this comment', 403);
  }

  await comment.deleteOne();
  post.commentsCount = Math.max(0, post.commentsCount - 1);
  await post.save();

  return { id: commentId, commentsCount: post.commentsCount };
};
