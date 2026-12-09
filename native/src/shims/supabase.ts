/**
 * The phone version of src/integrations/supabase/client.ts. Same project, same
 * public key; the sign-in is kept on the phone (localStorage, saved in SQLite)
 * and refreshed while the app is open.
 */
import { createClient } from "@supabase/supabase-js";
import { AppState, Platform } from "react-native";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "@/integrations/supabase/config";

export { SUPABASE_ANON_KEY, SUPABASE_URL };

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: localStorage,
    persistSession: true,
    autoRefreshToken: true,
    // No web address to read a sign-in from: the phone app signs in with a code.
    detectSessionInUrl: false,
  },
});

// Keep the sign-in fresh only while the app is on screen.
if (Platform.OS !== "web") {
  AppState.addEventListener("change", (state) => {
    if (state === "active") void supabase.auth.startAutoRefresh();
    else void supabase.auth.stopAutoRefresh();
  });
}
