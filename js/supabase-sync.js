// js/supabase-sync.js
// Richiede che `window.supabaseClient` sia già inizializzato con createClient(URL, ANON_KEY)

const PHOTOS_BUCKET = 'tastings-photos';

export async function getCurrentUser() {
  const { data, error } = await window.supabaseClient.auth.getUser();
  if (error) throw error;
  return data.user ?? null;
}

export async function uploadTastingPhoto(file) {
  const user = await getCurrentUser();
  if (!user) throw new Error('Devi essere autenticata per caricare una foto.');

  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
  const path = `${user.id}/${Date.now()}-${crypto.randomUUID()}.${ext}`;

  const { error: uploadError } = await window.supabaseClient.storage
    .from(PHOTOS_BUCKET)
    .upload(path, file, { cacheControl: '3600', upsert: false });

  if (uploadError) throw uploadError;

  const { data } = window.supabaseClient.storage
    .from(PHOTOS_BUCKET)
    .getPublicUrl(path);

  return { path, publicUrl: data.publicUrl };
}

export async function fetchBeerFriendsFeed() {
  const sb = window.supabaseClient;
  const [tastings, pubVisits, glasses, cards, scores] = await Promise.all([
    sb.from('tastings').select('*').order('created_at', { ascending: false }),
    sb.from('pub_visits').select('*').order('created_at', { ascending: false }),
    sb.from('glasses_unlocked').select('*').order('created_at', { ascending: false }),
    sb.from('unlocked_cards').select('*').order('created_at', { ascending: false }),
    sb.from('quiz_scores').select('*').order('completed_at', { ascending: false }),
  ]);

  for (const res of [tastings, pubVisits, glasses, cards, scores]) {
    if (res.error) throw res.error;
  }

  return {
    tastings: tastings.data ?? [],
    pubVisits: pubVisits.data ?? [],
    glasses: glasses.data ?? [],
    cards: cards.data ?? [],
    scores: scores.data ?? [],
  };
}

export async function upsertTasting(tastingPayload) {
  const user = await getCurrentUser();
  if (!user) throw new Error('Sessione non attiva.');

  const row = { ...tastingPayload, user_id: user.id };
  const { data, error } = await window.supabaseClient
    .from('tastings')
    .upsert(row, { onConflict: 'id' })
    .select()
    .single();

  if (error) throw error;
  return data;
}
