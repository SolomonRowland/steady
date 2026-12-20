// The Supabase project behind accounts and sync. Leave url and key blank and Steady runs on one device with no account.
// The publishable key is meant to be public; the access rules in supabase/schema.sql keep each person's data private.
window.STEADY_CLOUD={
  url:"https://mpjcrrurnwnbopmyyvlx.supabase.co",
  key:"sb_publishable_GHlZg54Mqk3X8daRfcxlyg_RamehHxq",
  // Web Push public key (VAPID). Public by design; its private half lives only in Supabase secrets.
  push:"BJeokVzCI0vzIig_R3c39Qs_G3DmaaMmBif7jD9dsgHi0JlOmQED9yV3oN6P_lJcSDo2xawJY4VujuyCJNYx54Q"
};
