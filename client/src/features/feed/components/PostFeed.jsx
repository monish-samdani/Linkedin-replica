import { Newspaper } from 'lucide-react';
import PostCard from './PostCard';
import EmptyState from '../../../components/shared/EmptyState';

function PostCardSkeleton() {
  return (
    <div className="card p-4">
      <div className="flex gap-3">
        <div className="skeleton h-12 w-12 rounded-full" />
        <div className="flex-1 space-y-2">
          <div className="skeleton h-4 w-1/3" />
          <div className="skeleton h-3 w-1/2" />
        </div>
      </div>
      <div className="mt-4 space-y-2">
        <div className="skeleton h-3 w-full" />
        <div className="skeleton h-3 w-5/6" />
        <div className="skeleton h-3 w-2/3" />
      </div>
    </div>
  );
}

export default function PostFeed({ posts, loading, loadingMore, hasMore, loadMore, onUpdated, onDeleted }) {
  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <PostCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="card">
        <EmptyState
          icon={Newspaper}
          title="No posts yet"
          subtitle="Be the first to share something with your network"
        />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {posts.map((post) => (
        <PostCard key={post._id} post={post} onUpdated={onUpdated} onDeleted={onDeleted} />
      ))}

      {hasMore && (
        <div className="flex justify-center pt-2">
          <button type="button" onClick={loadMore} disabled={loadingMore} className="btn-ghost">
            {loadingMore ? 'Loading...' : 'Load more'}
          </button>
        </div>
      )}
    </div>
  );
}
