// Achievements: worked out from what each person marked, nothing extra is stored on the server.
// Each badge has five levels; country stamps come from where the titles were made (TMDB origin_country).
(function () {
  'use strict';

  var STAMP_AT = 5; // titles from the same country for its stamp

  // icon: Lucide icon name (drawn in app.js). count(stats) gives the number the levels are measured on.
  var BADGES = [
    { id: 'watched', icon: 'tv', levels: [5, 25, 50, 100, 250], count: function (s) { return s.watched; } },
    { id: 'episodes', icon: 'flame', levels: [25, 100, 300, 750, 1500], count: function (s) { return s.episodes; } },
    { id: 'rated', icon: 'message-quote', levels: [5, 20, 50, 100, 200], count: function (s) { return s.rated; } },
    { id: 'recs', icon: 'send', levels: [3, 10, 25, 50, 100], count: function (s) { return s.recs; } },
    { id: 'countries', icon: 'stamp', levels: [3, 5, 10, 20, 35], count: function (s) { return s.countries; } }
  ];

  // Episodes seen in a series: every season up to the one it was finished at when it is
  // marked as seen, otherwise the full seasons before the current one plus the episodes before it.
  function episodesSeen(entry, seasons) {
    seasons = seasons || {};
    var all = 0, before = 0;
    Object.keys(seasons).forEach(function (n) {
      if (!entry.season || +n <= entry.season) all += seasons[n] || 0;
      if (+n < (entry.season || 1)) before += seasons[n] || 0;
    });
    if (entry.status === 'watched') return all;
    if (entry.status !== 'watching' && entry.status !== 'dropped') return 0;
    return before + Math.max(0, (entry.episode || 1) - 1);
  }

  // entries: my rows of `entries`; titles: "tv:123" -> row of `titles`; recsSent: how many I recommended.
  function stats(entries, titles, recsSent) {
    var s = { watched: 0, episodes: 0, rated: 0, recs: recsSent || 0, countries: 0, byCountry: {} };
    entries.forEach(function (e) {
      var row = titles[e.media_type + ':' + e.tmdb_id] || {};
      if (e.status === 'watched') {
        s.watched += 1;
        (row.origin_country || []).forEach(function (c) { s.byCountry[c] = (s.byCountry[c] || 0) + 1; });
      }
      if (e.media_type === 'tv') s.episodes += episodesSeen(e, row.seasons);
      if (e.rating || e.verdict) s.rated += 1;
    });
    s.countries = Object.keys(s.byCountry).length;
    return s;
  }

  // -> { badges: [{ id, icon, level 0-5, count, next (null at the top) }], stamps: [{ country, count }] }
  function compute(entries, titles, recsSent) {
    var s = stats(entries, titles, recsSent);
    var badges = BADGES.map(function (b) {
      var n = b.count(s), level = 0;
      while (level < b.levels.length && n >= b.levels[level]) level += 1;
      return { id: b.id, icon: b.icon, level: level, count: n, prev: level ? b.levels[level - 1] : 0, next: b.levels[level] || null };
    });
    var stamps = Object.keys(s.byCountry)
      .filter(function (c) { return s.byCountry[c] >= STAMP_AT; })
      .map(function (c) { return { country: c, count: s.byCountry[c] }; })
      .sort(function (a, b) { return b.count - a.count; });
    return { badges: badges, stamps: stamps };
  }

  // What is new in `now` compared with `before` (both from compute): [{ badge } | { stamp }].
  function gained(before, now) {
    var out = [];
    now.badges.forEach(function (b, i) {
      if (b.level > ((before.badges[i] || {}).level || 0)) out.push({ badge: b });
    });
    var had = {};
    before.stamps.forEach(function (st) { had[st.country] = 1; });
    now.stamps.forEach(function (st) { if (!had[st.country]) out.push({ stamp: st }); });
    return out;
  }

  // Short form to remember what was already celebrated: { watched: 2, ..., stamps: ['ES'] }.
  function snapshot(r) {
    var o = { stamps: r.stamps.map(function (st) { return st.country; }) };
    r.badges.forEach(function (b) { o[b.id] = b.level; });
    return o;
  }
  function fromSnapshot(o) {
    return {
      badges: BADGES.map(function (b) { return { id: b.id, level: o[b.id] || 0 }; }),
      stamps: (o.stamps || []).map(function (c) { return { country: c }; })
    };
  }

  window.RELI_BADGES = {
    STAMP_AT: STAMP_AT, LEVELS: BADGES.length && BADGES[0].levels.length,
    compute: compute, gained: gained, snapshot: snapshot, fromSnapshot: fromSnapshot, episodesSeen: episodesSeen
  };
})();
