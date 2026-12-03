(function () {
  "use strict";

  const config = window.SUPER_CBT_CONFIG;
  if (!config || !window.supabase) {
    window.SuperCBTAuth = null;
    return;
  }

  const client = window.supabase.createClient(
    config.supabaseUrl,
    config.supabasePublishableKey
  );

  async function signIn(email, password) {
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error) throw error;

    const { data: profile, error: profileError } = await client
      .from("profiles")
      .select("id, full_name, role, status")
      .eq("id", data.user.id)
      .maybeSingle();
    if (profileError) throw profileError;

    return { user: data.user, profile };
  }

  async function restoreSession() {
    const { data, error } = await client.auth.getSession();
    if (error) throw error;
    if (!data.session) return null;

    const { data: profile, error: profileError } = await client
      .from("profiles")
      .select("id, full_name, role, status")
      .eq("id", data.session.user.id)
      .maybeSingle();
    if (profileError) throw profileError;

    return {
      user: data.session.user,
      profile
    };
  }

  window.SuperCBTAuth = {
    client,
    signIn,
    restoreSession,
    signOut: () => client.auth.signOut()
  };
})();
