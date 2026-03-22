export const VAULT_PROFILE_KEY = 'vault-profile';

const defaultProfile = {
  displayName: 'Gamer',
  tagline: 'Building my vault...',
  emojiAvatar: '',
};

export function readProfile() {
  try {
    const raw = localStorage.getItem(VAULT_PROFILE_KEY);
    if (!raw) return { ...defaultProfile };
    const p = JSON.parse(raw);
    return {
      displayName: typeof p.displayName === 'string' && p.displayName.trim() ? p.displayName.trim() : defaultProfile.displayName,
      tagline: typeof p.tagline === 'string' ? p.tagline : defaultProfile.tagline,
      emojiAvatar: typeof p.emojiAvatar === 'string' ? p.emojiAvatar : '',
    };
  } catch {
    return { ...defaultProfile };
  }
}

export function writeProfile(profile) {
  try {
    localStorage.setItem(VAULT_PROFILE_KEY, JSON.stringify(profile));
  } catch {
    /* ignore */
  }
}

export function getInitials(name) {
  const s = (name || 'G').trim();
  if (!s) return 'G';
  const parts = s.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase().slice(0, 2);
  return s.slice(0, 2).toUpperCase();
}
