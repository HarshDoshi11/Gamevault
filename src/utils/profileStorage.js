import { supabase } from '../lib/supabase';

const LOCAL_PROFILE_KEY = 'vault_profile';

export function getInitials(name) {
  const s = (name || 'G').trim();
  if (!s) return 'G';
  const parts = s.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase().slice(0, 2);
  return s.slice(0, 2).toUpperCase();
}

/* ── Local fallback ── */
function getLocalProfile(userId) {
  try {
    const raw = localStorage.getItem(`${LOCAL_PROFILE_KEY}_${userId}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function setLocalProfile(userId, profile) {
  try {
    localStorage.setItem(`${LOCAL_PROFILE_KEY}_${userId}`, JSON.stringify(profile));
  } catch { /* quota exceeded etc */ }
}

/* ── Load profile from Supabase → fallback to localStorage ── */
export async function loadProfile(userId) {
  // Try Supabase first
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();

  if (error) {
    console.warn('[profileStorage] loadProfile error:', error.message);
  }

  if (data && data.username) {
    // Save to local as backup
    setLocalProfile(userId, data);
    return data;
  }

  // Try creating the profile row if it doesn't exist
  if (error?.code === 'PGRST116') {
    console.log('[profileStorage] Profile not found, creating one...');
    const localFallback = getLocalProfile(userId);
    const username = localFallback?.username || 'Gamer';
    const { data: created, error: createErr } = await supabase
      .from('profiles')
      .insert({ id: userId, username, avatar_url: localFallback?.avatar_url || null })
      .select()
      .single();

    if (createErr) {
      console.warn('[profileStorage] Failed to create profile:', createErr.message);
    }

    if (created) {
      setLocalProfile(userId, created);
      return created;
    }
  }

  // Fallback to localStorage
  const local = getLocalProfile(userId);
  if (local) {
    console.log('[profileStorage] Using localStorage fallback');
    return local;
  }

  return { username: 'Gamer', avatar_url: null };
}

/* ── Update username ── */
export async function updateProfileUsername(userId, username) {
  // Always save locally first (instant persistence)
  const local = getLocalProfile(userId) || {};
  setLocalProfile(userId, { ...local, username });

  // Then try Supabase
  const { error } = await supabase
    .from('profiles')
    .update({ username })
    .eq('id', userId);

  if (error) {
    console.error('[profileStorage] updateProfileUsername error:', error.message);

    // Try upsert if update fails (row may not exist)
    const { error: upsertErr } = await supabase
      .from('profiles')
      .upsert({ id: userId, username }, { onConflict: 'id' });

    if (upsertErr) {
      console.error('[profileStorage] upsert also failed:', upsertErr.message);
    }
  }

  return { error };
}

/* ── Upload avatar ── */
export async function uploadAvatar(userId, file) {
  const filePath = `${userId}/avatar.jpg`;

  // Upload to storage
  const { error: uploadErr } = await supabase.storage
    .from('avatars')
    .upload(filePath, file, { upsert: true });

  if (uploadErr) {
    console.error('[profileStorage] uploadAvatar storage error:', uploadErr.message);

    // Fallback: convert to base64 data URL and store locally
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const dataUrl = reader.result;
        const local = getLocalProfile(userId) || {};
        setLocalProfile(userId, { ...local, avatar_url: dataUrl });
        resolve({ error: null, url: dataUrl });
      };
      reader.onerror = () => resolve({ error: uploadErr, url: null });
      reader.readAsDataURL(file);
    });
  }

  const { data } = supabase.storage
    .from('avatars')
    .getPublicUrl(filePath);

  const publicUrl = data?.publicUrl || null;

  // Save URL to profile
  if (publicUrl) {
    const { error: updateErr } = await supabase
      .from('profiles')
      .update({ avatar_url: publicUrl })
      .eq('id', userId);

    if (updateErr) {
      console.error('[profileStorage] Failed to save avatar URL to profile:', updateErr.message);
    }

    // Also save locally
    const local = getLocalProfile(userId) || {};
    setLocalProfile(userId, { ...local, avatar_url: publicUrl });
  }

  return { error: null, url: publicUrl };
}
