// Slugify a display name into a candidate username (lowercase, hyphens, a-z0-9 only).
export const slugifyName = (name) => {
  let slug = (name || '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');

  if (!slug) slug = 'user';

  if (!/^[a-z0-9]/.test(slug)) slug = `u${slug}`;
  if (!/[a-z0-9]$/.test(slug)) slug = `${slug}0`;

  while (slug.length < 3) slug += '0';
  slug = slug.slice(0, 30);

  if (!/[a-z0-9]$/.test(slug)) {
    slug = `${slug.slice(0, 29)}0`;
  }

  return slug;
};

// Pick a username from baseSlug, appending -2, -3, … until unused in DB and takenSet.
export const findUniqueUsername = async (baseSlug, User, takenSet = new Set()) => {
  const isAvailable = async (candidate) =>
    !takenSet.has(candidate) && !(await User.exists({ username: candidate }));

  let candidate = baseSlug.slice(0, 30);
  if (await isAvailable(candidate)) return candidate;

  let suffix = 2;
  while (true) {
    const suffixStr = `-${suffix}`;
    const trimmed = baseSlug.slice(0, Math.max(1, 30 - suffixStr.length));
    candidate = `${trimmed}${suffixStr}`;
    if (await isAvailable(candidate)) return candidate;
    suffix += 1;
  }
};
