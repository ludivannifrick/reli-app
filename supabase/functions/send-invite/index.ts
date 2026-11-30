// send-invite: sends a Reli invitation by email, or cancels a pending one.
//
// POST { "email": "friend@example.com" }            -> { ok, invite_id }
// POST { "action": "cancel", "invite_id": "<uuid>" } -> { ok }
//
// The 3-invite limit and every other rule live in the database
// (reserve_invite / cancel_invite in schema.sql). This function only holds
// the service key that Supabase needs to create the invited auth user.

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

function reason(message: string) {
  return message.startsWith("Reli: ") ? message.slice(6) : message;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply({ error: "method not allowed" }, 405);

  const url = Deno.env.get("SUPABASE_URL")!;
  const asUser = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
    auth: { persistSession: false },
  });
  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false },
  });

  const { data: { user } } = await asUser.auth.getUser();
  if (!user) return reply({ error: "not signed in" }, 401);

  const body = await req.json().catch(() => ({}));

  if (body.action === "cancel") {
    const { data: inviteeId, error } = await admin.rpc("cancel_invite", {
      p_invite: body.invite_id,
      p_user: user.id,
    });
    if (error) return reply({ error: reason(error.message) }, 400);
    // The unconfirmed account goes too, so the emailed link stops working.
    if (inviteeId) await admin.auth.admin.deleteUser(inviteeId);
    return reply({ ok: true });
  }

  const email = String(body.email ?? "").trim().toLowerCase();
  const { data: inviteId, error } = await asUser.rpc("reserve_invite", { p_email: email });
  if (error) return reply({ error: reason(error.message) }, 400);

  const { data: invite } = await admin
    .from("invites").select("invitee_id").eq("id", inviteId).single();
  const isResend = Boolean(invite?.invitee_id);

  // Creates the auth user (the database trigger checks the invite) and emails
  // the link. Opening it confirms the account and makes both users friends.
  const { error: mailError } = await admin.auth.admin.inviteUserByEmail(email, {
    data: { invite_id: inviteId },
  });
  if (mailError) {
    if (!isResend) await admin.rpc("cancel_invite", { p_invite: inviteId, p_user: user.id });
    return reply({ error: mailError.message }, 502);
  }
  return reply({ ok: true, invite_id: inviteId });
});
