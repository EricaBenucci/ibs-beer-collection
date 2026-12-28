// config.js
const SUPABASE_URL = 'https://oxvfxlsgwezcauyboksg.supabase.co';
const SUPABASE_KEY = 'sb_publishable_oBTbkEyq0ratwdIcRxxQDw_BZVQjYdw'; // mai la Secret key

if (window.supabase && !window.supabaseClient) {
  window.supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
}
