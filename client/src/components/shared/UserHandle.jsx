export default function UserHandle({ username, className = '' }) {
  if (!username) return null;
  return <p className={`truncate text-xs text-gray-400 ${className}`.trim()}>@{username}</p>;
}
