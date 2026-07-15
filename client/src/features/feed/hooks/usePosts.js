import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import * as postsApi from '../../../api/posts';

// Drives the home feed: pagination ("load more") + local mutation helpers for optimistic UI.
export function usePosts() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [page, setPage] = useState(1);

  const fetchPage = useCallback(async (pageNum, { append = false } = {}) => {
    if (append) setLoadingMore(true);
    else setLoading(true);

    try {
      const data = await postsApi.getFeed({ page: pageNum, limit: 10 });
      setPosts((prev) => (append ? [...prev, ...(data.posts || [])] : data.posts || []));
      setHasMore(Boolean(data.hasMore));
      setPage(pageNum);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load feed');
    } finally {
      if (append) setLoadingMore(false);
      else setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPage(1);
  }, [fetchPage]);

  const loadMore = useCallback(() => {
    if (loadingMore || !hasMore) return;
    fetchPage(page + 1, { append: true });
  }, [fetchPage, page, hasMore, loadingMore]);

  const addPost = useCallback((post) => {
    setPosts((prev) => [post, ...prev]);
  }, []);

  const removePost = useCallback((postId) => {
    setPosts((prev) => prev.filter((p) => p._id !== postId));
  }, []);

  const updatePostInList = useCallback((postId, patch) => {
    setPosts((prev) => prev.map((p) => (p._id === postId ? { ...p, ...patch } : p)));
  }, []);

  return {
    posts,
    loading,
    loadingMore,
    hasMore,
    loadMore,
    addPost,
    removePost,
    updatePostInList,
  };
}
