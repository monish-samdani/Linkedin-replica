import asyncHandler from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import AppError from '../../utils/AppError.js';
import {
  getFeed,
  getUserPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
  toggleLike,
  getComments,
  addComment,
  deleteComment,
} from './posts.service.js';

export const getFeedController = asyncHandler(async (req, res) => {
  const data = await getFeed(req.user._id, req.query);
  return sendSuccess(res, { message: 'Feed fetched', data });
});

export const getUserPostsController = asyncHandler(async (req, res) => {
  const posts = await getUserPosts(req.params.userId, req.user._id);
  return sendSuccess(res, { message: 'User posts fetched', data: { posts } });
});

export const createPostController = asyncHandler(async (req, res) => {
  const content = (req.body.content || '').trim();
  const hasImage = Boolean(req.file?.buffer);
  if (!content && !hasImage) {
    throw new AppError('Post must have content or an image', 400);
  }

  const post = await createPost(req.user._id, {
    content,
    imageBuffer: hasImage ? req.file.buffer : undefined,
  });
  return sendSuccess(res, { message: 'Post created', data: { post }, statusCode: 201 });
});

export const getPostByIdController = asyncHandler(async (req, res) => {
  const post = await getPostById(req.params.id, req.user._id);
  return sendSuccess(res, { message: 'Post fetched', data: { post } });
});

export const updatePostController = asyncHandler(async (req, res) => {
  const post = await updatePost(req.params.id, req.user._id, req.body.content);
  return sendSuccess(res, { message: 'Post updated', data: { post } });
});

export const deletePostController = asyncHandler(async (req, res) => {
  const result = await deletePost(req.params.id, req.user._id);
  return sendSuccess(res, { message: 'Post deleted', data: result });
});

export const toggleLikeController = asyncHandler(async (req, res) => {
  const result = await toggleLike(req.params.id, req.user._id);
  return sendSuccess(res, { message: 'Like toggled', data: result });
});

export const getCommentsController = asyncHandler(async (req, res) => {
  const comments = await getComments(req.params.id);
  return sendSuccess(res, { message: 'Comments fetched', data: { comments } });
});

export const addCommentController = asyncHandler(async (req, res) => {
  const comment = await addComment(req.params.id, req.user._id, req.body.content);
  return sendSuccess(res, { message: 'Comment added', data: { comment }, statusCode: 201 });
});

export const deleteCommentController = asyncHandler(async (req, res) => {
  const result = await deleteComment(req.params.id, req.params.commentId, req.user._id);
  return sendSuccess(res, { message: 'Comment deleted', data: result });
});
