import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../../context/AuthContext';
import * as postsApi from '../../../api/posts';
import { formatPostedTime, getInitials, MAX_COMMENT_LENGTH } from '../utils';

export default function CommentSection({ postId, postAuthorId, onCountChange }) {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchComments = useCallback(async () => {
    setLoading(true);
    try {
      const list = await postsApi.getComments(postId);
      setComments(list || []);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load comments');
    } finally {
      setLoading(false);
    }
  }, [postId]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  const handleAdd = async (e) => {
    e.preventDefault();
    const content = text.trim();
    if (!content || submitting) return;
    setSubmitting(true);
    try {
      const comment = await postsApi.addComment(postId, content);
      setComments((prev) => [comment, ...prev]);
      setText('');
      onCountChange?.(1);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add comment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId) => {
    try {
      const result = await postsApi.deleteComment(postId, commentId);
      setComments((prev) => prev.filter((c) => c._id !== commentId));
      onCountChange?.(-1, result.commentsCount);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete comment');
    }
  };

  return (
    <div className="mt-3 border-t border-gray-100 pt-3">
      <form onSubmit={handleAdd} className="flex items-start gap-2">
        {user?.profilePhoto ? (
          <img src={user.profilePhoto} alt="" className="avatar h-8 w-8" />
        ) : (
          <div className="avatar flex h-8 w-8 items-center justify-center bg-brand-500 text-[10px] font-bold text-white">
            {getInitials(user?.name)}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={MAX_COMMENT_LENGTH}
            placeholder="Add a comment..."
            className="input py-2"
          />
          {text.trim() && (
            <div className="mt-2 flex items-center justify-between">
              <span className="text-xs text-gray-400">
                {text.length}/{MAX_COMMENT_LENGTH}
              </span>
              <button type="submit" className="btn-primary px-4 py-1.5 text-xs" disabled={submitting}>
                {submitting ? 'Posting...' : 'Comment'}
              </button>
            </div>
          )}
        </div>
      </form>

      {loading ? (
        <p className="mt-3 text-sm text-gray-500">Loading comments…</p>
      ) : comments.length === 0 ? (
        <p className="mt-3 text-sm text-gray-500">No comments yet. Be the first to comment.</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {comments.map((comment) => {
            const canDelete =
              String(comment.author?._id) === String(user?._id) ||
              String(postAuthorId) === String(user?._id);
            return (
              <li key={comment._id} className="flex gap-2">
                <Link to={`/in/${comment.author?._id}`} className="shrink-0">
                  {comment.author?.profilePhoto ? (
                    <img src={comment.author.profilePhoto} alt="" className="avatar h-8 w-8" />
                  ) : (
                    <div className="avatar flex h-8 w-8 items-center justify-center bg-brand-500 text-[10px] font-bold text-white">
                      {getInitials(comment.author?.name)}
                    </div>
                  )}
                </Link>
                <div className="min-w-0 flex-1 rounded-lg bg-gray-50 px-3 py-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link
                        to={`/in/${comment.author?._id}`}
                        className="text-sm font-semibold text-gray-900 hover:underline"
                      >
                        {comment.author?.name}
                      </Link>
                      <span className="ml-2 text-xs text-gray-400">{formatPostedTime(comment.createdAt)}</span>
                      <p className="mt-0.5 whitespace-pre-wrap text-sm text-gray-700">{comment.content}</p>
                    </div>
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => handleDelete(comment._id)}
                        className="shrink-0 text-xs font-semibold text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
