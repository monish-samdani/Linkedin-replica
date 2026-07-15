import { useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { getInitials } from '../utils';
import CreatePostModal from './CreatePostModal';

export default function CreatePostBox({ onCreated }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="card flex items-center gap-3 p-4">
        {user?.profilePhoto ? (
          <img src={user.profilePhoto} alt="" className="avatar h-12 w-12" />
        ) : (
          <div className="avatar flex h-12 w-12 items-center justify-center bg-brand-500 text-sm font-bold text-white">
            {getInitials(user?.name)}
          </div>
        )}
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex-1 rounded-full border border-gray-300 bg-gray-50 px-4 py-2.5 text-left text-sm text-gray-500 transition hover:bg-gray-100"
        >
          Start a post
        </button>
      </div>

      {open && (
        <CreatePostModal
          onClose={() => setOpen(false)}
          onCreated={(post) => {
            onCreated?.(post);
            setOpen(false);
          }}
        />
      )}
    </>
  );
}
