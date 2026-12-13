// redeem-invite: creates the account of someone who opened an invite link.
//
// POST { token, email, password, name, username } -> { ok: true }
//
// Called before the person has an account, so deploy it with "Verify JWT" off.
// The database trigger (handle_new_user) checks the token again, marks the
// invite as used and makes inviter and invitee friends. No email is sent.

import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function reply(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply({ error: "method not allowed" }, 405);

  const body = await req.json().catch(() => ({}));
  const token = String(body.token ?? "").trim();
  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");
  const name = String(body.name ?? "").trim().slice(0, 40);
  const username = String(body.username ?? "").trim().toLowerCase();

  if (!/^[0-9a-f]{32}$/.test(token)) return reply({ error: "invalid_invite" }, 400);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return reply({ error: "invalid_email" }, 400);
  if (password.length < 8) return reply({ error: "weak_password" }, 400);
  if (!/^[a-z0-9_]{3,20}$/.test(username)) return reply({ error: "invalid_username" }, 400);
  if (!name) return reply({ error: "missing_name" }, 400);

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false },
  });

  const { data: invite } = await admin
    .from("invites").select("status, expires_at").eq("token", token).maybeSingle();
  if (!invite || invite.status !== "pending" || new Date(invite.expires_at) <= new Date()) {
    return reply({ error: "invalid_invite" }, 400);
  }
  const { data: taken } = await admin
    .from("profiles").select("id").eq("username", username).maybeSingle();
  if (taken) return reply({ error: "username_taken" }, 400);

  const { data: created, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { invite_token: token },
  });
  if (error || !created.user) {
    const msg = error?.message ?? "";
    if (/already|registered|exists/i.test(msg)) return reply({ error: "email_taken" }, 400);
    if (/invitation required/i.test(msg)) return reply({ error: "invalid_invite" }, 400);
    return reply({ error: msg || "create_failed" }, 500);
  }

  const { error: profileError } = await admin
    .from("profiles").update({ name, username }).eq("id", created.user.id);
  if (profileError) return reply({ error: profileError.message }, 500);

  return reply({ ok: true });
});
