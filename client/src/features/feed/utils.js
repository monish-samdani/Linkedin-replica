export const MAX_POST_LENGTH = 3000;
export const MAX_COMMENT_LENGTH = 1000;

export function getInitials(name) {
  return (
    name
      ?.split(' ')
      .map((n) => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || '?'
  );
}

// Relative "posted" time: "now", "5m ago", "3h ago", "2d ago", "12 Jun".
export function formatPostedTime(value) {
  if (!value) return '';
  const diffMin = Math.floor((Date.now() - new Date(value)) / 60000);
  if (diffMin < 1) return 'now';
  if (diffMin < 60) return `${diffMin}m ago`;

  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;

  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 7) return `${diffDays}d ago`;

  return new Date(value).toLocaleDateString(undefined, { day: '2-digit', month: 'short' });
}
