import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";

// Publishable keys are designed for client apps. RLS is the security boundary.
// Never place a Supabase secret/service_role key or an AI provider key here.
const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL ?? "https://dauaalkvrooyystkzrec.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "sb_publishable_BuI0TCi3bjRjtSbNVD3DJw_haKufmB2";

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
