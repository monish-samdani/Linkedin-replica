import MainLayout from '../components/layout/MainLayout';
import { Sparkles } from 'lucide-react';
import InProgressCard from '../components/shared/InProgressCard';
import ProfileCard from '../features/profile/components/ProfileCard';
import CreatePostBox from '../features/feed/components/CreatePostBox';
import PostFeed from '../features/feed/components/PostFeed';
import { usePosts } from '../features/feed/hooks/usePosts';

export default function FeedPage() {
  const { posts, loading, loadingMore, hasMore, loadMore, addPost, removePost, updatePostInList } = usePosts();

  return (
    <MainLayout>
      <div className="grid gap-4 py-6 lg:grid-cols-4">
        <aside className="hidden lg:block">
          <ProfileCard />
        </aside>
        <section className="space-y-3 lg:col-span-2">
          <CreatePostBox onCreated={addPost} />
          <PostFeed
            posts={posts}
            loading={loading}
            loadingMore={loadingMore}
            hasMore={hasMore}
            loadMore={loadMore}
            onUpdated={updatePostInList}
            onDeleted={removePost}
          />
        </section>
        <aside className="hidden lg:block">
          <InProgressCard
            icon={Sparkles}
            label="Coming soon"
            description="Personalized post recommendations are on the way."
          />
        </aside>
      </div>
    </MainLayout>
  );
}
