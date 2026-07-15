import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import * as postsApi from '../../../api/posts';
import { MAX_POST_LENGTH } from '../utils';

export default function CreatePostModal({ onClose, onCreated }) {
  const [content, setContent] = useState('');
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const canSubmit = Boolean(content.trim() || image);

  const handleImagePick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Only image files are allowed');
      return;
    }
    if (preview) URL.revokeObjectURL(preview);
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const clearImage = () => {
    if (preview) URL.revokeObjectURL(preview);
    setImage(null);
    setPreview('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit || submitting) return;
    setSubmitting(true);
    try {
      const post = await postsApi.createPost({ content: content.trim(), image: image || undefined });
      toast.success('Post published');
      onCreated?.(post);
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create post');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-0 backdrop-blur-sm sm:p-4">
      <div className="card h-full w-full max-w-lg overflow-y-auto p-6 sm:h-auto sm:max-h-[90vh]">
        <h2 className="font-display text-xl font-semibold">Create a post</h2>
        <form onSubmit={handleSubmit} className="mt-4">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={6}
            maxLength={MAX_POST_LENGTH}
            placeholder="What do you want to talk about?"
            className="input resize-none"
            autoFocus
          />
          <p className="mt-1 text-right text-xs text-gray-500">
            {content.length}/{MAX_POST_LENGTH}
          </p>

          {preview && (
            <div className="relative mt-3 overflow-hidden rounded-lg border border-gray-200">
              <img src={preview} alt="Preview" className="max-h-64 w-full object-cover" />
              <button
                type="button"
                onClick={clearImage}
                className="absolute right-2 top-2 rounded-full bg-black/60 px-2 py-0.5 text-xs font-semibold text-white hover:bg-black/80"
              >
                Remove
              </button>
            </div>
          )}

          <div className="mt-4 flex items-center justify-between gap-3">
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImagePick}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="btn-ghost border border-gray-300"
              >
                {image ? 'Change photo' : 'Add photo'}
              </button>
            </div>
            <div className="flex gap-3">
              <button type="button" onClick={onClose} className="btn-ghost">
                Cancel
              </button>
              <button type="submit" className="btn-primary" disabled={!canSubmit || submitting}>
                {submitting ? 'Posting...' : 'Post'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
