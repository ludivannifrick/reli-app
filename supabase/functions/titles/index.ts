// titles: searches TMDB and keeps the shared `titles` cache up to date.
//
// POST { "action": "search", "query": "severance", "language": "de" } -> { results: [...] }
//   TMDB matches titles in any language; results come back in the one asked for (es, en or de).
// POST { "action": "get", "media_type": "tv", "tmdb_id": 95396 } -> { title }
//   Shows carry the seasons already out and `air`: when the latest came out and what comes next.
// POST { "action": "suggest", "seeds": [{ "media_type": "tv", "tmdb_id": 95396 }], "language": "es" }
//   -> { results: [...] } from TMDB recommendations for titles the user liked, most shared first.
// POST { "action": "info", "media_type": "movie", "tmdb_id": 603, "language": "en" }
//   -> { overview, cast, crew } in that language (English when there is no translation). Not cached.
//
// Secrets (Edge Functions > Secrets): TMDB_TOKEN (required), OMDB_KEY (optional,
// adds IMDb and Rotten Tomatoes scores). Keys never reach the browser.

import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const FRESH_DAYS = 7;
// Spanish is Latin American: TMDB rarely has es-AR titles and falls back to Spain's,
// while es-MX is the regional Latin American release name.
const LOCALES: Record<string, string> = { es: "es-MX", en: "en-US", de: "de-DE" };
// Cached titles older than this are fetched again (bumped when the stored fields change).
const CACHE_SINCE = "2026-12-15T00:00:00Z";

function reply(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });
}

async function tmdb(path: string, params: Record<string, string> = {}) {
  const url = new URL(`https://api.themoviedb.org/3${path}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${Deno.env.get("TMDB_TOKEN")}`, Accept: "application/json" },
  });
  if (!res.ok) throw new Error(`TMDB ${res.status}`);
  return res.json();
}

async function omdb(imdbId: string): Promise<Record<string, unknown>> {
  const key = Deno.env.get("OMDB_KEY");
  if (!key || !imdbId) return {};
  try {
    const res = await fetch(`https://www.omdbapi.com/?apikey=${key}&i=${imdbId}`);
    const d = await res.json();
    const rt = (d.Ratings ?? []).find((r: { Source: string }) => r.Source === "Rotten Tomatoes");
    const imdb = parseFloat(d.imdbRating);
    return {
      imdb_rating: Number.isFinite(imdb) ? imdb : null,
      rt_score: rt ? parseInt(rt.Value, 10) : null,
      ratings_fetched_at: new Date().toISOString(),
    };
  } catch {
    return {};
  }
}

// Search results and recommendations share this shape.
function slimResult(r: Record<string, string & number>, type: string, lang: string) {
  return {
    media_type: type,
    tmdb_id: r.id,
    [`title_${lang}`]: r.title ?? r.name,
    original_title: r.original_title ?? r.original_name,
    year: year(r.release_date ?? r.first_air_date),
    poster_path: r.poster_path ?? null,
    genre_ids: r.genre_ids ?? [],
  };
}

function year(date?: string) {
  const y = parseInt((date ?? "").slice(0, 4), 10);
  return Number.isFinite(y) ? y : null;
}

// Keeps only provider names per country: {"AR": {"flatrate": ["Netflix"], ...}}
function slimProviders(results: Record<string, Record<string, unknown>> = {}) {
  const out: Record<string, Record<string, string[]>> = {};
  for (const [country, info] of Object.entries(results)) {
    const entry: Record<string, string[]> = {};
    for (const kind of ["flatrate", "free", "ads", "rent", "buy"]) {
      const list = info[kind] as { provider_name: string }[] | undefined;
      if (list?.length) entry[kind] = list.map((p) => p.provider_name);
    }
    out[country] = entry;
  }
  return out;
}

// When the latest season came out, and what comes next: the next episode with its date,
// or a new season announced without a date yet.
// {"last": {"season": 5, "date": "2025-12-18"}, "next": {"season": 6, "episode": 1, "date": "2026-12-24"}}
type Season = { season_number: number; episode_count: number; air_date: string | null };
function airing(
  d: { status?: string; next_episode_to_air?: { season_number: number; episode_number: number; air_date: string | null } },
  listed: Season[],
  aired: Season[],
) {
  const latest = aired[aired.length - 1];
  const last = latest ? { season: latest.season_number, date: latest.air_date } : null;
  if (d.status === "Ended" || d.status === "Canceled") return { last, next: null };
  const ep = d.next_episode_to_air;
  if (ep && ep.season_number > 0) {
    return { last, next: { season: ep.season_number, episode: ep.episode_number, date: ep.air_date || null } };
  }
  const coming = listed.find((s) => s.season_number > (last?.season ?? 0));
  return { last, next: coming ? { season: coming.season_number, episode: 1, date: coming.air_date || null } : null };
}

async function fetchTitle(type: "tv" | "movie", id: number) {
  const d = await tmdb(`/${type}/${id}`, {
    language: "es-MX",
    append_to_response: "external_ids,watch/providers,translations",
  });
  // Translated titles; TMDB leaves them empty when they match the original.
  const translated = (lang: string) => {
    const tr = (d.translations?.translations ?? []).find(
      (t: { iso_639_1: string }) => t.iso_639_1 === lang,
    );
    return tr?.data?.title || tr?.data?.name || null;
  };
  // Argentine title first, then Latin American, then whatever TMDB gave for Spanish.
  const spanish = (country: string) => {
    const tr = (d.translations?.translations ?? []).find(
      (t: { iso_639_1: string; iso_3166_1: string }) => t.iso_639_1 === "es" && t.iso_3166_1 === country,
    );
    return tr?.data?.title || tr?.data?.name || null;
  };
  const imdbId = d.imdb_id ?? d.external_ids?.imdb_id ?? null;
  // Only seasons that already started: TMDB also lists announced ones with no episodes out.
  const today = new Date().toISOString().slice(0, 10);
  const listed: Season[] = type === "tv" ? (d.seasons ?? []).filter((s: Season) => s.season_number > 0) : [];
  const aired = listed.filter((s) => s.episode_count > 0 && s.air_date && s.air_date <= today);
  const seasons = type === "tv"
    ? Object.fromEntries(aired.map((s) => [s.season_number, s.episode_count]))
    : null;
  return {
    media_type: type,
    tmdb_id: id,
    title_es: spanish("AR") ?? spanish("MX") ?? d.title ?? d.name ?? null,
    title_en: translated("en"),
    title_de: translated("de"),
    original_title: d.original_title ?? d.original_name ?? null,
    year: year(d.release_date ?? d.first_air_date),
    poster_path: d.poster_path ?? null,
    genre_ids: (d.genres ?? []).map((g: { id: number }) => g.id),
    // Where it was made, for the country stamps. Older movie records only list production countries.
    origin_country: d.origin_country?.length
      ? d.origin_country
      : (d.production_countries ?? []).map((c: { iso_3166_1: string }) => c.iso_3166_1),
    seasons,
    air: type === "tv" ? airing(d, listed, aired) : null,
    imdb_id: imdbId,
    providers: slimProviders(d["watch/providers"]?.results),
    providers_fetched_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    ...(await omdb(imdbId)),
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply({ error: "method not allowed" }, 405);

  const url = Deno.env.get("SUPABASE_URL")!;
  const asUser = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
    auth: { persistSession: false },
  });
  const { data: { user } } = await asUser.auth.getUser();
  if (!user) return reply({ error: "not signed in" }, 401);
  if (!Deno.env.get("TMDB_TOKEN")) return reply({ error: "TMDB_TOKEN is not set" }, 500);

  const body = await req.json().catch(() => ({}));

  try {
    if (body.action === "search") {
      const query = String(body.query ?? "").trim().slice(0, 100);
      if (query.length < 2) return reply({ results: [] });
      const lang = LOCALES[body.language] ? body.language : "es";
      const d = await tmdb("/search/multi", { query, language: LOCALES[lang], include_adult: "false" });
      const results = (d.results ?? [])
        .filter((r: { media_type: string }) => r.media_type === "tv" || r.media_type === "movie")
        .slice(0, 15)
        .map((r: Record<string, string & number>) => slimResult(r, r.media_type, lang));
      return reply({ results });
    }

    if (body.action === "suggest") {
      const lang = LOCALES[body.language] ? body.language : "es";
      const seeds = (Array.isArray(body.seeds) ? body.seeds : [])
        .map((s: { media_type: string; tmdb_id: number }) => ({ type: s.media_type === "movie" ? "movie" : "tv", id: Number(s.tmdb_id) }))
        .filter((s: { id: number }) => Number.isInteger(s.id) && s.id > 0)
        .slice(0, 6);
      const pages = await Promise.all(seeds.map((s: { type: string; id: number }) =>
        tmdb(`/${s.type}/${s.id}/recommendations`, { language: LOCALES[lang] }).catch(() => ({ results: [] }))));
      // A title recommended from several liked ones ranks higher; ties keep TMDB's order.
      const found = new Map<string, { item: Record<string, unknown>; hits: number; rank: number }>();
      pages.forEach((page, i) => {
        (page.results ?? []).slice(0, 10).forEach((r: Record<string, string & number>, rank: number) => {
          const key = `${seeds[i].type}:${r.id}`;
          const prev = found.get(key);
          if (prev) { prev.hits += 1; prev.rank = Math.min(prev.rank, rank); return; }
          found.set(key, {
            item: { ...slimResult(r, seeds[i].type, lang), because: { media_type: seeds[i].type, tmdb_id: seeds[i].id } },
            hits: 1, rank,
          });
        });
      });
      const results = [...found.values()]
        .sort((a, b) => b.hits - a.hits || a.rank - b.rank)
        .slice(0, 30)
        .map((f) => f.item);
      return reply({ results });
    }

    if (body.action === "info") {
      const type = body.media_type === "movie" ? "movie" : "tv";
      const id = Number(body.tmdb_id);
      if (!Number.isInteger(id) || id <= 0) return reply({ error: "bad tmdb_id" }, 400);
      const lang = LOCALES[body.language] ? body.language : "es";
      const d = await tmdb(`/${type}/${id}`, { language: LOCALES[lang], append_to_response: "credits" });
      let overview = d.overview || "";
      if (!overview && lang !== "en") overview = (await tmdb(`/${type}/${id}`, { language: "en-US" })).overview || "";
      const names = (list: { name: string }[] = []) => list.map((p) => p.name);
      const crew = type === "tv"
        ? names(d.created_by)
        : names((d.credits?.crew ?? []).filter((c: { job: string }) => c.job === "Director"));
      return reply({
        overview,
        cast: names((d.credits?.cast ?? []).slice(0, 6)),
        crew: [...new Set(crew)].slice(0, 3),
      });
    }

    if (body.action === "get") {
      const type = body.media_type === "movie" ? "movie" : "tv";
      const id = Number(body.tmdb_id);
      if (!Number.isInteger(id) || id <= 0) return reply({ error: "bad tmdb_id" }, 400);

      const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
        auth: { persistSession: false },
      });
      const { data: cached } = await admin
        .from("titles").select("*").eq("media_type", type).eq("tmdb_id", id).maybeSingle();
      const age = cached ? Date.now() - new Date(cached.updated_at).getTime() : Infinity;
      // Titles cached before OMDB_KEY was set have no scores yet: fetch them again.
      const missingScores = Boolean(Deno.env.get("OMDB_KEY")) && !cached?.ratings_fetched_at;
      const outdated = cached && (new Date(cached.updated_at).getTime() < Date.parse(CACHE_SINCE) || cached.origin_country == null);
      // A show whose next episode or season already came out is fetched again right away.
      const next = cached?.air?.next;
      const aired = next?.date && next.date <= new Date().toISOString().slice(0, 10);
      if (cached && age < FRESH_DAYS * 86400e3 && !missingScores && !outdated && !aired) return reply({ title: cached });

      const fresh = await fetchTitle(type, id);
      const { data, error } = await admin.from("titles").upsert(fresh).select().single();
      if (error) throw error;
      return reply({ title: data });
    }

    return reply({ error: "unknown action" }, 400);
  } catch (e) {
    return reply({ error: (e as Error).message }, 502);
  }
});
