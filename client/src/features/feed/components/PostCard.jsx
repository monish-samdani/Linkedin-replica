import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../../context/AuthContext';
import * as postsApi from '../../../api/posts';
import { formatPostedTime, getInitials, MAX_POST_LENGTH } from '../utils';
import CommentSection from './CommentSection';

function HeartIcon({ filled }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  );
}

function CommentIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}

export default function PostCard({ post, onUpdated, onDeleted }) {
  const { user } = useAuth();
  const menuRef = useRef(null);
  const isAuthor = String(post.author?._id) === String(user?._id);

  const [liked, setLiked] = useState(Boolean(post.isLiked));
  const [likesCount, setLikesCount] = useState(post.likesCount || 0);
  const [commentsCount, setCommentsCount] = useState(post.commentsCount || 0);
  const [liking, setLiking] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(post.content || '');
  const [savingEdit, setSavingEdit] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setLiked(Boolean(post.isLiked));
    setLikesCount(post.likesCount || 0);
    setCommentsCount(post.commentsCount || 0);
  }, [post.isLiked, post.likesCount, post.commentsCount]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  const handleLike = async () => {
    if (liking) return;
    setLiking(true);
    const previousLiked = liked;
    const previousCount = likesCount;
    setLiked(!previousLiked);
    setLikesCount(previousLiked ? Math.max(0, previousCount - 1) : previousCount + 1);
    try {
      const result = await postsApi.toggleLike(post._id);
      setLiked(result.liked);
      setLikesCount(result.likesCount);
      onUpdated?.(post._id, { isLiked: result.liked, likesCount: result.likesCount });
    } catch (error) {
      setLiked(previousLiked);
      setLikesCount(previousCount);
      toast.error(error.response?.data?.message || 'Failed to update like');
    } finally {
      setLiking(false);
    }
  };

  const handleSaveEdit = async () => {
    const content = editText.trim();
    if (!content) {
      toast.error('Post content cannot be empty');
      return;
    }
    setSavingEdit(true);
    try {
      const updated = await postsApi.updatePost(post._id, content);
      onUpdated?.(post._id, { content: updated.content });
      setEditing(false);
      toast.success('Post updated');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update post');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await postsApi.deletePost(post._id);
      onDeleted?.(post._id);
      toast.success('Post deleted');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete post');
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  const handleCommentCountChange = (delta, absolute) => {
    setCommentsCount((prev) => {
      const next = typeof absolute === 'number' ? absolute : Math.max(0, prev + delta);
      onUpdated?.(post._id, { commentsCount: next });
      return next;
    });
  };

  return (
    <article className="card p-4">
      <div className="flex items-start justify-between gap-3">
        <Link to={`/in/${post.author?._id}`} className="flex min-w-0 items-center gap-3">
          {post.author?.profilePhoto ? (
            <img src={post.author.profilePhoto} alt="" className="avatar h-12 w-12" />
          ) : (
            <div className="avatar flex h-12 w-12 items-center justify-center bg-brand-500 text-sm font-bold text-white">
              {getInitials(post.author?.name)}
            </div>
          )}
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-gray-900">{post.author?.name}</p>
            {post.author?.headline && (
              <p className="truncate text-xs text-gray-500">{post.author.headline}</p>
            )}
            <p className="text-xs text-gray-400">{formatPostedTime(post.createdAt)}</p>
          </div>
        </Link>

        {isAuthor && !editing && (
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label="Post options"
              className="rounded-full px-2 py-1 text-lg text-gray-500 transition hover:bg-gray-100"
            >
              ⋯
            </button>
            {menuOpen && (
              <div className="card absolute right-0 top-full z-10 w-36 overflow-hidden py-1 text-sm">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setEditText(post.content || '');
                    setEditing(true);
                  }}
                  className="block w-full px-4 py-2 text-left text-gray-700 transition hover:bg-gray-100"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setConfirmDelete(true);
                  }}
                  className="block w-full px-4 py-2 text-left font-medium text-red-600 transition hover:bg-gray-100"
                >
                  Delete
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {editing ? (
        <div className="mt-3">
          <textarea
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            rows={4}
            maxLength={MAX_POST_LENGTH}
            className="input resize-none"
          />
          <p className="mt-1 text-right text-xs text-gray-500">
            {editText.length}/{MAX_POST_LENGTH}
          </p>
          <div className="mt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(false)} className="btn-ghost">
              Cancel
            </button>
            <button type="button" onClick={handleSaveEdit} disabled={savingEdit} className="btn-primary">
              {savingEdit ? 'Saving...' : 'Save'}
            </button>
          </div>
        </div>
      ) : (
        <>
          {post.content && (
            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-gray-800">{post.content}</p>
          )}
          {post.image && (
            <div className="mt-3 overflow-hidden rounded-lg border border-gray-200">
              <img src={post.image} alt="" className="max-h-[480px] w-full object-cover" />
            </div>
          )}
        </>
      )}

      {(likesCount > 0 || commentsCount > 0) && (
        <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
          <span>{likesCount > 0 ? `${likesCount} like${likesCount === 1 ? '' : 's'}` : ''}</span>
          <button
            type="button"
            onClick={() => setShowComments(true)}
            className="hover:underline"
          >
            {commentsCount > 0 ? `${commentsCount} comment${commentsCount === 1 ? '' : 's'}` : ''}
          </button>
        </div>
      )}

      <div className="mt-2 flex border-t border-gray-100 pt-1">
        <button
          type="button"
          onClick={handleLike}
          className={`flex flex-1 items-center justify-center gap-2 rounded-md py-2 text-sm font-semibold transition hover:bg-gray-50 ${
            liked ? 'text-red-500' : 'text-gray-600'
          }`}
        >
          <HeartIcon filled={liked} />
          Like
        </button>
        <button
          type="button"
          onClick={() => setShowComments((open) => !open)}
          className="flex flex-1 items-center justify-center gap-2 rounded-md py-2 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
        >
          <CommentIcon />
          Comment
        </button>
      </div>

      {showComments && (
        <CommentSection
          postId={post._id}
          postAuthorId={post.author?._id}
          onCountChange={handleCommentCountChange}
        />
      )}

      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div className="card w-full max-w-sm p-6">
            <h3 className="font-display text-lg font-semibold">Delete post?</h3>
            <p className="mt-2 text-sm text-gray-600">This cannot be undone.</p>
            <div className="mt-4 flex justify-end gap-3">
              <button type="button" onClick={() => setConfirmDelete(false)} className="btn-ghost" disabled={deleting}>
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="rounded-full bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}
