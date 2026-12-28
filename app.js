(function () {
  'use strict';
  var D = window.RELI_DATA;
  var C = window.RELI_CONFIG;
  var I = window.RELI_I18N;
  var B = window.RELI_BADGES;
  var t = I.t;
  var IMG = 'https://image.tmdb.org/t/p/w342';
  var ART = 'assets/';

  // An invite link opens the app with ?i=<token>.
  var inviteToken = new URLSearchParams(location.search).get('i');
  function dropInviteFromUrl() {
    inviteToken = null;
    try { history.replaceState(null, '', location.pathname); } catch (e) { /* noop */ }
  }
  var sb = window.supabase.createClient(C.supabaseUrl, C.supabaseKey);

  // ---------- estado ----------
  var state;
  function fresh() {
    return {
      ready: false, session: null, me: null, onboarding: false, busy: false, error: '', draft: {}, inviteInfo: null,
      tab: 'lib', q: '', type: 'todo', genre: 'Todos', plat: 'Todas',
      suggest: null, suggestFor: '', suggestErr: false, info: {}, layout: localStorage.getItem('reli-layout') === 'list' ? 'list' : 'grid', showF: false, verdict: null, tag: null, showProfile: false, showInvite: false, open: null, friend: null, recOpen: false,
      titles: {},     // "tv:123" -> fila de titles
      mine: {},       // "tv:123" -> mi fila de entries
      friendsEntries: [],
      friends: [], people: {}, requests: [], recs: [], invites: [],
      results: null, searching: false, toast: ''
    };
  }
  state = fresh();

  // ---------- helpers ----------
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function rep(g, n) { var o = ''; for (var i = 0; i < n; i++) o += g; return o; }
  function score(glyph, n) { return '<span class="score" role="img" aria-label="' + t('outOf5', { n: n }) + '">' + rep(glyph, n) + '<span class="off">' + rep(glyph, 5 - n) + '</span></span>'; }
  // The same emojis in a line of text, read as "4 of 5" instead of four emojis.
  function rated(glyph, n) { return '<span role="img" aria-label="' + t('outOf5', { n: n }) + '">' + rep(glyph, n) + '</span>'; }
  function key(type, id) { return type + ':' + id; }
  function keyOf(row) { return key(row.media_type, row.tmdb_id); }
  function friend(id) { return state.people[id] || { name: '?', emoji: '🙂' }; }
  function ago(iso) {
    var m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
    if (m < 60) return t('agoMin', { n: Math.max(1, m) });
    var h = Math.round(m / 60);
    if (h < 24) return t('agoH', { n: h });
    var d = Math.round(h / 24);
    if (d === 1) return t('yesterday');
    if (d < 30) return t('agoD', { n: d });
    return new Date(iso).toLocaleDateString(I.locale(), { day: 'numeric', month: 'short' });
  }
  // The snackbar lives outside the re-rendered app, so a render while it shows
  // doesn't restart its slide-in.
  function toast(msg, kind) {
    var el = document.getElementById('toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast'; el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    state.toast = msg;
    el.className = 'toast' + (kind === 'badge' ? ' toast-badge' : '');
    el.innerHTML = (kind === 'badge' ? BADGE_ICON.award : '') + '<span>' + esc(msg) + '</span>';
    void el.offsetWidth; // restart the slide-in when one toast replaces another
    el.classList.add('show');
    clearTimeout(toast.t);
    toast.t = setTimeout(function () { state.toast = ''; el.classList.remove('show'); }, 3500);
  }

  // Sending a recommendation: Reli fires a paper plane from the phone to the friend.
  function sentFx(f, title) {
    var old = document.getElementById('sent-fx');
    if (old) old.remove();
    var el = document.createElement('div');
    el.id = 'sent-fx'; el.className = 'sent-fx'; el.setAttribute('role', 'status');
    el.innerHTML = '<div class="sent-stage">' +
        '<img class="sent-reli" src="' + ART + 'reli-phone.webp" alt="">' +
        '<svg class="sent-trail" viewBox="0 0 300 150" aria-hidden="true"><defs><mask id="sent-mask"><path d="' + SENT_PATH + '" pathLength="100"/></mask></defs>' +
          '<path d="' + SENT_PATH + '" mask="url(#sent-mask)"/></svg>' +
        '<span class="sent-plane" style="offset-path: path(\'' + SENT_PATH + '\')">' + BADGE_ICON.send + '</span>' +
        '<span class="sent-friend"><span>' + esc(f.emoji) + '</span><i></i></span>' +
      '</div>' +
      '<div class="sent-text">' + t('sentFx', { name: '<b>' + esc(f.name) + '</b>', title: '<b class="accent">' + esc(title) + '</b>' }) + '</div>';
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 2900);
  }
  var SENT_PATH = 'M74 86 C 110 -4, 196 -8, 226 62';
  function fail(err) {
    console.error(err);
    toast(typeof err === 'string' ? err : t('errGeneric'));
  }

  // Une título + mi entrada en un objeto cómodo para las vistas.
  function view(k) {
    var row = state.titles[k] || {};
    var m = state.mine[k] || {};
    var parts = k.split(':');
    var seasons = row.seasons || {};
    var last = lastSeason(seasons);
    // Never past what the show really has (older entries could go beyond it).
    var season = Math.min(m.season || 1, last || Infinity);
    var eps = seasons[season] || null;
    // Episodes already out in this season: TMDB counts the announced ones too.
    var next = row.air && row.air.next;
    var out = eps && next && next.season === season && next.episode > 1 ? Math.min(eps, next.episode - 1) : eps;
    return {
      k: k, type: parts[0], id: +parts[1],
      title: row['title_' + I.lang] || row.original_title || row.title_es || '…',
      year: row.year || '',
      poster: row.poster_path,
      kindLabel: parts[0] === 'tv' ? t('serie') : t('movie'),
      genres: (row.genre_ids || []).map(I.genre).filter(function (g, i, a) { return g && a.indexOf(g) === i; }),
      imdb: row.imdb_rating != null ? Number(row.imdb_rating).toFixed(1) : '—',
      rt: row.rt_score != null ? row.rt_score + '%' : '—',
      providers: ((row.providers || {})[state.me.country] || {}),
      seasons: seasons, last: last, news: parts[0] === 'tv' ? news(row, m, last) : null,
      nextEp: m.status === 'watching' && row.air && row.air.next && row.air.next.season >= season ? row.air.next : null,
      status: m.status || null, rating: m.rating || 0, verdict: m.verdict || null, tag: m.tag || null,
      season: season, ep: Math.min(m.episode || 1, out || Infinity), eps: eps, out: out,
      platform: m.watched_on || '', country: m.watched_country || '',
      comment: m.comment || '', isPrivate: !!m.is_private, updated: m.updated_at, watchedWith: m.watched_with || []
    };
  }
  function lastSeason(seasons) {
    return Object.keys(seasons).reduce(function (a, n) { return Math.max(a, +n || 0); }, 0);
  }
  // A seen show that got a new season: out already, or coming (with or without a date).
  // Entries from before seasons were saved on "seen" count every season out back then.
  // Last season a seen show was finished at. Marking a show as seen means everything out
  // back then; older entries kept wherever "watching" was left, so those go by the date.
  function seenUpTo(row, m, last) {
    var seasons = row.seasons || {};
    if (m.season && seasons[m.season] && m.episode >= seasons[m.season]) return m.season;
    var air = row.air || {};
    if (air.last && air.last.date && m.updated_at && air.last.date > m.updated_at.slice(0, 10)) return last - 1;
    return last;
  }
  function news(row, m, last) {
    if (m.status !== 'watched' || !last) return null;
    var air = row.air || {};
    var upTo = seenUpTo(row, m, last);
    if (last > upTo) return { out: true, season: upTo + 1 };
    if (air.next && air.next.season > upTo) return { out: false, season: air.next.season, date: air.next.date };
    return null;
  }
  function airDate(day) {
    var d = new Date(day + 'T12:00:00');
    var opts = { day: 'numeric', month: 'short' };
    if (d.getFullYear() !== new Date().getFullYear()) opts.year = 'numeric';
    return d.toLocaleDateString(I.locale(), opts);
  }
  function newsText(n) {
    if (n.out) return t('seasonOut', { n: n.season });
    return n.date ? t('seasonOn', { n: n.season, date: airDate(n.date) }) : t('seasonConfirmed', { n: n.season });
  }
  function nextEpText(x) {
    return x.nextEp && x.nextEp.date ? t('nextEpOn', { s: x.nextEp.season, e: x.nextEp.episode, date: airDate(x.nextEp.date) }) : '';
  }

  // Last episode out seen: the show moves to "seen" with a check.
  function finished(k, x) {
    saveEntry(k, { status: 'watched', season: x.season, episode: x.ep, watched_country: x.country || state.me.country });
    state.done = x.title; render();
    clearTimeout(finished.t);
    finished.t = setTimeout(function () { state.done = null; render(); }, 1800);
  }

  function streaming(x) { return x.providers.flatrate || x.providers.free || x.providers.ads || []; }
  // "¿Te gustó?" and one tag per title. Tags depend on the answer; labels are in i18n.js (tag_<key>).
  var TAGS = {
    yes: ['rewatch', 'popcorn', 'mindblown', 'cried'],
    meh: ['passtime', 'long', 'overrated'],
    no: ['enemy', 'dropped', 'slept']
  };
  var VERDICT_ICON = { yes: '👍', meh: '😐', no: '👎' };
  function tagLabel(tag) { return tag ? t('tag_' + tag) : ''; }
  // What a person thought, in a few words: "👍 Pochoclera".
  function take(e) {
    if (!e || !e.verdict) return '';
    return VERDICT_ICON[e.verdict] + ' ' + (e.tag ? tagLabel(e.tag) : t('verdict_' + e.verdict));
  }

  function passes(x) {
    if (state.type === 'serie' && x.type !== 'tv') return false;
    if (state.type === 'pelicula' && x.type !== 'movie') return false;
    if (state.genre !== 'Todos' && x.genres.indexOf(state.genre) < 0) return false;
    if (state.plat !== 'Todas' && x.platform !== state.plat && streaming(x).indexOf(state.plat) < 0) return false;
    return true;
  }
  // "Cine" and "Otra" are stored as is; only their label is translated.
  function platLabel(p) { return p === 'Cine' ? t('platCinema') : p === 'Otra' ? t('platOther') : p; }
  function whereText(x) {
    if (!x.platform) return '';
    return platLabel(x.platform) + (x.country && x.country !== state.me.country ? ' · ' + I.country(x.country) : '');
  }
  function poster(x, cls, inner) {
    var bg = x.poster ? 'background-image:url(' + IMG + esc(x.poster) + ')' : '';
    var content = x.poster ? (inner && inner.tag ? inner.tag : '') : (inner && inner.text != null ? inner.text : esc(x.title));
    return '<div class="poster ' + (cls || '') + (x.poster ? ' has-img' : '') + '" style="' + bg + '">' + content + '</div>';
  }

  function brand(big) {
    return '<div class="brand' + (big ? ' big' : '') + '"><img src="' + ART + 'reli-icon.webp" alt="" class="brand-icon"><span class="brand-name">reli<span>.</span></span></div>';
  }
  // Reli peeking over a card, with a line in its cream speech bubble.
  function reliSays(voice, text, art) {
    return '<section class="empty r-rings"><p class="voice">' + esc(voice) + '</p>' +
      '<img class="reli-art" src="' + ART + (art || 'reli-hiding.webp') + '" alt="">' + (text ? '<p class="empty-text">' + esc(text) + '</p>' : '') + '</section>';
  }
  function langSwitch() {
    return '<div class="segmented lang" role="group" aria-label="' + t('language') + '">' + I.languages.map(function (l) {
      return '<button type="button" data-a="lang" data-v="' + l[0] + '" lang="' + l[0] + '" aria-label="' + l[2] + '" aria-pressed="' + (I.lang === l[0]) + '">' + l[1] + '</button>';
    }).join('') + '</div>';
  }

  // ---------- primero el celu ----------
  var UA = navigator.userAgent;
  var isIOS = /iPhone|iPad|iPod/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var isPhone = isIOS || /Android|Mobi/.test(UA);
  var standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  var installEvent = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); installEvent = e; render(); });
  function stored(store, k, v) {
    try { if (v === undefined) return store.getItem(k); store.setItem(k, v); } catch (e) { /* private mode */ }
    return null;
  }
  function onDesktop() {
    return !isPhone && window.innerWidth >= 768 && !stored(sessionStorage, 'reli-desktop-ok');
  }
  function loadQr() {
    if (loadQr.p) return;
    loadQr.p = true;
    var sc = document.createElement('script');
    sc.src = 'vendor/qrcode.js';
    sc.onload = render;
    document.head.appendChild(sc);
  }
  // On a computer: Reli with his phone and a QR code that opens this same link there.
  function desktopView() {
    var qr = '';
    if (window.qrcode) {
      var code = window.qrcode(0, 'M');
      code.addData(location.href);
      code.make();
      qr = code.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
    } else loadQr();
    return '<div class="desktop"><img class="reli-art" src="' + ART + 'reli-phone.webp" alt="">' +
      '<section class="desktop-card r-rings"><div class="auth-top">' + brand(true) + langSwitch() + '</div>' +
      '<p class="voice">' + t('desktopVoice') + '</p><p class="sub">' + t('desktopText') + '</p>' +
      '<div class="qr" role="img" aria-label="' + t('desktopQr') + '">' + qr + '</div>' +
      '<button class="link-btn" data-a="desktopok">' + t('desktopAnyway') + '</button></section></div>';
  }
  // First visit from a phone browser: how to put Reli on the home screen.
  function wantsA2hs() {
    return isPhone && !standalone && !stored(localStorage, 'reli-a2hs-seen');
  }
  function a2hsView() {
    var shareIcon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-label="⬆"><path d="M12 15V3M8 7l4-4 4 4"/><path d="M6 11H5v10h14V11h-1"/></svg>';
    var menuIcon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-label="⋮"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>';
    var steps = isIOS ? [t('a2hsIos1', { icon: shareIcon }), t('a2hsIos2'), t('a2hs3')]
      : [t('a2hsAndroid1', { icon: menuIcon }), t('a2hsAndroid2'), t('a2hs3')];
    return '<div class="sheet-backdrop"><section class="sheet r-rings" role="dialog" aria-modal="true" aria-labelledby="a2hs-title">' +
      '<p class="voice">' + t('a2hsVoice') + '</p>' +
      '<img class="reli-art" src="' + ART + 'reli-phone.webp" alt="">' +
      '<h2 id="a2hs-title">' + t('a2hsTitle') + '</h2>' +
      (installEvent ? '<button class="primary-btn" data-a="install">' + t('a2hsInstall') + '</button>' :
        '<ol class="steps-list">' + steps.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol>') +
      '<button class="ghost-btn" data-a="a2hsclose">' + t('a2hsLater') + '</button></section></div>';
  }

  // Lucide icons (lucide.dev, ISC license).
  var ICON = {
    mini: {
      check: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
      play: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3l14 9-14 9V3z"/></svg>',
      bookmark: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>'
    },
    check: '<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
    search: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#A8A3B0" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
    filter: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4"/></svg>',
    lib: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12.296 3.464 3.02 3.956"/><path d="M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3z"/><path d="M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="m6.18 5.276 3.1 3.899"/></svg>',
    rec: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88"/><path d="M7 10v12"/></svg>',
    fr: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><path d="M16 3.128a4 4 0 0 1 0 7.744"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><circle cx="9" cy="7" r="4"/></svg>',
    send: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/></svg>',
    back: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    grid: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/></svg>',
    list: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5h.01"/><path d="M3 12h.01"/><path d="M3 19h.01"/><path d="M8 5h13"/><path d="M8 12h13"/><path d="M8 19h13"/></svg>',
    save: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/><path d="M12 7v6M9 10h6"/></svg>',
    saved: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>',
    plus: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    chevronDown: '<svg class="disclosure-chevron" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>'
  };

  // Lucide icons for the achievements, same stroke as the rest.
  function lucide(paths) {
    return '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths + '</svg>';
  }
  var BADGE_ICON = {
    tv: lucide('<rect width="20" height="15" x="2" y="7" rx="2" ry="2"/><polyline points="17 2 12 7 7 2"/>'),
    flame: lucide('<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>'),
    'message-quote': lucide('<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 12a2 2 0 0 0 2-2V8H8"/><path d="M14 12a2 2 0 0 0 2-2V8h-2"/>'),
    send: lucide('<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>'),
    stamp: lucide('<path d="M5 22h14"/><path d="M19.27 13.73A2.5 2.5 0 0 0 17.5 13h-11A2.5 2.5 0 0 0 4 15.5V17a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-1.5c0-.66-.26-1.3-.73-1.77Z"/><path d="M14 13V8.5C14 7 15 7 15 5a3 3 0 0 0-3-3c-1.69 0-3 1-3 3s1 2 1 3.5V13"/>'),
    award: lucide('<path d="m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526"/><circle cx="12" cy="8" r="6"/>')
  };

  // ---------- datos ----------
  async function call(name, body) {
    var r = await sb.functions.invoke(name, { body: body });
    if (r.error) {
      var msg = r.error.message;
      try { msg = (await r.error.context.json()).error || msg; } catch (e) { /* sin cuerpo */ }
      throw msg;
    }
    return r.data;
  }

  async function loadAll() {
    var uid = state.session.user.id;
    var res = await Promise.all([
      sb.from('profiles').select('*').eq('id', uid).single(),
      sb.from('friendships').select('friend_id'),
      sb.from('entries').select('*'),
      sb.from('recommendations').select('*').order('created_at', { ascending: false }),
      sb.from('invites').select('*').order('created_at'),
      sb.from('friend_requests').select('*').order('created_at')
    ]);
    res.forEach(function (r) { if (r.error) throw r.error; });
    state.me = res[0].data;
    var ids = res[1].data.map(function (f) { return f.friend_id; });
    state.requests = res[5].data;
    var others = ids.concat(state.requests.map(function (r) { return r.from_user === uid ? r.to_user : r.from_user; }));
    state.people = {}; state.friends = [];
    if (others.length) {
      var fr = await sb.from('profiles').select('id, name, username, emoji').in('id', others);
      if (fr.error) throw fr.error;
      fr.data.forEach(function (p) { state.people[p.id] = p; });
      state.friends = fr.data.filter(function (p) { return ids.indexOf(p.id) >= 0; })
        .sort(function (a, b) { return a.name.localeCompare(b.name); });
    }
    state.mine = {}; state.friendsEntries = [];
    res[2].data.forEach(function (e) {
      if (e.user_id === uid) state.mine[keyOf(e)] = e; else state.friendsEntries.push(e);
    });
    state.friendsEntries.sort(function (a, b) { return b.updated_at < a.updated_at ? -1 : 1; });
    state.recs = res[3].data;
    state.invites = res[4].data;
    var need = {};
    res[2].data.concat(state.recs).forEach(function (r) { need[r.tmdb_id] = 1; });
    var tids = Object.keys(need);
    if (tids.length) {
      var t = await sb.from('titles').select('*').in('tmdb_id', tids);
      if (t.error) throw t.error;
      t.data.forEach(function (row) { state.titles[keyOf(row)] = row; });
    }
  }

  async function ensureTitle(type, id) {
    var k = key(type, id);
    if (state.titles[k] && state.titles[k].updated_at) return;
    var d = await call('titles', { action: 'get', media_type: type, tmdb_id: id });
    state.titles[k] = d.title;
  }

  async function saveEntry(k, patch) {
    var x = view(k);
    var prev = state.mine[k];
    // Editing a seen show (rating, comment…) moves its date, so keep how far it went.
    if (prev && prev.status === 'watched' && x.type === 'tv' && x.last && !('season' in patch) && (!patch.status || patch.status === 'watched')) {
      var upTo = seenUpTo(state.titles[k] || {}, prev, x.last);
      if (upTo > 0) patch = Object.assign({ season: upTo, episode: x.seasons[upTo] }, patch);
    }
    var row = Object.assign({
      user_id: state.me.id, media_type: x.type, tmdb_id: x.id, status: 'want'
    }, prev || {}, patch);
    delete row.created_at; delete row.updated_at;
    state.mine[k] = Object.assign({}, prev || {}, row, { updated_at: new Date().toISOString() });
    render();
    var r = await sb.from('entries').upsert(row, { onConflict: 'user_id,media_type,tmdb_id' });
    if (r.error) { if (prev) state.mine[k] = prev; else delete state.mine[k]; fail(r.error); render(); return; }
    checkBadges();
  }

  async function removeEntry(k) {
    var prev = state.mine[k];
    delete state.mine[k]; render();
    var r = await sb.from('entries').delete().match({ user_id: state.me.id, media_type: prev.media_type, tmdb_id: prev.tmdb_id });
    if (r.error) { state.mine[k] = prev; fail(r.error); render(); }
  }

  async function saveProfile(patch) {
    Object.assign(state.me, patch);
    var r = await sb.from('profiles').update(patch).eq('id', state.me.id);
    if (r.error) fail(r.error);
  }

  var searchTimer, searchSeq = 0;
  function searchRemote() {
    clearTimeout(searchTimer);
    var q = state.q.trim();
    if (q.length < 3) { state.results = null; state.searching = false; return; }
    state.searching = true;
    searchTimer = setTimeout(async function () {
      var seq = ++searchSeq;
      try {
        var d = await call('titles', { action: 'search', query: q, language: I.lang });
        if (seq !== searchSeq) return;
        d.results.forEach(function (r) {
          var k = keyOf(r);
          if (!state.titles[k]) state.titles[k] = r;
        });
        state.results = d.results.map(keyOf);
      } catch (e) {
        if (seq === searchSeq) { state.results = []; fail(t('errSearch', { e: e })); }
      }
      if (seq === searchSeq) { state.searching = false; renderContent(); }
    }, 450);
  }

  // ---------- pantallas de entrada ----------
  function loginView() {
    return '<div class="shell auth"><div class="auth-box">' +
      '<div class="auth-top">' + brand(true) + langSwitch() + '</div>' +
      '<section class="auth-hero r-rings"><p class="voice">' + t('loginVoice') + '</p>' +
      '<img class="reli-art" src="' + ART + 'reli-popcorn.webp" alt="">' +
      '<p class="sub">' + t('tagline') + '</p></section>' +
      '<form class="auth-form" data-form="login">' +
      '<label class="field"><span class="small">' + t('email') + '</span><input class="text-input" type="email" name="email" autocomplete="email" required value="' + esc(state.draft.email || '') + '"></label>' +
      '<label class="field"><span class="small">' + t('password') + '</span><input class="text-input" type="password" name="password" autocomplete="current-password" required></label>' +
      (state.error ? '<div class="error">' + esc(state.error) + '</div>' : '') +
      '<button class="primary-btn" type="submit"' + (state.busy ? ' disabled' : '') + '>' + (state.busy ? t('loggingIn') : t('login')) + '</button>' +
      '</form><div class="small center">' + t('inviteOnly') + '</div></div></div>';
  }

  function signupView() {
    var info = state.inviteInfo, d = state.draft;
    var h = '<div class="shell auth"><div class="auth-box">' +
      '<div class="auth-top">' + brand(true) + langSwitch() + '</div>';
    if (!info) return h + '<div class="sub">' + t('loading') + '</div></div></div>';
    if (!info.valid) {
      return h + reliSays(t('inviteInvalid'), '', 'reli-sofa.webp') +
        '<button class="ghost-btn" data-a="gologin">' + t('haveAccount') + '</button></div></div>';
    }
    return h + '<section class="auth-hero r-rings"><h1>' + esc(t('invitedBy', { name: info.inviter_emoji + ' ' + info.inviter_name })) + '</h1>' +
      '<p class="voice">' + t('signupVoice') + '</p>' +
      '<img class="reli-art" src="' + ART + 'reli-mate.webp" alt="">' +
      '<p class="sub">' + t('signupSub') + '</p></section>' +
      '<form class="auth-form" data-form="signup">' +
      '<label class="field"><span class="small">' + t('yourName') + '</span><input class="text-input" name="name" maxlength="40" autocomplete="given-name" required value="' + esc(d.name || '') + '"></label>' +
      '<label class="field"><span class="small">' + t('username') + '</span><input class="text-input" name="username" pattern="[a-z0-9_]{3,20}" maxlength="20" autocapitalize="none" required placeholder="' + t('usernameHint') + '" value="' + esc(d.username || '') + '"></label>' +
      '<label class="field"><span class="small">' + t('yourEmail') + '</span><input class="text-input" type="email" name="email" autocomplete="email" required value="' + esc(d.email || '') + '"></label>' +
      '<label class="field"><span class="small">' + t('newPassword') + '</span><input class="text-input" type="password" name="password" minlength="8" autocomplete="new-password" required></label>' +
      (state.error ? '<div class="error">' + esc(state.error) + '</div>' : '') +
      '<button class="primary-btn" type="submit"' + (state.busy ? ' disabled' : '') + '>' + (state.busy ? t('creatingAccount') : t('createAccount')) + '</button>' +
      '</form><button class="link-btn center" data-a="gologin">' + t('haveAccount') + '</button></div></div>';
  }

  function onboardingView() {
    var me = state.me, d = state.draft;
    return '<div class="shell auth"><div class="auth-box">' +
      '<div class="auth-top">' + brand(true) + langSwitch() + '</div>' +
      '<section class="auth-hero r-rings"><h1>' + t('welcome') + '</h1><p class="voice">' + t('welcomeVoice') + '</p>' +
      '<img class="reli-art" src="' + ART + 'reli-hiding.webp" alt="">' +
      '<p class="sub">' + t('completeProfile') + '</p></section>' +
      '<form class="auth-form" data-form="onboard">' +
      '<label class="field"><span class="small">' + t('yourName') + '</span><input class="text-input" name="name" maxlength="40" required value="' + esc(d.name != null ? d.name : me.name) + '"></label>' +
      '<label class="field"><span class="small">' + t('username') + '</span><input class="text-input" name="username" pattern="[a-z0-9_]{3,20}" maxlength="20" required placeholder="' + t('usernameHint') + '" value="' + esc(d.username != null ? d.username : me.username || '') + '"></label>' +
      '<div class="two"><label class="field"><span class="small">' + t('yourEmoji') + '</span>' + emojiField(d.emoji || me.emoji, 'onboard') + '</label>' +
      '<label class="field"><span class="small">' + t('yourCountry') + '</span><select name="country">' + countryOptions(d.country || me.country) + '</select></label></div>' +
      (state.error ? '<div class="error">' + esc(state.error) + '</div>' : '') +
      '<button class="primary-btn" type="submit"' + (state.busy ? ' disabled' : '') + '>' + t('done') + '</button></form></div></div>';
  }

  function emojiField(value, where) {
    return '<button type="button" class="text-input emoji-field" data-a="pickemoji" data-v="' + where + '" aria-label="' + t('pickEmojiNow', { emoji: esc(value) }) + '">' +
      '<span class="emoji-now">' + esc(value) + '</span><span class="small">' + t('change') + '</span></button>' +
      (where === 'onboard' ? '<input type="hidden" name="emoji" value="' + esc(value) + '">' : '');
  }

  // ---------- selector de emoji ----------
  // emoji-picker-element se carga recién cuando alguien lo abre (gratis, desde jsDelivr),
  // con la búsqueda y los textos en el idioma de la app.
  var PICKER = 'https://cdn.jsdelivr.net/npm/emoji-picker-element@1.30.0';
  var PICKER_DATA = 'https://cdn.jsdelivr.net/npm/emoji-picker-element-data@1.9.0/';
  var pickerLib = {};
  function loadPicker(lang) {
    if (!pickerLib[lang]) {
      pickerLib[lang] = Promise.all([import(PICKER + '/index.js'), import(PICKER + '/i18n/' + lang + '.js')])
        .then(function (m) { return m[1].default; })
        .catch(function (e) { delete pickerLib[lang]; throw e; });
    }
    return pickerLib[lang];
  }

  function openEmojiPicker(onPick) {
    var modal = document.createElement('div');
    modal.className = 'emoji-modal';
    modal.innerHTML = '<div class="emoji-sheet" role="dialog" aria-modal="true" aria-labelledby="emoji-title">' +
      '<div class="emoji-head"><b id="emoji-title">' + t('pickEmoji') + '</b><button type="button" class="icon-btn" data-close aria-label="' + t('close') + '">×</button></div>' +
      '<div class="emoji-msg small" role="status">' + t('loadingEmojis') + '</div></div>';
    document.body.appendChild(modal);
    var sheet = modal.firstChild, msg = sheet.querySelector('.emoji-msg');
    var back = document.activeElement;
    function close() {
      document.removeEventListener('keydown', onKey);
      modal.remove();
      if (back && back.isConnected) back.focus();
    }
    function onKey(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', onKey);
    modal.addEventListener('click', function (e) { if (e.target === modal || e.target.closest('[data-close]')) close(); });
    sheet.querySelector('[data-close]').focus();

    var lang = I.lang;
    loadPicker(lang).then(function (strings) {
      if (!modal.isConnected) return;
      var picker = document.createElement('emoji-picker');
      picker.locale = lang;
      picker.dataSource = PICKER_DATA + lang + '/cldr/data.json';
      picker.i18n = strings;
      picker.addEventListener('emoji-click', function (e) {
        var u = e.detail.unicode;
        // La base guarda hasta 8 caracteres; algunos emojis compuestos (familias) se pasan.
        if (!u || Array.from(u).length > 8) { msg.textContent = t('emojiTooLong'); msg.hidden = false; return; }
        close();
        onPick(u);
      });
      msg.hidden = true;
      sheet.appendChild(picker);
    }).catch(function (e) {
      console.error(e);
      msg.textContent = t('errEmojis');
    });
  }

  function countryOptions(sel) {
    return D.countries.map(function (c) { return '<option value="' + c[0] + '"' + (c[0] === sel ? ' selected' : '') + '>' + esc(I.country(c[0])) + '</option>'; }).join('');
  }

  // ---------- logros ----------
  function myBadges() {
    var recsSent = state.recs.filter(function (r) { return r.from_user === state.me.id; }).length;
    return B.compute(Object.keys(state.mine).map(function (k) { return state.mine[k]; }), state.titles, recsSent);
  }
  function flag(code) {
    return String.fromCodePoint.apply(null, code.split('').map(function (c) { return 0x1F1A5 + c.charCodeAt(0); }));
  }

  // Celebrates levels and stamps reached since the last check. The first check on a
  // browser only remembers where you are, so nobody gets a pile of toasts at once.
  function checkBadges() {
    if (!state.me) return;
    var storeKey = 'reli-badges:' + state.me.id, now = myBadges(), saved = null;
    try { saved = JSON.parse(localStorage.getItem(storeKey)); } catch (e) { /* private mode */ }
    try { localStorage.setItem(storeKey, JSON.stringify(B.snapshot(now))); } catch (e) { /* private mode */ }
    if (!saved) return;
    var news = B.gained(B.fromSnapshot(saved), now);
    if (!news.length) return;
    var g = news[news.length - 1];
    var msg = g.badge
      ? t('toastBadge', { name: t('badge_' + g.badge.id), n: g.badge.level })
      : t('toastStamp', { name: flag(g.stamp.country) + ' ' + I.country(g.stamp.country) });
    // Let a toast that is already showing be read first.
    setTimeout(function () { toast(msg, 'badge'); }, state.toast ? 1600 : 0);
  }

  // Titles saved before countries were stored: fetch them again, a few per visit.
  var originsTried = false;
  async function backfillOrigins() {
    if (originsTried) return;
    originsTried = true;
    var missing = Object.keys(state.mine).filter(function (k) {
      var row = state.titles[k];
      return state.mine[k].status === 'watched' && row && 'origin_country' in row && row.origin_country == null;
    }).slice(0, 30);
    for (var i = 0; i < missing.length; i++) {
      var p = missing[i].split(':');
      try {
        var d = await call('titles', { action: 'get', media_type: p[0], tmdb_id: +p[1] });
        if (d.title.origin_country == null) return; // server not updated yet
        state.titles[missing[i]] = d.title;
      } catch (e) { return; }
    }
    if (missing.length) { checkBadges(); if (state.showProfile) render(); }
  }

  // Shows I follow: fetch again the ones whose season data is old or whose next episode
  // already came out, a few per visit, so new seasons show up without opening each one.
  var showsTried = false;
  async function refreshShows() {
    if (showsTried) return;
    showsTried = true;
    var today = new Date().toISOString().slice(0, 10), week = Date.now() - 7 * 86400e3;
    var stale = Object.keys(state.mine).filter(function (k) {
      var row = state.titles[k], m = state.mine[k];
      if (!row || row.media_type !== 'tv' || (m.status !== 'watched' && m.status !== 'watching')) return false;
      var next = row.air && row.air.next;
      return !row.air || new Date(row.updated_at).getTime() < week || (next && next.date && next.date <= today);
    }).slice(0, 20);
    for (var i = 0; i < stale.length; i++) {
      var p = stale[i].split(':');
      try {
        var d = await call('titles', { action: 'get', media_type: p[0], tmdb_id: +p[1] });
        state.titles[stale[i]] = d.title;
      } catch (e) { return; }
    }
    if (stale.length) render();
  }

  function achievementsView() {
    var r = myBadges();
    var h = '<section class="achievements" aria-labelledby="ach-title"><h2 id="ach-title">' + t('achievements') + '</h2><ul class="achvs">';
    r.badges.forEach(function (b) {
      var pct = b.next ? Math.round(100 * (b.count - b.prev) / (b.next - b.prev)) : 100;
      h += '<li class="achv' + (b.level ? '' : ' locked') + '">' +
        '<span class="achv-icon">' + BADGE_ICON[b.icon] + '</span>' +
        '<span class="achv-text"><b>' + t('badge_' + b.id) + '</b>' +
        '<span class="small muted">' + t('badge_' + b.id + '_what') + ' · ' + (b.level ? t('badgeLevel', { n: b.level }) : t('badgeLocked')) + '</span>' +
        '<span class="achv-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><span style="width:' + pct + '%"></span></span>' +
        '<span class="small muted">' + (b.next ? t('badgeProgress', { n: b.count, next: b.next }) : t('badgeMax')) + '</span></span>' +
        '<span class="achv-pips" aria-hidden="true">' + rep('<i class="on"></i>', b.level) + rep('<i></i>', B.LEVELS - b.level) + '</span></li>';
    });
    h += '</ul><h3>' + t('stamps') + '</h3>';
    h += r.stamps.length
      ? '<ul class="stamps">' + r.stamps.map(function (st) {
        return '<li class="stamp"><span aria-hidden="true">' + flag(st.country) + '</span> ' + esc(I.country(st.country)) + ' <span class="muted">×' + st.count + '</span></li>';
      }).join('') + '</ul>'
      : '<p class="small muted">' + t('stampsHint', { n: B.STAMP_AT }) + '</p>';
    return h + '</section>';
  }

  // ---------- vistas ----------
  // Mi perfil: pantalla propia, con flecha para volver.
  function profileView() {
    var me = state.me;
    return '<div class="shell"><header class="page-top"><button class="back-btn" data-a="profile" aria-label="' + t('back') + '">' + ICON.back + '</button>' +
      '<h1>' + t('myProfile') + '</h1></header><main class="content profile">' + achievementsView() +
      '<label class="field"><span class="small">' + t('usernameLabel') + '</span>' +
      '<span class="at-input"><span aria-hidden="true">@</span><input class="text-input" data-a="myusername" pattern="[a-z0-9_]{3,20}" maxlength="20" autocapitalize="none" autocomplete="off" spellcheck="false" value="' + esc(state.draft.username != null ? state.draft.username : me.username) + '"' +
      (state.profileError ? ' aria-invalid="true" aria-describedby="username-error"' : '') + '></span>' +
      (state.profileError ? '<span class="error" id="username-error">' + esc(state.profileError) + '</span>' : '<span class="small muted">' + t('usernameHint') + '</span>') + '</label>' +
      '<label class="field"><span class="small">' + t('myName') + '</span><input class="text-input" data-a="myname" maxlength="40" value="' + esc(me.name) + '"></label>' +
      '<label class="field"><span class="small">' + t('myEmoji') + '</span>' + emojiField(me.emoji, 'profile') + '</label>' +
      '<label class="field"><span class="small">' + t('myCountry') + '</span><select data-a="mycountry">' + countryOptions(me.country) + '</select>' +
      '<span class="small muted">' + t('countryHint') + '</span></label>' +
      '<label class="field"><span class="small">' + t('language') + '</span><select data-a="mylang">' +
      I.languages.map(function (l) { return '<option value="' + l[0] + '"' + (l[0] === I.lang ? ' selected' : '') + '>' + l[2] + '</option>'; }).join('') + '</select></label>' +
      (isPhone && !standalone ? '<button class="ghost-btn" data-a="a2hsopen">' + t('a2hsHelp') + '</button>' : '') +
      '<button class="ghost-btn" data-a="logout">' + t('logout') + '</button></main></div>';
  }

  async function saveUsername(value) {
    var name = value.trim().toLowerCase().replace(/^@/, '');
    state.draft.username = name;
    if (name === state.me.username) { state.profileError = ''; state.draft = {}; render(); return; }
    if (!/^[a-z0-9_]{3,20}$/.test(name)) { state.profileError = t('usernameHint'); render(); return; }
    var r = await sb.from('profiles').update({ username: name }).eq('id', state.me.id);
    if (r.error) { state.profileError = r.error.code === '23505' ? t('usernameTaken') : t('errGeneric'); render(); return; }
    state.me.username = name; state.profileError = ''; state.draft = {};
    toast(t('usernameSaved'));
  }

  function header() {
    var nF = (state.genre !== 'Todos' ? 1 : 0) + (state.plat !== 'Todas' ? 1 : 0);
    var h = '<header class="header">' +
      '<div class="brand-row">' + brand() +
      '<button class="avatar-btn" data-a="profile" aria-label="' + t('myProfile') + '">' + esc(state.me.emoji) + '</button></div>';
    h += '<label class="search">' + ICON.search + '<span class="sr-only">' + t('search') + '</span>' +
      '<input id="q" type="search" autocomplete="off" placeholder="' + t('searchPlaceholder') + '" value="' + esc(state.q) + '">' +
      '<button class="icon-btn" data-a="clearq" aria-label="' + t('clearSearch') + '">×</button></label>';
    h += '<div class="toolbar"><div class="segmented">' +
      [['todo', t('all')], ['serie', t('series')], ['pelicula', t('movies')]].map(function (t) {
        return '<button data-a="type" data-v="' + t[0] + '" aria-pressed="' + (state.type === t[0]) + '">' + t[1] + '</button>';
      }).join('') + '</div>' +
      '<button class="filters-btn' + (nF ? ' on' : '') + '" data-a="filters" aria-expanded="' + state.showF + '">' + ICON.filter + t('filters') + (nF ? ' · ' + nF : '') + '</button></div>';
    if (state.showF) {
      var genres = {};
      Object.keys(state.mine).concat(state.friendsEntries.map(keyOf)).forEach(function (k) {
        view(k).genres.forEach(function (g) { genres[g] = 1; });
      });
      h += '<div class="panel"><div class="label">' + t('genre') + '</div><div class="chips">' +
        ['Todos'].concat(Object.keys(genres).sort()).map(function (g) { return '<button class="chip" data-a="genre" data-v="' + esc(g) + '" aria-pressed="' + (state.genre === g) + '">' + esc(g === 'Todos' ? t('allGenres') : g) + '</button>'; }).join('') +
        '</div><div class="label">' + t('platform') + '</div><div class="chips">' +
        ['Todas'].concat(D.platforms.slice(1, 9)).map(function (p) { return '<button class="chip" data-a="plat" data-v="' + esc(p) + '" aria-pressed="' + (state.plat === p) + '">' + esc(p === 'Todas' ? t('allPlatforms') : p) + '</button>'; }).join('') +
        '</div></div>';
    }
    return h + '</header>';
  }

  // Status badge as in the design system: icon + word, so it reads the same without color.
  function badgeFor(x) {
    if (x.news) return badge('news', esc(newsText(x.news)));
    if (x.status === 'watched') return badge('watched', ICON.mini.check + esc(t('badgeWatched')) + (x.verdict ? ' · ' + VERDICT_ICON[x.verdict] : x.rating ? ' · ' + rated(state.me.emoji, x.rating) : ''));
    if (x.status === 'watching') return badge('watching', ICON.mini.play + esc(t('badgeWatching') + (x.type === 'tv' ? ' · T' + x.season + '·E' + x.ep : '')));
    if (x.status === 'want') return badge('', ICON.mini.bookmark + esc(t('badgeWant')));
    return badge('', esc(t('badgeNone')));
  }
  function badge(kind, html) { return '<div class="badge' + (kind ? ' badge--' + kind : '') + '">' + html + '</div>'; }

  function rowCard(x) {
    var meta = [x.kindLabel, x.year].filter(Boolean).join(' · ');
    if (state.titles[x.k].updated_at) meta += ' · IMDb ' + x.imdb + ' · RT ' + x.rt;
    return '<button class="row-card" data-a="open" data-id="' + x.k + '">' + poster(x, 'poster-sm') +
      '<div class="body"><div class="row-title">' + esc(x.title) + '</div>' +
      '<div class="small">' + esc(meta) + '</div>' +
      badgeFor(x) + '</div></button>';
  }

  // Quick "save for later" toggle next to a card, for titles not started yet.
  function withSave(x, card) {
    if (x.status && x.status !== 'want') return card;
    var on = x.status === 'want';
    return '<div class="save-wrap">' + card + '<button class="save-btn" data-a="want" data-id="' + x.k + '" aria-pressed="' + on + '" aria-label="' +
      t(on ? 'removeWant' : 'addWant') + ': ' + esc(x.title) + '" title="' + t(on ? 'removeWant' : 'addWant') + '">' + (on ? ICON.saved : ICON.save) + '</button></div>';
  }
  function saveCard(x) { return withSave(x, rowCard(x)); }

  function searchView() {
    var q = norm(state.q.trim());
    var mine = Object.keys(state.mine).map(view).filter(function (x) { return norm(x.title).indexOf(q) >= 0; });
    var mineKeys = mine.map(function (x) { return x.k; });
    var h = '';
    if (mine.length) h += '<div class="section"><div class="label">' + t('inLibrary') + '</div>' + mine.map(saveCard).join('') + '</div>';
    if (state.searching && !state.results) return h + '<div class="empty">' + t('searching') + '</div>';
    var others = (state.results || []).filter(function (k) { return mineKeys.indexOf(k) < 0; }).map(view);
    if (others.length) h += '<div class="section"><div class="label">' + t('inTmdb') + '</div>' + others.map(saveCard).join('') + '</div>';
    if (!h) h = q.length < 3 ? '<div class="empty">' + t('typeMore') + '</div>' : reliSays(t('notFoundVoice'), t('notFound'), 'reli-sofa.webp');
    return h;
  }

  // Chips to filter what I watched by "¿Te gustó?" and then by tag.
  function takeFilters(items) {
    var seen = items.filter(function (x) { return x.status === 'watched'; });
    if (!seen.some(function (x) { return x.verdict; })) return '';
    var h = '<div class="chips noscroll take-filter">' + [''].concat(['yes', 'meh', 'no']).map(function (v) {
      return '<button class="chip" data-a="verdictf" data-v="' + v + '" aria-pressed="' + ((state.verdict || '') === v) + '">' +
        (v ? VERDICT_ICON[v] + ' ' + t('verdict_' + v) : t('anyVerdict')) + '</button>';
    }).join('') + '</div>';
    if (state.verdict) {
      var used = TAGS[state.verdict].filter(function (tg) { return seen.some(function (x) { return x.tag === tg; }); });
      if (used.length) {
        h += '<div class="chips noscroll take-filter">' + [''].concat(used).map(function (tg) {
          return '<button class="chip" data-a="tagf" data-v="' + tg + '" aria-pressed="' + ((state.tag || '') === tg) + '">' + (tg ? esc(tagLabel(tg)) : t('allTags')) + '</button>';
        }).join('') + '</div>';
      }
    }
    return h;
  }

  function libView() {
    var items = Object.keys(state.mine).map(view)
      .sort(function (a, b) { return (b.updated || '') < (a.updated || '') ? -1 : 1; });
    var f = items.filter(passes);
    var watching = f.filter(function (x) { return x.status === 'watching'; });
    var seen = f.filter(function (x) {
      return x.status === 'watched' && (!state.verdict || x.verdict === state.verdict) && (!state.tag || x.tag === state.tag);
    });
    // Filtering by what I thought works as a ranking: best scored first.
    if (state.verdict) seen.sort(function (a, b) { return (b.rating || 0) - (a.rating || 0); });
    var want = f.filter(function (x) { return x.status === 'want'; });
    // New seasons of shows I finished: out first, then the closest premiere.
    var back = f.filter(function (x) { return x.news; }).sort(function (a, b) {
      return (b.news.out - a.news.out) || ((a.news.date || '9') < (b.news.date || '9') ? -1 : 1);
    });
    var nSeen = items.filter(function (x) { return x.status === 'watched'; }).length;
    var nW = items.filter(function (x) { return x.status === 'watching'; }).length;
    var nWant = items.filter(function (x) { return x.status === 'want'; }).length;
    var h = '<div class="title-row"><h1>' + t('libraryTitle') + '</h1><div class="small">' + t('libStats', { seen: nSeen, watching: nW }) +
      (nWant ? ' · ' + t('wantStat', { n: nWant }) : '') + '</div></div>';
    if (!items.length) return h + reliSays(t('libEmptyVoice'), t('libEmpty'));
    if (watching.length) {
      h += '<div class="section"><div class="label">' + t('watchingNow') + '</div>' + watching.map(function (x) {
        var prog = x.type === 'tv' ? 'T' + x.season + ' · E' + x.ep + (x.eps ? ' ' + t('of') + ' ' + x.eps : '') : t('movie');
        var pct = x.eps ? Math.round(x.ep / x.eps * 100) : 0;
        return '<div class="watch-card"><button data-a="open" data-id="' + x.k + '" aria-label="' + t('open', { title: esc(x.title) }) + '" class="bare">' + poster(x, 'poster-sm') + '</button>' +
          '<div class="body"><div class="row-title">' + esc(x.title) + '</div>' +
          '<div class="small">' + prog + (whereText(x) ? ' · ' + t('on') + ' ' + esc(whereText(x)) : '') + '</div>' +
          (x.eps ? '<div class="bar"><div style="width:' + pct + '%"></div></div>' : '') +
          (nextEpText(x) ? '<div class="small">' + esc(nextEpText(x)) + '</div>' : '') + '</div>' +
          (x.type === 'tv' ? '<button class="ghost-btn" data-a="ep" data-id="' + x.k + '" data-v="1">' + t('plusEp') + '</button>' : '') + '</div>';
      }).join('') + '</div>';
    }
    if (back.length) {
      h += '<div class="section"><div class="label">' + t('newSeasons') + '</div>' + back.map(function (x) {
        return '<div class="watch-card"><button data-a="open" data-id="' + x.k + '" aria-label="' + t('open', { title: esc(x.title) }) + '" class="bare">' + poster(x, 'poster-sm') + '</button>' +
          '<div class="body"><div class="row-title">' + esc(x.title) + '</div>' + badge('news', esc(newsText(x.news))) + '</div>' +
          (x.news.out ? '<button class="ghost-btn" data-a="resume" data-id="' + x.k + '">' + t('startShort', { n: x.news.season }) + '</button>' : '') + '</div>';
      }).join('') + '</div>';
    }
    if (want.length) {
      h += '<div class="section"><div class="label">' + t('wantList') + '</div><div class="list">' + want.map(saveCard).join('') + '</div></div>';
    }
    h += '<div class="section"><div class="title-row"><div class="label">' + t('seenList') + '</div>' +
      '<div class="segmented layout" role="group" aria-label="' + t('seenList') + '">' + ['grid', 'list'].map(function (l) {
        return '<button type="button" data-a="layout" data-v="' + l + '" aria-pressed="' + (state.layout === l) + '" aria-label="' + t(l === 'grid' ? 'viewGrid' : 'viewList') + '" title="' + t(l === 'grid' ? 'viewGrid' : 'viewList') + '">' + ICON[l] + '</button>';
      }).join('') + '</div></div>' + takeFilters(items);
    if (seen.length && state.layout === 'list') {
      h += '<div class="list">' + seen.map(function (x) {
        var meta = [x.kindLabel, x.year].concat(x.genres.slice(0, 2)).filter(Boolean).join(' · ');
        return '<button class="row-card" data-a="open" data-id="' + x.k + '">' + poster(x, 'poster-sm') +
          '<div class="body"><div class="row-title">' + esc(x.title) + '</div><div class="small">' + esc(meta) + '</div>' +
          (x.rating ? score(state.me.emoji, x.rating) : '') + '</div></button>';
      }).join('') + '</div>';
    } else h += seen.length ? '<div class="grid">' + seen.map(function (x) {
      return '<button class="grid-item" data-a="open" data-id="' + x.k + '" aria-label="' + esc([x.title, x.kindLabel].concat(x.rating ? [t('outOf5', { n: x.rating })] : []).join(', ')) + '">' +
        poster(x, '', { tag: '<span class="tag">' + x.kindLabel + '</span>', text: '<span class="tag">' + x.kindLabel + '</span><span>' + esc(x.title) + '</span>' }) +
        (x.rating ? score(state.me.emoji, x.rating) : '') + '</button>';
    }).join('') + '</div>' : '<div class="empty">' + t('noneWithFilters') + '</div>';
    h += '</div>';
    return h;
  }

  // Sugerencias propias: recomendaciones de TMDB a partir de lo que me gustó.
  function seeds() {
    return Object.keys(state.mine).map(view)
      .filter(function (x) { return x.verdict === 'yes' || x.rating >= 4; })
      .sort(function (a, b) { return (b.rating || 0) - (a.rating || 0) || ((b.updated || '') < (a.updated || '') ? -1 : 1); })
      .slice(0, 6);
  }
  async function loadSuggest() {
    var s = seeds(), sig = I.lang + '|' + s.map(function (x) { return x.k; }).join(',');
    if (!s.length || state.suggestFor === sig) return;
    state.suggestFor = sig; state.suggest = null; state.suggestErr = false;
    try {
      var d = await call('titles', { action: 'suggest', language: I.lang, seeds: s.map(function (x) { return { media_type: x.type, tmdb_id: x.id }; }) });
      if (state.suggestFor !== sig) return;
      d.results.forEach(function (r) { var k = keyOf(r); if (!state.titles[k]) state.titles[k] = r; });
      state.suggest = d.results.map(function (r) { return { k: keyOf(r), because: key(r.because.media_type, r.because.tmdb_id) }; });
    } catch (e) {
      console.error(e);
      if (state.suggestFor !== sig) return;
      state.suggest = []; state.suggestErr = true;
    }
    render();
  }

  function suggestView() {
    if (!seeds().length) return '<div class="section"><div class="label">' + t('forYourTaste') + '</div><div class="empty">' + t('suggestHint') + '</div></div>';
    if (!state.suggest) return '<div class="section"><div class="label">' + t('forYourTaste') + '</div><div class="empty">' + t('loading') + '</div></div>';
    if (state.suggestErr) return '<div class="section"><div class="label">' + t('forYourTaste') + '</div><div class="empty">' + t('suggestErr') +
      ' <button class="link-btn" data-a="resuggest">' + t('retry') + '</button></div></div>';
    var list = state.suggest.filter(function (s) { return (!state.mine[s.k] || state.mine[s.k].status === 'want') && passes(view(s.k)); }).slice(0, 12);
    if (!list.length) return '<div class="section"><div class="label">' + t('forYourTaste') + '</div><div class="empty">' + t(state.suggest.length ? 'noneWithFilters' : 'suggestNone') + '</div></div>';
    return '<div class="section"><div class="label">' + t('forYourTaste') + '</div>' + list.map(function (s) {
      var x = view(s.k);
      var meta = [x.kindLabel, x.year].concat(x.genres.slice(0, 2)).filter(Boolean).join(' · ');
      return withSave(x, '<button class="row-card" data-a="open" data-id="' + x.k + '">' + poster(x, 'poster-sm') +
        '<div class="body"><div class="why">' + t('becauseYouLiked', { title: esc(view(s.because).title) }) + '</div>' +
        '<div class="row-title">' + esc(x.title) + '</div><div class="small">' + esc(meta) + '</div></div></button>');
    }).join('') + '</div>';
  }

  function recView() {
    var uid = state.me.id;
    var recs = state.recs.filter(function (r) { return r.to_user === uid && passes(view(keyOf(r))); });
    loadSuggest();
    var h = '<div class="section tight"><h1>' + t('forYouTitle') + '</h1></div>';
    h += '<div class="section"><div class="label">' + t('fromFriends') + '</div>';
    if (!recs.length) return h + reliSays(t('forYouEmptyVoice')) + '</div>' + suggestView();
    return h + recs.map(function (r) {
      var x = view(keyOf(r)), fr = friend(r.from_user);
      var fe = state.friendsEntries.filter(function (e) { return e.user_id === r.from_user && keyOf(e) === x.k; })[0];
      return '<button class="rec-card' + (r.seen_at ? '' : ' unread') + '" data-a="open" data-id="' + x.k + '" data-rec="' + r.id + '">' + poster(x) +
        '<div class="body"><div class="why">' + t('recommendedBy', { name: esc(fr.emoji + ' ' + fr.name), ago: ago(r.created_at) }) + '</div>' +
        '<div class="row-title big">' + esc(x.title) + '</div>' +
        '<div class="small">' + esc([x.kindLabel, x.year].concat(x.genres.slice(0, 2)).filter(Boolean).join(' · ')) + '</div>' +
        '<div class="pills"><span class="pill">IMDb ' + x.imdb + '</span><span class="pill">RT ' + x.rt + '</span></div>' +
        (r.note ? '<div class="quote">“' + esc(r.note) + '”</div>' : '') +
        (fe && fe.rating ? '<div class="small">' + esc(fr.name) + ' ' + rated(fr.emoji, fe.rating) + '</div>' : '') +
        badgeFor(x) + '</div></button>';
    }).join('') + '</div>' + suggestView();
  }

  function inviteUrl(token) { return location.origin + location.pathname + '?i=' + token; }

  function inviteView() {
    var now = Date.now();
    var shown = state.invites.filter(function (i) { return i.status !== 'cancelled'; });
    var active = shown.filter(function (i) { return i.status === 'accepted' || new Date(i.expires_at).getTime() > now; });
    var left = Math.max(0, 3 - active.length);
    var h = '<div class="panel"><div class="label">' + t('inviteLeft', { n: left }) + '</div>';
    if (left) {
      h += '<button class="primary-btn" data-a="newinvite"' + (state.busy ? ' disabled' : '') + '>' + (state.busy ? t('creating') : t('newInviteLink')) + '</button>';
    }
    h += shown.map(function (i) {
      if (i.status === 'accepted') {
        var who = state.people[i.invitee_id];
        return '<div class="invite-row"><span class="small">' + (who ? esc(t('joined', { name: who.name })) : t('accepted')) + '</span></div>';
      }
      if (new Date(i.expires_at).getTime() <= now) {
        return '<div class="invite-row"><span class="small">' + t('expired') + ' · ' + esc(ago(i.created_at)) + '</span></div>';
      }
      var wa = 'https://wa.me/?text=' + encodeURIComponent(t('inviteMsg', { url: inviteUrl(i.token) }));
      return '<div class="invite-row invite-link"><span class="small">' + t('pending') + ' · ' + esc(ago(i.created_at)) +
        ' · <button class="link-btn" data-a="cancelinvite" data-v="' + i.id + '">' + t('cancel') + '</button></span>' +
        '<span class="invite-actions"><a class="primary-btn wa-btn" href="' + wa + '" target="_blank" rel="noopener">' + t('sendWhatsApp') + '</a>' +
        '<button class="ghost-btn" data-a="copyinvite" data-v="' + esc(i.token) + '">' + t('copyLink') + '</button></span></div>';
    }).join('');
    return h + '<div class="small">' + t('inviteHint') + '</div></div>';
  }


  function requestsView() {
    var uid = state.me.id;
    var incoming = state.requests.filter(function (r) { return r.to_user === uid; });
    var outgoing = state.requests.filter(function (r) { return r.from_user === uid; });
    var h = incoming.map(function (r) {
      var p = friend(r.from_user);
      return '<div class="panel request"><div class="feed-head"><span class="face-sm">' + esc(p.emoji) + '</span>' +
        '<div class="feed-text"><b>' + esc(p.name) + '</b> <span class="small">@' + esc(p.username) + '</span> ' + t('wantsFriend') + '</div></div>' +
        '<div class="two"><button class="primary-btn" data-a="acceptreq" data-v="' + r.from_user + '">' + t('accept') + '</button>' +
        '<button class="ghost-btn" data-a="dropreq" data-v="' + r.from_user + '">' + t('reject') + '</button></div></div>';
    }).join('');
    h += '<details class="add-friend"' + (state.addOpen ? ' open' : '') + '><summary data-a="addtoggle"><span>' + t('addExisting') + '</span>' + ICON.chevronDown + '</summary>' +
      '<form class="invite-form" data-form="addfriend"><input class="text-input" name="username" placeholder="' + t('usernameNoAt') + '" autocapitalize="none" required>' +
      '<button class="primary-btn" type="submit"' + (state.busy ? ' disabled' : '') + '>' + t('ask') + '</button></form>' +
      '<div class="small">' + t('requestHint') + '</div>' +
      outgoing.map(function (r) {
        var p = friend(r.to_user);
        return '<div class="invite-row"><span>' + esc(p.name) + ' <span class="small">@' + esc(p.username) + '</span></span>' +
          '<span class="small">' + t('waiting') + ' · <button class="link-btn" data-a="dropreq" data-v="' + r.to_user + '">' + t('cancel') + '</button></span></div>';
      }).join('') + '</details>';
    return h;
  }

  async function reload() {
    try { await loadAll(); } catch (e) { fail(e); }
    render();
  }

  function friendsView() {
    var h = '<h1>' + t('friendsTitle') + '</h1><div class="friends-row noscroll">' +
      [{ id: '', name: t('everyone'), emoji: '✦' }].concat(state.friends).map(function (f) {
        var on = (state.friend || '') === f.id;
        return '<button class="friend" data-a="friend" data-v="' + f.id + '" aria-pressed="' + on + '"><span class="face">' + esc(f.emoji) + '</span>' + esc(f.name) + '</button>';
      }).join('') +
      '<button class="friend" data-a="invite" aria-expanded="' + state.showInvite + '"><span class="face add">' + ICON.plus + '</span>' + t('invite') + '</button></div>';
    if (state.showInvite) h += inviteView();
    h += requestsView();
    if (!state.friends.length) return h + reliSays(t('noFriendsVoice'), t('noFriends'));
    var feed = state.friendsEntries.filter(function (e) {
      return (!state.friend || e.user_id === state.friend) && e.status !== 'want' && passes(view(keyOf(e)));
    }).slice(0, 60);
    if (!feed.length) return h + '<div class="empty">' + t(state.friend ? 'noFeed' : 'noFeedFiltered') + '</div>';
    return h + feed.map(function (e) {
      var x = view(keyOf(e)), fr = friend(e.user_id);
      var verb = e.status === 'watching' ? t('isWatching') : t('saw');
      var mine = x.status === 'watched' ? t('youRated', { score: rep(state.me.emoji, x.rating) }) : x.status === 'watching' ? t('youWatching') : x.status === 'want' ? t('badgeWant') : t('youDidnt');
      return '<div class="feed-card"><div class="feed-head"><span class="face-sm">' + esc(fr.emoji) + '</span>' +
        '<div class="feed-text"><b>' + esc(fr.name) + '</b> ' + verb + ' <b>' + esc(x.title) + '</b></div><div class="small">' + ago(e.updated_at) + '</div></div>' +
        '<button class="feed-item" data-a="open" data-id="' + x.k + '">' + poster(x, 'swatch', { text: '' }) +
        '<span class="body" style="display:flex;flex-direction:column;gap:4px">' + (e.rating ? score(fr.emoji, e.rating) : e.verdict ? '<span>' + VERDICT_ICON[e.verdict] + '</span>' : '') +
        (e.comment ? '<span class="quote">“' + esc(e.comment) + '”</span>' : '') +
        '<span class="small">' + esc(mine) + '</span></span></button></div>';
    }).join('');
  }

  // Synopsis and people, under the poster. Fetched per language and kept for the session.
  function infoView(x) {
    var d = state.info[x.k + '|' + I.lang];
    if (!d) return '';
    var h = '';
    if (d.overview) h += '<p class="overview">' + esc(d.overview) + '</p>';
    if (d.crew && d.crew.length) h += '<div class="small"><b>' + t(x.type === 'tv' ? 'createdBy' : 'directedBy') + ':</b> ' + esc(d.crew.join(', ')) + '</div>';
    if (d.cast && d.cast.length) h += '<div class="small"><b>' + t('cast') + ':</b> ' + esc(d.cast.join(', ')) + '</div>';
    return h ? '<div class="info">' + h + '</div>' : '';
  }
  async function loadInfo(k) {
    var ik = k + '|' + I.lang;
    if (state.info[ik]) return;
    var p = k.split(':');
    try {
      state.info[ik] = await call('titles', { action: 'info', media_type: p[0], tmdb_id: +p[1], language: I.lang });
      if (state.open === k) render();
    } catch (e) {
      console.error(e);
      state.info[ik] = {};
      if (state.open === k) render();
    }
  }

  function detailView() {
    var x = view(state.open);
    // Everything shows at once: the title data and the synopsis.
    var loaded = !!(state.titles[x.k] && state.titles[x.k].updated_at) && !!state.info[x.k + '|' + I.lang];
    if (!loaded) {
      return '<div class="detail" role="dialog" aria-modal="true" aria-label="' + esc(x.title) + '"><div class="detail-inner">' +
        '<div class="hero"><button class="back" data-a="close" aria-label="' + t('back') + '">' + ICON.back + '</button></div>' +
        '<div class="detail-loading" role="status"><span class="spinner" aria-hidden="true"></span>' + t('loading') + '</div></div></div>';
    }
    var sent = state.recs.filter(function (r) { return r.from_user === state.me.id && keyOf(r) === x.k; }).map(function (r) { return r.to_user; });
    var friendsRates = state.friendsEntries.filter(function (e) { return keyOf(e) === x.k && e.status !== 'want'; });
    var h = '<div class="detail" role="dialog" aria-modal="true" aria-label="' + esc(x.title) + '"><div class="detail-inner">' +
      '<div class="hero"' + (x.poster ? ' style="background-image:url(' + IMG + esc(x.poster) + ')"' : '') + '><button class="back" data-a="close" aria-label="' + t('back') + '">' + ICON.back + '</button></div>' +
      '<div class="detail-body"><div class="detail-top">' + poster(x) +
      '<div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:6px;padding-bottom:4px"><h2>' + esc(x.title) + '</h2>' +
      '<div class="small">' + esc([x.kindLabel, x.year].concat(x.genres).filter(Boolean).join(' · ')) + '</div>' +
      '<div class="pills" style="margin-top:4px"><div class="rating-box"><span>IMDb</span><span>' + x.imdb + '</span></div>' +
      '<div class="rating-box"><span>Rotten T.</span><span>' + x.rt + '</span></div></div></div></div>' + infoView(x);

    // Recomendar es otra acción: no cambia mi videoteca, se la manda a otros.
    // Si ya la vi, recomendarla es lo principal; si no, lo principal es guardarla.
    var saved = x.status === 'watched' || x.status === 'watching', recBlock = '';
    if (state.friends.length) {
      recBlock += '<div class="field"><button class="' + (saved ? 'primary-btn' : 'ghost-btn') + ' rec-btn" data-a="rec" aria-expanded="' + state.recOpen + '">' + ICON.send + t('recShort') + '</button>';
      if (state.recOpen) {
        recBlock += '<div class="panel"><div class="label" aria-hidden="true">' + t('recommendTo') + '</div>' +
          '<div class="chips" role="group" aria-label="' + t('recommendTo') + '">' + state.friends.map(function (f) {
            var done = sent.indexOf(f.id) >= 0;
            return '<button class="send-chip' + (done ? ' is-sent' : '') + '" data-a="send" data-v="' + f.id + '"' + (done ? ' aria-disabled="true"' : '') + '>' +
              (done ? ICON.mini.check : '<span aria-hidden="true">' + esc(f.emoji) + '</span>') + '<span>' + esc(f.name) + '</span></button>';
          }).join('') + '</div>' +
          '<input class="text-input" id="recnote" maxlength="500" placeholder="' + t('noteOptional') + '"></div>';
      }
      if (sent.length) recBlock += '<p class="send-done">' + BADGE_ICON.send + '<span>' + t('youSent', { title: '<b>' + esc(x.title) + '</b>', names: sent.map(function (id) { return esc(friend(id).name); }).join(', ') }) + '</span></p>';
      recBlock += '</div>';
    }
    if (saved) h += recBlock;

    h += '<div class="field"><div class="label">' + t('myStatus') + '</div><div class="status-row">' +
      ['want', 'watching', 'watched'].map(function (s) {
        return '<button data-a="status" data-v="' + s + '" aria-pressed="' + (x.status === s) + '">' + t(s) + '</button>';
      }).join('') + '</div></div>';
    if (!saved) h += recBlock;

    if (x.status === 'watching' && x.type === 'tv') {
      var atLast = x.last && x.season >= x.last;
      // Pick where I'm at straight from the seasons and episodes that are out.
      var where = x.last
        ? '<label><span class="sr-only">' + t('seasonWord') + '</span><select data-a="pickseason">' +
          Object.keys(x.seasons).map(Number).sort(function (a, b) { return a - b; }).map(function (n) {
            return '<option value="' + n + '"' + (n === x.season ? ' selected' : '') + '>T' + n + '</option>';
          }).join('') + '</select></label>' +
          '<label><span class="sr-only">' + t('episodeWord') + '</span><select data-a="pickep">' +
          Array.apply(null, Array(x.out || 1)).map(function (_, i) {
            return '<option value="' + (i + 1) + '"' + (i + 1 === x.ep ? ' selected' : '') + '>E' + (i + 1) + '</option>';
          }).join('') + '</select></label>'
        : '<div class="prog-now">T' + x.season + ' · E' + x.ep + '</div>';
      h += '<div class="prog"><div class="small">' + t('upTo') + (x.eps ? ' · ' + t('epsInSeason', { n: x.eps }) : '') + '</div>' +
        '<div class="prog-row"><div class="prog-pick">' + where + '</div>' +
        '<div class="steps"><button class="step" data-a="ep" data-v="-1" aria-label="' + t('prevEp') + '">−</button>' +
        '<button class="step primary" data-a="ep" data-v="1" aria-label="' + t('nextEp') + '">+</button></div></div>' +
        (nextEpText(x) ? '<div class="small">' + esc(nextEpText(x)) + '</div>' : '') + '</div>';
    }
    if (x.news) {
      h += '<div class="prog"><div class="prog-now">' + esc(newsText(x.news)) + '</div>' +
        (x.news.out ? '<button class="ghost-btn" data-a="resume">' + t('startSeason', { n: x.news.season }) + '</button>' : '') + '</div>';
    }

    if (x.status === 'watched' || x.status === 'watching') {
      h += '<div class="field"><div class="label">' + t('liked') + '</div><div class="status-row">' +
        ['yes', 'meh', 'no'].map(function (v) {
          return '<button data-a="verdict" data-v="' + v + '" aria-pressed="' + (x.verdict === v) + '">' + VERDICT_ICON[v] + ' ' + t('verdict_' + v) + '</button>';
        }).join('') + '</div></div>';
      if (x.verdict) {
        h += '<div class="field"><div class="label">' + t('sumUp') + '</div><div class="chips">' +
          TAGS[x.verdict].map(function (tg) {
            return '<button class="chip" data-a="tag" data-v="' + tg + '" aria-pressed="' + (x.tag === tg) + '">' + esc(tagLabel(tg)) + '</button>';
          }).join('') + '</div></div>';
      }
      h += '<div class="field"><div class="label">' + t('myRating') + '</div><div class="rate">' +
        [1, 2, 3, 4, 5].map(function (n) {
          return '<button class="' + (n <= x.rating ? 'on' : '') + '" data-a="rate" data-v="' + n + '" aria-pressed="' + (n === x.rating) + '" aria-label="' + t('rateN', { n: n }) + '">' + esc(state.me.emoji) + '</button>';
        }).join('') + '</div></div>';
      if (state.friends.length) {
        h += '<div class="field"><div class="label">' + t('watchedWith') + '</div><div class="chips">' + state.friends.map(function (f) {
          return '<button class="chip" data-a="with" data-v="' + f.id + '" aria-pressed="' + (x.watchedWith.indexOf(f.id) >= 0) + '">' + esc(f.emoji + ' ' + f.name) + '</button>';
        }).join('') + '</div><div class="small">' + t('watchedWithHint') + '</div></div>';
      }
      h += '<div class="field"><div class="label">' + t('watchedOn') + '</div><div class="two">' +
        '<label><span class="sr-only">' + t('platform') + '</span><select data-a="platform"><option value="">' + t('platform') + '</option>' +
        D.platforms.map(function (p) { return '<option value="' + esc(p) + '"' + (p === x.platform ? ' selected' : '') + '>' + esc(platLabel(p)) + '</option>'; }).join('') + '</select></label>' +
        '<label><span class="sr-only">' + t('country') + '</span><select data-a="country">' + countryOptions(x.country || state.me.country) + '</select></label>' +
        '</div><div class="small">' + t('watchedOnHint') + '</div></div>';
      h += '<label class="field"><span class="label">' + t('myTake') + '</span><textarea data-a="comment" rows="3" maxlength="2000" placeholder="' + t('myTakeHint') + '">' + esc(x.comment) + '</textarea></label>';
    }
    if (x.status) {
      h += '<label class="check"><input type="checkbox" data-a="private"' + (x.isPrivate ? ' checked' : '') + '> ' + t('private') + '</label>';
    }

    if (friendsRates.length) {
      h += '<div class="field"><div class="label">' + t('yourFriends') + '</div>' + friendsRates.map(function (e) {
        var fr = friend(e.user_id);
        return '<div class="friend-rate"><span class="face-sm">' + esc(fr.emoji) + '</span><div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:2px">' +
          '<div style="display:flex;justify-content:space-between;align-items:center"><b>' + esc(fr.name) + '</b>' + (e.rating ? score(fr.emoji, e.rating) : '<span class="small">' + t(e.status) + '</span>') + '</div>' +
          (e.verdict ? '<span class="take">' + esc(take(e)) + '</span>' : '') +
          (e.comment ? '<div class="quote plain">“' + esc(e.comment) + '”</div>' : '') + '</div></div>';
      }).join('') + '</div>';
    }

    var where = streaming(x);
    h += '<div class="field"><div class="label">' + t('whereToWatch', { country: esc(I.country(state.me.country)) }) + '</div><div class="chips">' +
      (where.length ? where.map(function (p) { return '<span class="pill big">' + esc(p) + '</span>'; }).join('') :
        '<span class="small">' + t('noStreaming') + '</span>') + '</div></div>';

    h += '<div class="footer-note">' + t('credits') + '</div></div></div></div>';
    return h;
  }

  function nav() {
    var unread = state.recs.filter(function (r) { return r.to_user === state.me.id && !r.seen_at; }).length;
    return '<nav class="nav" aria-label="' + t('sections') + '">' +
      [['lib', t('library')], ['rec', t('forYou')], ['fr', t('friends')]].map(function (tab) {
        var dot = tab[0] === 'rec' && unread ? '<span class="dot" aria-label="' + t('newRecs', { n: unread }) + '"></span>' : '';
        return '<button data-a="tab" data-v="' + tab[0] + '"' + (state.tab === tab[0] ? ' aria-current="page"' : '') + '>' + ICON[tab[0]] + tab[1] + dot + '</button>';
      }).join('') + '</nav>';
  }

  // ---------- render ----------
  var root = document.getElementById('app');
  // While typing, only the list under the search box changes. Rebuilding the input on every
  // key made phone keyboards drop letters and autocorrect.
  function renderContent() {
    var main = root.querySelector('main.content');
    if (!main || state.open || !document.getElementById('q')) return render();
    main.innerHTML = state.q.trim() ? searchView() : state.tab === 'lib' ? libView() : state.tab === 'rec' ? recView() : friendsView();
  }

  function render() {
    var active = document.activeElement;
    var keep = active && active.id && (active.id === 'q' || active.id === 'recnote')
      ? { id: active.id, value: active.value, start: active.selectionStart, end: active.selectionEnd } : null;
    // Every render replaces the screen, so remember which control had focus to put it back.
    var again = !keep && active && root.contains(active) && active.dataset && active.dataset.a ? focusKey(active) : null;
    var wasOpen = render.open;
    render.open = state.open;
    var html;
    if (onDesktop()) html = desktopView();
    else if (!state.ready) html = '<div class="shell auth"><div class="auth-box">' + brand(true) + '</div></div>';
    else if (!state.session) html = inviteToken ? signupView() : loginView();
    else if (!state.me) html = '<div class="shell auth"><div class="auth-box">' + brand(true) + '<div class="sub">' + t('loading') + '</div></div></div>';
    else if (state.onboarding) html = onboardingView();
    else if (state.showProfile) html = profileView();
    else {
      if (state.a2hs == null) state.a2hs = wantsA2hs();
      var body = state.q.trim() ? searchView() : state.tab === 'lib' ? libView() : state.tab === 'rec' ? recView() : friendsView();
      html = '<div class="shell"' + (state.open ? ' inert' : '') + '>' + header() + '<main class="content">' + body + '</main>' + nav() + '</div>' + (state.open ? detailView() : '');
    }
    if (state.a2hs) html += a2hsView();
    if (state.done) html += '<div class="done" role="status"><div class="done-check">' + ICON.check + '</div><div class="done-text">' + t('doneSeen', { title: esc(state.done) }) + '</div></div>';
    root.innerHTML = html;
    document.body.style.overflow = state.open ? 'hidden' : '';
    if (keep) {
      var el = document.getElementById(keep.id);
      if (el) {
        el.value = keep.value; el.focus();
        try { el.setSelectionRange(keep.start, keep.end); } catch (e) { /* noop */ }
      }
    } else if (state.open && state.open !== wasOpen) {
      focusFirst('.detail .back');
    } else if (!state.open && wasOpen) {
      focusFirst('[data-a="open"][data-id="' + CSS.escape(wasOpen) + '"]');
    } else if (again) {
      focusFirst(again);
    }
  }
  function focusKey(el) {
    return ['a', 'v', 'id'].filter(function (d) { return el.dataset[d] != null; })
      .map(function (d) { return '[data-' + d + '="' + CSS.escape(el.dataset[d]) + '"]'; }).join('');
  }
  function focusFirst(sel) {
    var el = root.querySelector(sel);
    if (el) el.focus({ preventScroll: true });
  }

  // ---------- eventos ----------
  async function openTitle(k, recId) {
    if (!state.open) { try { history.pushState({ reli: 'detail' }, ''); } catch (e) { /* noop */ } }
    state.open = k; state.recOpen = false; render();
    loadInfo(k);
    if (recId) {
      var r = state.recs.filter(function (z) { return String(z.id) === recId; })[0];
      if (r && !r.seen_at) {
        r.seen_at = new Date().toISOString();
        sb.from('recommendations').update({ seen_at: r.seen_at }).eq('id', r.id).then(function (res) { if (res.error) console.error(res.error); });
      }
    }
    try {
      var p = k.split(':');
      await ensureTitle(p[0], +p[1]);
    } catch (e) {
      fail(t('errLoad', { e: e }));
    }
    render();
  }

  root.addEventListener('click', function (ev) {
    var el = ev.target.closest('[data-a]');
    if (!el || el.tagName === 'SELECT' || el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') return;
    if (el.getAttribute('aria-disabled') === 'true') return;
    var a = el.dataset.a, v = el.dataset.v, k = el.dataset.id || state.open;
    var x;
    switch (a) {
      case 'layout': state.layout = v; localStorage.setItem('reli-layout', v); break;
      case 'resuggest': state.suggestFor = ''; loadSuggest(); break;
      case 'tab': state.tab = v; window.scrollTo(0, 0); if (v === 'rec') loadSuggest(); break;
      case 'type': state.type = v; break;
      case 'desktopok': stored(sessionStorage, 'reli-desktop-ok', '1'); break;
      case 'a2hsclose': state.a2hs = false; stored(localStorage, 'reli-a2hs-seen', '1'); break;
      case 'a2hsopen': state.a2hs = true; break;
      case 'install':
        installEvent.prompt();
        installEvent.userChoice.then(function () { installEvent = null; state.a2hs = false; stored(localStorage, 'reli-a2hs-seen', '1'); render(); });
        return;
      case 'lang': I.set(v); state.genre = 'Todos'; if (state.q.trim()) searchRemote(); break;
      case 'filters': state.showF = !state.showF; break;
      case 'genre': state.genre = v; break;
      case 'plat': state.plat = v; break;
      case 'profile': state.showProfile = !state.showProfile; state.profileError = ''; state.draft = {}; window.scrollTo(0, 0); break;
      case 'pickemoji':
        // En el registro no re-renderizamos: se perderían los campos ya escritos.
        openEmojiPicker(function (u) {
          if (v === 'profile') { saveProfile({ emoji: u }); render(); return; }
          el.querySelector('.emoji-now').textContent = u;
          el.setAttribute('aria-label', t('pickEmojiNow', { emoji: u }));
          el.form.elements.emoji.value = u;
        });
        return;
      case 'logout': sb.auth.signOut(); return;
      case 'clearq': clearSearch(); return;
      case 'open': openTitle(k, el.dataset.rec); return;
      case 'close': closeDetail(); return;
      case 'friend': state.friend = v || null; break;
      case 'invite': state.showInvite = !state.showInvite; break;
      case 'addtoggle': ev.preventDefault(); state.addOpen = !state.addOpen; break;
      case 'acceptreq':
        sb.rpc('accept_friend', { p_user: v }).then(function (r) {
          if (r.error) return fail(r.error);
          toast(t('toastFriends')); reload();
        });
        return;
      case 'dropreq':
        sb.from('friend_requests').delete()
          .or('and(from_user.eq.' + v + ',to_user.eq.' + state.me.id + '),and(from_user.eq.' + state.me.id + ',to_user.eq.' + v + ')')
          .then(function (r) {
            if (r.error) return fail(r.error);
            state.requests = state.requests.filter(function (q) { return q.from_user !== v && q.to_user !== v; });
            render();
          });
        return;
      case 'cancelinvite':
        sb.rpc('cancel_invite', { p_invite: v }).then(function (r) {
          if (r.error) return fail(t('errCancel', { e: r.error.message }));
          state.invites = state.invites.map(function (i) { return i.id === v ? Object.assign({}, i, { status: 'cancelled' }) : i; });
          toast(t('toastCancelled'));
        });
        return;
      case 'newinvite':
        state.busy = true; render();
        sb.rpc('reserve_invite').then(function (r) {
          state.busy = false;
          if (r.error) return fail(t('errInvite', { e: r.error.message.replace(/^Reli: /, '') }));
          state.invites.push(r.data);
          render();
        });
        return;
      case 'copyinvite':
        var link = inviteUrl(v);
        (navigator.clipboard ? navigator.clipboard.writeText(link) : Promise.reject())
          .then(function () { toast(t('toastCopied')); })
          .catch(function () { window.prompt(t('copyLink'), link); });
        return;
      case 'gologin': dropInviteFromUrl(); state.error = ''; state.draft = {}; break;
      case 'status':
        x = view(k);
        if (x.status === v) { removeEntry(k); return; }
        var patch = { status: v };
        if ((v === 'watched' || v === 'watching') && !x.country) patch.watched_country = state.me.country;
        if (v === 'watching' && x.type === 'tv' && !state.mine[k]) { patch.season = 1; patch.episode = 1; }
        // Remember how far the show went, so a later season shows up as new.
        if (v === 'watched' && x.type === 'tv' && x.last) { patch.season = x.last; patch.episode = x.seasons[x.last]; }
        saveEntry(k, patch); return;
      case 'want':
        x = view(k);
        if (x.status === 'want') { removeEntry(k); toast(t('toastUnwanted')); return; }
        if (x.status) return;
        saveEntry(k, { status: 'want' }); toast(t('toastWanted', { title: x.title })); return;
      case 'rate': saveEntry(k, { rating: view(k).rating === +v ? null : +v }); return;
      case 'verdict':
        x = view(k);
        if (x.verdict === v) { saveEntry(k, { verdict: null, tag: null }); return; }
        saveEntry(k, { verdict: v, tag: TAGS[v].indexOf(x.tag) >= 0 ? x.tag : null }); return;
      case 'tag': saveEntry(k, { tag: view(k).tag === v ? null : v }); return;
      case 'verdictf': state.verdict = v || null; state.tag = null; break;
      case 'tagf': state.tag = v || null; break;
      case 'ep':
        x = view(k);
        // Past the last episode out: finished, or up to date if more are coming this season.
        if (+v > 0 && x.out && x.ep >= x.out && x.season >= x.last) {
          if (x.nextEp && x.nextEp.season === x.season) { toast(nextEpText(x) ? t('upToDate') + ' ' + nextEpText(x) + '.' : t('upToDate')); return; }
          finished(k, x); return;
        }
        var ep = x.ep + (+v), season = x.season;
        if (x.eps && ep > x.eps && x.seasons[season + 1]) { season += 1; ep = 1; }
        if (ep < 1 && x.seasons[season - 1]) { season -= 1; ep = x.seasons[season]; }
        if (x.out && season === x.season) ep = Math.min(ep, x.out);
        saveEntry(k, { season: season, episode: Math.max(1, ep) }); return;
      case 'resume':
        x = view(k);
        if (x.news && x.news.out) saveEntry(k, { status: 'watching', season: x.news.season, episode: 1 });
        return;
      case 'rec': state.recOpen = !state.recOpen; break;
      case 'with': watchedWith(k, v); return;
      case 'send': sendRec(k, v); return;
      default: return;
    }
    render();
  });

  // "La vi con": lo anoto en mi entrada y, al sumar a alguien, también va a su videoteca.
  async function watchedWith(k, id) {
    var x = view(k), list = x.watchedWith.slice(), on = list.indexOf(id) < 0;
    if (on) list.push(id); else list.splice(list.indexOf(id), 1);
    await saveEntry(k, { watched_with: list });
    if (!on) return;
    var r = await sb.rpc('share_watch', { p_friend: id, p_media_type: x.type, p_tmdb_id: x.id, p_status: x.status });
    if (r.error) return fail(r.error);
    toast(t('toastWatchedWith', { name: friend(id).name }));
  }

  async function sendRec(k, to) {
    var x = view(k);
    var noteEl = document.getElementById('recnote');
    var note = noteEl && noteEl.value.trim() ? noteEl.value.trim() : null;
    var r = await sb.from('recommendations')
      .insert({ from_user: state.me.id, to_user: to, media_type: x.type, tmdb_id: x.id, note: note })
      .select().single();
    if (r.error) return fail(r.error.code === '23505' ? t('alreadySent') : r.error);
    state.recs.unshift(r.data);
    render();
    sentFx(friend(to), x.title);
    setTimeout(checkBadges, 2600);
  }

  root.addEventListener('input', function (ev) {
    var t = ev.target;
    if (t.id === 'q') { state.q = t.value; searchRemote(); renderContent(); }
  });

  root.addEventListener('change', function (ev) {
    var t = ev.target, a = t.dataset.a;
    if (a === 'platform') saveEntry(state.open, { watched_on: t.value || null });
    else if (a === 'country') saveEntry(state.open, { watched_country: t.value });
    else if (a === 'pickseason') saveEntry(state.open, { season: +t.value, episode: 1 });
    else if (a === 'pickep') saveEntry(state.open, { season: view(state.open).season, episode: +t.value });
    else if (a === 'comment') saveEntry(state.open, { comment: t.value.trim() || null });
    else if (a === 'private') saveEntry(state.open, { is_private: t.checked });
    else if (a === 'mycountry') { saveProfile({ country: t.value }); render(); }
    else if (a === 'mylang') { I.set(t.value); state.genre = 'Todos'; render(); }
    else if (a === 'myusername') { saveUsername(t.value); }
    else if (a === 'myname' && t.value.trim()) { saveProfile({ name: t.value.trim() }); }
  });

  root.addEventListener('submit', async function (ev) {
    ev.preventDefault();
    var form = ev.target, f = new FormData(form), kind = form.dataset.form;
    if (kind === 'login' || kind === 'onboard' || kind === 'signup') { state.draft = {}; f.forEach(function (v, k) { if (k !== 'password') state.draft[k] = v; }); }
    state.busy = true; state.error = ''; render();
    try {
      if (kind === 'login') {
        var r = await sb.auth.signInWithPassword({ email: f.get('email'), password: f.get('password') });
        if (r.error) state.error = r.error.status === 400 ? t('badLogin') : r.error.message;
      } else if (kind === 'onboard') {
        var patch = { name: f.get('name').trim(), username: f.get('username').trim().toLowerCase(), emoji: f.get('emoji').trim(), country: f.get('country') };
        var u = await sb.from('profiles').update(patch).eq('id', state.me.id);
        if (u.error) throw u.error.code === '23505' ? t('usernameTaken') : u.error.message;
        Object.assign(state.me, patch);
        state.onboarding = false;
      } else if (kind === 'addfriend') {
        var name = f.get('username').trim().replace(/^@/, '').toLowerCase();
        var found = await sb.rpc('find_profile', { p_username: name });
        if (found.error) throw found.error.message;
        var person = found.data[0];
        if (!person) throw t('notFoundUser', { name: name });
        if (person.id === state.me.id) throw t('thatsYou');
        var req = await sb.rpc('request_friend', { p_user: person.id });
        if (req.error) throw req.error.message;
        toast(t(req.data === 'friends' ? 'toastAlreadyFriends' : 'toastRequest', { name: person.name }));
        state.draft = {};
        await loadAll();
      } else if (kind === 'signup') {
        var signupEmail = f.get('email').trim().toLowerCase();
        try {
          await call('redeem-invite', {
            token: inviteToken, email: signupEmail, password: f.get('password'),
            name: f.get('name').trim(), username: f.get('username').trim().toLowerCase()
          });
        } catch (code) {
          var known = { invalid_invite: 'inviteInvalid', email_taken: 'errEmailTaken', weak_password: 'errWeakPassword',
            invalid_email: 'errInvalidEmail', invalid_username: 'errInvalidUsername', username_taken: 'usernameTaken' };
          if (code === 'invalid_invite') state.inviteInfo = { valid: false };
          throw known[code] ? t(known[code]) : code;
        }
        dropInviteFromUrl();
        state.draft = {};
        var s2 = await sb.auth.signInWithPassword({ email: signupEmail, password: f.get('password') });
        if (s2.error) throw s2.error.message;
      }
    } catch (e) {
      if (kind === 'addfriend') fail(String(e));
      else state.error = String(e);
    }
    state.busy = false;
    render();
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Escape') return;
    if (state.open) closeDetail();
    else if (ev.target.id === 'q' && state.q) { ev.preventDefault(); clearSearch(); }
  });
  function clearSearch() {
    var q = document.getElementById('q');
    if (q) q.value = '';
    state.q = ''; state.results = null; render();
    q = document.getElementById('q');
    if (q) q.focus();
  }

  // Back closes the detail: the phone's back button, the browser's swipe back, or ours.
  function closeDetail() {
    if (!state.open) return;
    if (history.state && history.state.reli === 'detail') { history.back(); return; }
    state.open = null; render();
  }
  window.addEventListener('popstate', function () {
    if (state.open) { state.open = null; render(); }
  });
  // Swipe right from the left edge to go back, like a native app (installed apps have no browser swipe).
  var swipe = null;
  root.addEventListener('touchstart', function (ev) {
    var panel = ev.target.closest && ev.target.closest('.detail');
    var tch = ev.touches[0];
    swipe = panel && tch.clientX < 32 ? { panel: panel, x: tch.clientX, y: tch.clientY, dx: 0, on: false } : null;
  }, { passive: true });
  root.addEventListener('touchmove', function (ev) {
    if (!swipe) return;
    var tch = ev.touches[0], dx = tch.clientX - swipe.x, dy = tch.clientY - swipe.y;
    if (!swipe.on && Math.abs(dy) > Math.abs(dx)) { swipe = null; return; }
    swipe.on = dx > 8; swipe.dx = Math.max(0, dx);
    if (swipe.on) { swipe.panel.style.transition = 'none'; swipe.panel.style.transform = 'translateX(' + swipe.dx + 'px)'; }
  }, { passive: true });
  root.addEventListener('touchend', function () {
    if (!swipe) return;
    var s2 = swipe; swipe = null;
    if (!s2.on) return;
    s2.panel.style.transition = 'transform 180ms ease-out';
    if (s2.dx > window.innerWidth * 0.3) {
      s2.panel.style.transform = 'translateX(100%)';
      setTimeout(closeDetail, 170);
    } else s2.panel.style.transform = '';
  });

  // ---------- arranque ----------
  var loadedFor = null;
  sb.auth.onAuthStateChange(function (event, session) {
    if (!session) {
      loadedFor = null;
      state = fresh(); state.ready = true; render();
      if (inviteToken) {
        sb.rpc('invite_info', { p_token: inviteToken }).then(function (res) {
          state.inviteInfo = (res.data && res.data[0]) || { valid: false };
          render();
        });
      }
      return;
    }
    state.session = session;
    if (inviteToken) { dropInviteFromUrl(); setTimeout(function () { toast(t('alreadyIn')); }, 0); }
    if (loadedFor === session.user.id) return;
    loadedFor = session.user.id;
    state.ready = true; render();
    // Fuera del callback: supabase-js pide no esperar otras llamadas acá adentro.
    setTimeout(function () {
      loadAll().then(function () {
        state.onboarding = !state.me.username;
        render();
        checkBadges();
        backfillOrigins().then(refreshShows);
      }).catch(function (e) {
        fail(t('errLoadMine') + (e && e.message ? ' ' + e.message : ''));
      });
    }, 0);
  });
  sb.auth.getSession().then(function (r) {
    if (!r.data.session) { state.ready = true; render(); }
  });
  render();
})();
