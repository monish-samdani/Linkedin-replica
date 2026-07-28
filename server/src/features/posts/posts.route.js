import { Router } from 'express';
import { body } from 'express-validator';
import validate from '../../middleware/validate.js';
import upload from '../../middleware/upload.js';
import { apiLimiter } from '../../middleware/rateLimiter.js';
import { protect } from '../auth/auth.middleware.js';
import {
  getFeedController,
  getUserPostsController,
  createPostController,
  getPostByIdController,
  updatePostController,
  deletePostController,
  toggleLikeController,
  getCommentsController,
  addCommentController,
  deleteCommentController,
} from './posts.controller.js';

const router = Router();

const createPostValidation = [
  body('content')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 3000 })
    .withMessage('Content cannot exceed 3000 characters'),
];

const updatePostValidation = [
  body('content')
    .trim()
    .notEmpty()
    .withMessage('Content is required')
    .isLength({ max: 3000 })
    .withMessage('Content cannot exceed 3000 characters'),
];

const commentValidation = [
  body('content')
    .trim()
    .notEmpty()
    .withMessage('Comment content is required')
    .isLength({ max: 1000 })
    .withMessage('Comment cannot exceed 1000 characters'),
];

// Static routes must precede the "/:id" param route so they are not shadowed.
router.get('/feed', protect, getFeedController);
router.get('/user/:userId', protect, getUserPostsController);
router.post('/', protect, apiLimiter, upload.single('image'), createPostValidation, validate, createPostController);

router.get('/:id', protect, getPostByIdController);
router.patch('/:id', protect, updatePostValidation, validate, updatePostController);
router.delete('/:id', protect, deletePostController);
router.patch('/:id/like', protect, apiLimiter, toggleLikeController);

router.get('/:id/comments', protect, getCommentsController);
router.post('/:id/comments', protect, apiLimiter, commentValidation, validate, addCommentController);
router.delete('/:id/comments/:commentId', protect, deleteCommentController);

export default router;
