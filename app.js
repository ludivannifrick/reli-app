(function () {
  'use strict';
  var D = window.RELI_DATA;
  var C = window.RELI_CONFIG;
  var IMG = 'https://image.tmdb.org/t/p/w342';
  var STATUS_LABEL = { want: 'Quiero verla', watching: 'Viendo', watched: 'Vista' };
  var COUNTRY = {};
  D.countries.forEach(function (c) { COUNTRY[c[0]] = c[1]; });

  // Read before the client clears the hash: an invite link lands here signed in.
  var fromInvite = /type=invite/.test(location.hash);
  var sb = window.supabase.createClient(C.supabaseUrl, C.supabaseKey);

  // ---------- estado ----------
  var state;
  function fresh() {
    return {
      ready: false, session: null, me: null, onboarding: false, busy: false, error: '', draft: {},
      tab: 'lib', q: '', type: 'todo', genre: 'Todos', plat: 'Todas',
      showF: false, showProfile: false, showInvite: false, open: null, friend: null, recOpen: false,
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
  function score(glyph, n) { return '<span class="score">' + rep(glyph, n) + '<span class="off">' + rep(glyph, 5 - n) + '</span></span>'; }
  function key(type, id) { return type + ':' + id; }
  function keyOf(row) { return key(row.media_type, row.tmdb_id); }
  function friend(id) { return state.people[id] || { name: '?', emoji: '🙂' }; }
  function ago(iso) {
    var m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
    if (m < 60) return 'hace ' + Math.max(1, m) + ' min';
    var h = Math.round(m / 60);
    if (h < 24) return 'hace ' + h + ' h';
    var d = Math.round(h / 24);
    if (d === 1) return 'ayer';
    if (d < 30) return 'hace ' + d + ' días';
    return new Date(iso).toLocaleDateString('es-AR', { day: 'numeric', month: 'short' });
  }
  function toast(msg) {
    state.toast = msg; render();
    clearTimeout(toast.t);
    toast.t = setTimeout(function () { state.toast = ''; render(); }, 3500);
  }
  function fail(err) {
    console.error(err);
    toast(typeof err === 'string' ? err : 'Algo salió mal. Probá de nuevo.');
  }

  // Une título + mi entrada en un objeto cómodo para las vistas.
  function view(k) {
    var t = state.titles[k] || {};
    var m = state.mine[k] || {};
    var parts = k.split(':');
    var seasons = t.seasons || {};
    var season = m.season || 1;
    return {
      k: k, type: parts[0], id: +parts[1],
      title: t.title_es || t.original_title || '…',
      year: t.year || '',
      poster: t.poster_path,
      kindLabel: parts[0] === 'tv' ? 'Serie' : 'Película',
      genres: (t.genre_ids || []).map(function (g) { return D.genres[g]; }).filter(function (g, i, a) { return g && a.indexOf(g) === i; }),
      imdb: t.imdb_rating != null ? Number(t.imdb_rating).toFixed(1) : '—',
      rt: t.rt_score != null ? t.rt_score + '%' : '—',
      providers: ((t.providers || {})[state.me.country] || {}),
      seasons: seasons,
      status: m.status || null, rating: m.rating || 0,
      season: season, ep: m.episode || 1, eps: seasons[season] || null,
      platform: m.watched_on || '', country: m.watched_country || '',
      comment: m.comment || '', isPrivate: !!m.is_private, updated: m.updated_at
    };
  }
  function streaming(x) { return x.providers.flatrate || x.providers.free || x.providers.ads || []; }
  function passes(x) {
    if (state.type === 'serie' && x.type !== 'tv') return false;
    if (state.type === 'pelicula' && x.type !== 'movie') return false;
    if (state.genre !== 'Todos' && x.genres.indexOf(state.genre) < 0) return false;
    if (state.plat !== 'Todas' && x.platform !== state.plat && streaming(x).indexOf(state.plat) < 0) return false;
    return true;
  }
  function whereText(x) {
    if (!x.platform) return '';
    return x.platform + (x.country && x.country !== state.me.country ? ' · ' + (COUNTRY[x.country] || x.country) : '');
  }
  function poster(x, cls, inner) {
    var bg = x.poster ? 'background-image:url(' + IMG + esc(x.poster) + ')' : '';
    var content = x.poster ? (inner && inner.tag ? inner.tag : '') : (inner && inner.text != null ? inner.text : esc(x.title));
    return '<div class="poster ' + (cls || '') + (x.poster ? ' has-img' : '') + '" style="' + bg + '">' + content + '</div>';
  }

  var ICON = {
    search: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#A8A3B0" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
    filter: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4"/></svg>',
    lib: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="5" height="16" rx="1"/><rect x="10" y="4" width="5" height="16" rx="1"/><path d="M17.5 5.5l3 14"/></svg>',
    rec: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z"/></svg>',
    fr: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14.5c2.4.2 4 1.8 4.5 4.5"/></svg>',
    back: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    plus: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>'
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
    var row = Object.assign({
      user_id: state.me.id, media_type: x.type, tmdb_id: x.id, status: 'want'
    }, prev || {}, patch);
    delete row.created_at; delete row.updated_at;
    state.mine[k] = Object.assign({}, prev || {}, row, { updated_at: new Date().toISOString() });
    render();
    var r = await sb.from('entries').upsert(row, { onConflict: 'user_id,media_type,tmdb_id' });
    if (r.error) { if (prev) state.mine[k] = prev; else delete state.mine[k]; fail(r.error); render(); }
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
    if (q.length < 2) { state.results = null; state.searching = false; return; }
    state.searching = true;
    searchTimer = setTimeout(async function () {
      var seq = ++searchSeq;
      try {
        var d = await call('titles', { action: 'search', query: q });
        if (seq !== searchSeq) return;
        d.results.forEach(function (r) {
          var k = keyOf(r);
          if (!state.titles[k]) state.titles[k] = r;
        });
        state.results = d.results.map(keyOf);
      } catch (e) {
        if (seq === searchSeq) { state.results = []; fail('No pude buscar en TMDB: ' + e); }
      }
      if (seq === searchSeq) { state.searching = false; render(); }
    }, 350);
  }

  // ---------- pantallas de entrada ----------
  function loginView() {
    return '<div class="shell auth"><div class="auth-box">' +
      '<div class="brand big">reli<span>.</span></div>' +
      '<div class="sub">Lo que viste, lo que querés ver y lo que te recomiendan tus amigos.</div>' +
      '<form class="auth-form" data-form="login">' +
      '<label class="field"><span class="small">Mail</span><input class="text-input" type="email" name="email" autocomplete="email" required value="' + esc(state.draft.email || '') + '"></label>' +
      '<label class="field"><span class="small">Contraseña</span><input class="text-input" type="password" name="password" autocomplete="current-password" required></label>' +
      (state.error ? '<div class="error">' + esc(state.error) + '</div>' : '') +
      '<button class="primary-btn" type="submit"' + (state.busy ? ' disabled' : '') + '>' + (state.busy ? 'Entrando…' : 'Entrar') + '</button>' +
      '</form><div class="small center">Reli es solo con invitación. Pedile a un amigo que te invite.</div></div></div>';
  }

  function onboardingView() {
    var me = state.me, d = state.draft;
    return '<div class="shell auth"><div class="auth-box">' +
      '<div class="brand big">reli<span>.</span></div>' +
      '<h1>¡Bienvenida/o!</h1><div class="sub">Completá tu perfil para empezar.</div>' +
      '<form class="auth-form" data-form="onboard">' +
      (fromInvite ? '<label class="field"><span class="small">Elegí una contraseña (mínimo 8)</span><input class="text-input" type="password" name="password" minlength="8" autocomplete="new-password" required></label>' : '') +
      '<label class="field"><span class="small">Tu nombre</span><input class="text-input" name="name" maxlength="40" required value="' + esc(d.name != null ? d.name : me.name) + '"></label>' +
      '<label class="field"><span class="small">Usuario (para que tus amigos te encuentren)</span><input class="text-input" name="username" pattern="[a-z0-9_]{3,20}" maxlength="20" required placeholder="solo minúsculas, números y _" value="' + esc(d.username != null ? d.username : me.username || '') + '"></label>' +
      '<div class="two"><label class="field"><span class="small">Tu emoji para puntuar</span><input class="text-input" name="emoji" maxlength="4" required value="' + esc(d.emoji != null ? d.emoji : me.emoji) + '"></label>' +
      '<label class="field"><span class="small">Tu país</span><select name="country">' + countryOptions(d.country || me.country) + '</select></label></div>' +
      (state.error ? '<div class="error">' + esc(state.error) + '</div>' : '') +
      '<button class="primary-btn" type="submit"' + (state.busy ? ' disabled' : '') + '>Listo</button></form></div></div>';
  }

  function countryOptions(sel) {
    return D.countries.map(function (c) { return '<option value="' + c[0] + '"' + (c[0] === sel ? ' selected' : '') + '>' + esc(c[1]) + '</option>'; }).join('');
  }

  // ---------- vistas ----------
  function header() {
    var nF = (state.genre !== 'Todos' ? 1 : 0) + (state.plat !== 'Todas' ? 1 : 0);
    var h = '<header class="header">' +
      '<div class="brand-row"><div class="brand">reli<span>.</span></div>' +
      '<button class="avatar-btn" data-a="profile" aria-label="Mi perfil" aria-expanded="' + state.showProfile + '">' + esc(state.me.emoji) + '</button></div>';
    if (state.showProfile) {
      h += '<div class="panel">' +
        '<div class="label">Mi perfil · @' + esc(state.me.username) + '</div>' +
        '<label class="field"><span class="small">Mi nombre</span><input class="text-input" data-a="myname" maxlength="40" value="' + esc(state.me.name) + '"></label>' +
        '<div class="two">' +
        '<label class="field"><span class="small">Mi emoji para valorar</span><input class="text-input" data-a="emoji" maxlength="4" value="' + esc(state.me.emoji) + '"></label>' +
        '<label class="field"><span class="small">Mi país</span><select data-a="mycountry">' + countryOptions(state.me.country) + '</select></label>' +
        '</div><div class="small">Tu país se usa por defecto en "La vi en" y para mostrar dónde ver cada cosa.</div>' +
        '<button class="ghost-btn" data-a="logout">Cerrar sesión</button></div>';
    }
    h += '<label class="search">' + ICON.search + '<span class="sr-only">Buscar</span>' +
      '<input id="q" type="search" autocomplete="off" placeholder="¿Ya la vi? Buscá una serie o peli" value="' + esc(state.q) + '">' +
      (state.q ? '<button class="icon-btn" data-a="clearq" aria-label="Borrar búsqueda">×</button>' : '') + '</label>';
    h += '<div class="toolbar"><div class="segmented">' +
      [['todo', 'Todo'], ['serie', 'Series'], ['pelicula', 'Películas']].map(function (t) {
        return '<button data-a="type" data-v="' + t[0] + '" aria-pressed="' + (state.type === t[0]) + '">' + t[1] + '</button>';
      }).join('') + '</div>' +
      '<button class="filters-btn' + (nF ? ' on' : '') + '" data-a="filters" aria-expanded="' + state.showF + '">' + ICON.filter + (nF ? 'Filtros · ' + nF : 'Filtros') + '</button></div>';
    if (state.showF) {
      var genres = {};
      Object.keys(state.mine).concat(state.friendsEntries.map(keyOf)).forEach(function (k) {
        view(k).genres.forEach(function (g) { genres[g] = 1; });
      });
      h += '<div class="panel"><div class="label">Género</div><div class="chips">' +
        ['Todos'].concat(Object.keys(genres).sort()).map(function (g) { return '<button class="chip" data-a="genre" data-v="' + esc(g) + '" aria-pressed="' + (state.genre === g) + '">' + esc(g) + '</button>'; }).join('') +
        '</div><div class="label">Plataforma</div><div class="chips">' +
        ['Todas'].concat(D.platforms.slice(0, 8)).map(function (p) { return '<button class="chip" data-a="plat" data-v="' + esc(p) + '" aria-pressed="' + (state.plat === p) + '">' + esc(p) + '</button>'; }).join('') +
        '</div></div>';
    }
    return h + '</header>';
  }

  function badgeFor(x) {
    if (x.status === 'watched') return ['Ya la viste' + (x.rating ? ' · ' + rep(state.me.emoji, x.rating) : ''), true];
    if (x.status === 'watching') return ['La estás viendo' + (x.type === 'tv' ? ' · T' + x.season + '·E' + x.ep : ''), true];
    if (x.status === 'want') return ['Está en tu lista', false];
    return ['No la viste todavía', false];
  }

  function rowCard(x) {
    var b = badgeFor(x);
    var meta = [x.kindLabel, x.year].filter(Boolean).join(' · ');
    if (state.titles[x.k].updated_at) meta += ' · IMDb ' + x.imdb + ' · RT ' + x.rt;
    return '<button class="row-card" data-a="open" data-id="' + x.k + '">' + poster(x, 'poster-sm') +
      '<div class="body"><div class="row-title">' + esc(x.title) + '</div>' +
      '<div class="small">' + esc(meta) + '</div>' +
      '<div class="badge' + (b[1] ? ' on' : '') + '">' + esc(b[0]) + '</div></div></button>';
  }

  function searchView() {
    var q = norm(state.q.trim());
    var mine = Object.keys(state.mine).map(view).filter(function (x) { return norm(x.title).indexOf(q) >= 0; });
    var mineKeys = mine.map(function (x) { return x.k; });
    var h = '';
    if (mine.length) h += '<div class="section"><div class="small">En tu videoteca</div>' + mine.map(rowCard).join('') + '</div>';
    if (state.searching && !state.results) return h + '<div class="empty">Buscando…</div>';
    var others = (state.results || []).filter(function (k) { return mineKeys.indexOf(k) < 0; }).map(view);
    if (others.length) h += '<div class="section"><div class="small">En TMDB</div>' + others.map(rowCard).join('') + '</div>';
    if (!h) h = '<div class="empty">' + (q.length < 2 ? 'Escribí al menos dos letras.' : 'No encontré nada con ese nombre.') + '</div>';
    return h;
  }

  function libView() {
    var items = Object.keys(state.mine).map(view)
      .sort(function (a, b) { return (b.updated || '') < (a.updated || '') ? -1 : 1; });
    var f = items.filter(passes);
    var watching = f.filter(function (x) { return x.status === 'watching'; });
    var seen = f.filter(function (x) { return x.status === 'watched'; });
    var want = f.filter(function (x) { return x.status === 'want'; });
    var nSeen = items.filter(function (x) { return x.status === 'watched'; }).length;
    var nW = items.filter(function (x) { return x.status === 'watching'; }).length;
    var h = '<div class="title-row"><h1>Mi videoteca</h1><div class="small">' + nSeen + ' vistas · ' + nW + ' en curso</div></div>';
    if (!items.length) {
      return h + '<div class="empty">Todavía no anotaste nada. Buscá arriba una serie o peli que hayas visto y marcala.</div>';
    }
    if (watching.length) {
      h += '<div class="section"><div class="label">Viendo ahora</div>' + watching.map(function (x) {
        var prog = x.type === 'tv' ? 'T' + x.season + ' · E' + x.ep + (x.eps ? ' de ' + x.eps : '') : 'Película';
        var pct = x.eps ? Math.round(x.ep / x.eps * 100) : 0;
        return '<div class="watch-card"><button data-a="open" data-id="' + x.k + '" aria-label="Abrir ' + esc(x.title) + '" class="bare">' + poster(x, 'poster-sm') + '</button>' +
          '<div class="body"><div class="row-title">' + esc(x.title) + '</div>' +
          '<div class="small">' + prog + (whereText(x) ? ' · en ' + esc(whereText(x)) : '') + '</div>' +
          (x.eps ? '<div class="bar"><div style="width:' + pct + '%"></div></div>' : '') + '</div>' +
          (x.type === 'tv' ? '<button class="ghost-btn" data-a="ep" data-id="' + x.k + '" data-v="1">+1 ep</button>' : '') + '</div>';
      }).join('') + '</div>';
    }
    h += '<div class="section"><div class="label">Ya las vi</div>';
    h += seen.length ? '<div class="grid">' + seen.map(function (x) {
      return '<button class="grid-item" data-a="open" data-id="' + x.k + '">' +
        poster(x, '', { tag: '<span class="tag">' + x.kindLabel + '</span>', text: '<span class="tag">' + x.kindLabel + '</span><span>' + esc(x.title) + '</span>' }) +
        score(state.me.emoji, x.rating) + '</button>';
    }).join('') + '</div>' : '<div class="empty">Nada con esos filtros.</div>';
    h += '</div>';
    if (want.length) {
      h += '<div class="section"><div class="label">Quiero ver</div>' + want.map(function (x) {
        return '<button class="dashed" data-a="open" data-id="' + x.k + '"><span style="font-weight:600">' + esc(x.title) + '</span><span class="small">IMDb ' + x.imdb + ' · RT ' + x.rt + '</span></button>';
      }).join('') + '</div>';
    }
    return h;
  }

  function recView() {
    var uid = state.me.id;
    var recs = state.recs.filter(function (r) { return r.to_user === uid && passes(view(keyOf(r))); });
    var h = '<div class="section" style="gap:4px"><h1>Para vos</h1><div class="sub">Lo que te recomendaron tus amigos.</div></div>';
    if (!recs.length) return h + '<div class="empty">Todavía nadie te recomendó nada. Cuando un amigo te mande una serie o peli, aparece acá.</div>';
    return h + recs.map(function (r) {
      var x = view(keyOf(r)), fr = friend(r.from_user);
      var fe = state.friendsEntries.filter(function (e) { return e.user_id === r.from_user && keyOf(e) === x.k; })[0];
      var b = badgeFor(x);
      return '<button class="rec-card' + (r.seen_at ? '' : ' unread') + '" data-a="open" data-id="' + x.k + '" data-rec="' + r.id + '">' + poster(x) +
        '<div class="body"><div class="why">' + esc(fr.emoji + ' ' + fr.name) + ' te la recomendó · ' + ago(r.created_at) + '</div>' +
        '<div class="row-title" style="font-size:16px">' + esc(x.title) + '</div>' +
        '<div class="small">' + esc([x.kindLabel, x.year].concat(x.genres.slice(0, 2)).filter(Boolean).join(' · ')) + '</div>' +
        '<div class="pills"><span class="pill">IMDb ' + x.imdb + '</span><span class="pill">RT ' + x.rt + '</span></div>' +
        (r.note ? '<div class="quote">“' + esc(r.note) + '”</div>' : '') +
        (fe && fe.rating ? '<div class="small">' + esc(fr.name) + ' ' + rep(fr.emoji, fe.rating) + '</div>' : '') +
        '<div class="badge' + (b[1] ? ' on' : '') + '">' + esc(b[0]) + '</div></div></button>';
    }).join('');
  }

  function inviteView() {
    var used = state.invites.filter(function (i) { return i.status !== 'cancelled'; });
    var left = Math.max(0, 3 - used.length);
    var h = '<div class="panel"><div class="label">Invitar · te quedan ' + left + ' de 3</div>';
    if (left) {
      h += '<form class="invite-form" data-form="invite"><input class="text-input" type="email" name="email" placeholder="mail de tu amigo" required>' +
        '<button class="primary-btn" type="submit"' + (state.busy ? ' disabled' : '') + '>' + (state.busy ? 'Enviando…' : 'Invitar') + '</button></form>';
    }
    h += used.map(function (i) {
      return '<div class="invite-row"><span>' + esc(i.email) + '</span>' +
        (i.status === 'accepted' ? '<span class="small">Aceptó ✓</span>' :
          '<span class="small">Pendiente · <button class="link-btn" data-a="cancelinvite" data-v="' + i.id + '">cancelar</button></span>') + '</div>';
    }).join('');
    return h + '<div class="small">Le llega un mail con un link para crear su cuenta. Si cancelás una pendiente, recuperás el lugar.</div></div>';
  }

  function requestsView() {
    var uid = state.me.id;
    var incoming = state.requests.filter(function (r) { return r.to_user === uid; });
    var outgoing = state.requests.filter(function (r) { return r.from_user === uid; });
    var h = incoming.map(function (r) {
      var p = friend(r.from_user);
      return '<div class="panel request"><div class="feed-head"><span class="face-sm">' + esc(p.emoji) + '</span>' +
        '<div class="feed-text"><b>' + esc(p.name) + '</b> <span class="small">@' + esc(p.username) + '</span> quiere ser tu amigo/a</div></div>' +
        '<div class="two"><button class="primary-btn" data-a="acceptreq" data-v="' + r.from_user + '">Aceptar</button>' +
        '<button class="ghost-btn" data-a="dropreq" data-v="' + r.from_user + '">Rechazar</button></div></div>';
    }).join('');
    h += '<details class="add-friend"' + (state.addOpen ? ' open' : '') + '><summary data-a="addtoggle">Agregar a alguien que ya está en Reli</summary>' +
      '<form class="invite-form" data-form="addfriend"><input class="text-input" name="username" placeholder="usuario, sin @" autocapitalize="none" required>' +
      '<button class="primary-btn" type="submit"' + (state.busy ? ' disabled' : '') + '>Pedir</button></form>' +
      '<div class="small">Le llega tu solicitud y son amigos cuando la acepta.</div>' +
      outgoing.map(function (r) {
        var p = friend(r.to_user);
        return '<div class="invite-row"><span>' + esc(p.name) + ' <span class="small">@' + esc(p.username) + '</span></span>' +
          '<span class="small">Esperando · <button class="link-btn" data-a="dropreq" data-v="' + r.to_user + '">cancelar</button></span></div>';
      }).join('') + '</details>';
    return h;
  }

  async function reload() {
    try { await loadAll(); } catch (e) { fail(e); }
    render();
  }

  function friendsView() {
    var h = '<h1>Amigos</h1><div class="friends-row noscroll">' +
      [{ id: '', name: 'Todos', emoji: '✦' }].concat(state.friends).map(function (f) {
        var on = (state.friend || '') === f.id;
        return '<button class="friend" data-a="friend" data-v="' + f.id + '" aria-pressed="' + on + '"><span class="face">' + esc(f.emoji) + '</span>' + esc(f.name) + '</button>';
      }).join('') +
      '<button class="friend" data-a="invite" aria-expanded="' + state.showInvite + '"><span class="face add">' + ICON.plus + '</span>Invitar</button></div>';
    if (state.showInvite) h += inviteView();
    h += requestsView();
    if (!state.friends.length) return h + '<div class="empty">Todavía no tenés amigos en Reli. Invitá hasta 3 personas con el botón de arriba.</div>';
    var feed = state.friendsEntries.filter(function (e) {
      return (!state.friend || e.user_id === state.friend) && e.status !== 'want' && passes(view(keyOf(e)));
    }).slice(0, 60);
    if (!feed.length) return h + '<div class="empty">Tus amigos todavía no anotaron nada' + (state.friend ? '' : ' con esos filtros') + '.</div>';
    return h + feed.map(function (e) {
      var x = view(keyOf(e)), fr = friend(e.user_id);
      var verb = e.status === 'watching' ? 'está viendo' : 'vio';
      var mine = x.status === 'watched' ? 'Vos: ' + rep(state.me.emoji, x.rating) : x.status === 'watching' ? 'Vos la estás viendo' : x.status === 'want' ? 'Está en tu lista' : 'Vos no la viste';
      return '<div class="feed-card"><div class="feed-head"><span class="face-sm">' + esc(fr.emoji) + '</span>' +
        '<div class="feed-text"><b>' + esc(fr.name) + '</b> ' + verb + ' <b>' + esc(x.title) + '</b></div><div class="small">' + ago(e.updated_at) + '</div></div>' +
        '<button class="feed-item" data-a="open" data-id="' + x.k + '">' + poster(x, 'swatch', { text: '' }) +
        '<span class="body" style="display:flex;flex-direction:column;gap:4px">' + (e.rating ? score(fr.emoji, e.rating) : '') +
        (e.comment ? '<span class="quote">“' + esc(e.comment) + '”</span>' : '') +
        '<span class="small">' + esc(mine) + '</span></span></button></div>';
    }).join('');
  }

  function detailView() {
    var x = view(state.open);
    var loaded = !!(state.titles[x.k] && state.titles[x.k].updated_at);
    var sent = state.recs.filter(function (r) { return r.from_user === state.me.id && keyOf(r) === x.k; }).map(function (r) { return r.to_user; });
    var friendsRates = state.friendsEntries.filter(function (e) { return keyOf(e) === x.k && e.status !== 'want'; });
    var h = '<div class="detail" role="dialog" aria-modal="true" aria-label="' + esc(x.title) + '"><div class="detail-inner">' +
      '<div class="hero"' + (x.poster ? ' style="background-image:url(' + IMG + esc(x.poster) + ')"' : '') + '><button class="back" data-a="close" aria-label="Volver">' + ICON.back + '</button></div>' +
      '<div class="detail-body"><div class="detail-top">' + poster(x) +
      '<div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:6px;padding-bottom:4px"><h2>' + esc(x.title) + '</h2>' +
      '<div class="small">' + esc([x.kindLabel, x.year].concat(x.genres).filter(Boolean).join(' · ')) + '</div>' +
      '<div class="pills" style="margin-top:4px"><div class="rating-box"><span>IMDb</span><span>' + x.imdb + '</span></div>' +
      '<div class="rating-box"><span>Rotten T.</span><span>' + x.rt + '</span></div></div></div></div>';

    if (!loaded) return h + '<div class="empty">Cargando…</div></div></div></div>';

    h += '<div class="field"><div class="label">Mi estado</div><div class="status-row">' +
      ['want', 'watching', 'watched'].map(function (s) {
        return '<button data-a="status" data-v="' + s + '" aria-pressed="' + (x.status === s) + '">' + STATUS_LABEL[s] + '</button>';
      }).join('') + '</div></div>';

    if (x.status === 'watching' && x.type === 'tv') {
      h += '<div class="prog"><div><div class="small">Voy por</div><div style="font-size:18px;font-weight:700">T' + x.season + ' · E' + x.ep + (x.eps ? ' de ' + x.eps : '') + '</div></div>' +
        '<div style="display:flex;gap:8px"><button class="step" data-a="season" aria-label="Temporada siguiente" title="Temporada siguiente">T+</button>' +
        '<button class="step" data-a="ep" data-v="-1" aria-label="Episodio anterior">−</button>' +
        '<button class="step primary" data-a="ep" data-v="1" aria-label="Episodio siguiente">+</button></div></div>';
    }

    if (x.status === 'watched' || x.status === 'watching') {
      h += '<div class="field"><div class="label">Mi valoración</div><div class="rate">' +
        [1, 2, 3, 4, 5].map(function (n) {
          return '<button class="' + (n <= x.rating ? 'on' : '') + '" data-a="rate" data-v="' + n + '" aria-label="Valorar ' + n + ' de 5">' + esc(state.me.emoji) + '</button>';
        }).join('') + '</div></div>';
      h += '<div class="field"><div class="label">La vi en</div><div class="two">' +
        '<label><span class="sr-only">Plataforma</span><select data-a="platform"><option value="">Plataforma</option>' +
        D.platforms.map(function (p) { return '<option' + (p === x.platform ? ' selected' : '') + '>' + esc(p) + '</option>'; }).join('') + '</select></label>' +
        '<label><span class="sr-only">País</span><select data-a="country">' + countryOptions(x.country || state.me.country) + '</select></label>' +
        '</div><div class="small">El país arranca en el tuyo. Cambialo si la viste en otro lado.</div></div>';
      h += '<label class="field"><span class="label">Qué me pareció</span><textarea data-a="comment" rows="3" maxlength="2000" placeholder="Escribí algo para vos (o tus amigos)">' + esc(x.comment) + '</textarea></label>';
    }
    if (x.status) {
      h += '<label class="check"><input type="checkbox" data-a="private"' + (x.isPrivate ? ' checked' : '') + '> Solo para mí (mis amigos no la ven)</label>';
    }

    if (friendsRates.length) {
      h += '<div class="field"><div class="label">Tus amigos</div>' + friendsRates.map(function (e) {
        var fr = friend(e.user_id);
        return '<div class="friend-rate"><span class="face-sm">' + esc(fr.emoji) + '</span><div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:2px">' +
          '<div style="display:flex;justify-content:space-between;align-items:center"><b>' + esc(fr.name) + '</b>' + (e.rating ? score(fr.emoji, e.rating) : '<span class="small">' + STATUS_LABEL[e.status] + '</span>') + '</div>' +
          (e.comment ? '<div class="quote" style="font-style:normal">“' + esc(e.comment) + '”</div>' : '') + '</div></div>';
      }).join('') + '</div>';
    }

    var where = streaming(x);
    h += '<div class="field"><div class="label">Dónde verla en ' + esc(COUNTRY[state.me.country] || state.me.country) + '</div><div class="chips">' +
      (where.length ? where.map(function (p) { return '<span class="pill" style="padding:6px 12px;font-size:13px">' + esc(p) + '</span>'; }).join('') :
        '<span class="small">Sin datos de streaming para tu país.</span>') + '</div></div>';

    if (state.friends.length) {
      h += '<div class="field"><button class="primary-btn" data-a="rec" aria-expanded="' + state.recOpen + '">Recomendar a un amigo</button>';
      if (state.recOpen) {
        h += '<input class="text-input" id="recnote" maxlength="500" placeholder="Una nota (opcional)">' +
          '<div class="chips">' + state.friends.map(function (f) {
            var done = sent.indexOf(f.id) >= 0;
            return '<button class="send-chip' + (done ? ' done' : '') + '" data-a="send" data-v="' + f.id + '"' + (done ? ' disabled' : '') + '>' + esc(f.emoji + ' ' + f.name) + (done ? ' ✓' : '') + '</button>';
          }).join('') + '</div>';
      }
      if (sent.length) h += '<div class="note">Le mandaste ' + esc(x.title) + ' a ' + sent.map(function (id) { return esc(friend(id).name); }).join(', ') + '.</div>';
      h += '</div>';
    }
    h += '<div class="footer-note">Datos de TMDB · Plataformas de JustWatch</div></div></div></div>';
    return h;
  }

  function nav() {
    var unread = state.recs.filter(function (r) { return r.to_user === state.me.id && !r.seen_at; }).length;
    return '<nav class="nav" aria-label="Secciones">' +
      [['lib', 'Mi videoteca'], ['rec', 'Para vos'], ['fr', 'Amigos']].map(function (t) {
        var dot = t[0] === 'rec' && unread ? '<span class="dot" aria-label="' + unread + ' nuevas"></span>' : '';
        return '<button data-a="tab" data-v="' + t[0] + '"' + (state.tab === t[0] ? ' aria-current="page"' : '') + '>' + ICON[t[0]] + t[1] + dot + '</button>';
      }).join('') + '</nav>';
  }

  // ---------- render ----------
  var root = document.getElementById('app');
  function render() {
    var active = document.activeElement;
    var keep = active && active.id && (active.id === 'q' || active.id === 'recnote')
      ? { id: active.id, value: active.value, start: active.selectionStart, end: active.selectionEnd } : null;
    var html;
    if (!state.ready) html = '<div class="shell auth"><div class="auth-box"><div class="brand big">reli<span>.</span></div></div></div>';
    else if (!state.session) html = loginView();
    else if (!state.me) html = '<div class="shell auth"><div class="auth-box"><div class="brand big">reli<span>.</span></div><div class="sub">Cargando…</div></div></div>';
    else if (state.onboarding) html = onboardingView();
    else {
      var body = state.q.trim() ? searchView() : state.tab === 'lib' ? libView() : state.tab === 'rec' ? recView() : friendsView();
      html = '<div class="shell">' + header() + '<main class="content">' + body + '</main>' + nav() + '</div>' + (state.open ? detailView() : '');
    }
    if (state.toast) html += '<div class="toast" role="status">' + esc(state.toast) + '</div>';
    root.innerHTML = html;
    document.body.style.overflow = state.open ? 'hidden' : '';
    if (keep) {
      var el = document.getElementById(keep.id);
      if (el) {
        el.value = keep.value; el.focus();
        try { el.setSelectionRange(keep.start, keep.end); } catch (e) { /* noop */ }
      }
    }
  }

  // ---------- eventos ----------
  async function openTitle(k, recId) {
    state.open = k; state.recOpen = false; render();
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
      fail('No pude cargar los datos: ' + e);
    }
    render();
  }

  root.addEventListener('click', function (ev) {
    var el = ev.target.closest('[data-a]');
    if (!el || el.tagName === 'SELECT' || el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') return;
    var a = el.dataset.a, v = el.dataset.v, k = el.dataset.id || state.open;
    var x;
    switch (a) {
      case 'tab': state.tab = v; window.scrollTo(0, 0); break;
      case 'type': state.type = v; break;
      case 'filters': state.showF = !state.showF; break;
      case 'genre': state.genre = v; break;
      case 'plat': state.plat = v; break;
      case 'profile': state.showProfile = !state.showProfile; break;
      case 'logout': sb.auth.signOut(); return;
      case 'clearq': state.q = ''; state.results = null; break;
      case 'open': openTitle(k, el.dataset.rec); return;
      case 'close': state.open = null; break;
      case 'friend': state.friend = v || null; break;
      case 'invite': state.showInvite = !state.showInvite; break;
      case 'addtoggle': ev.preventDefault(); state.addOpen = !state.addOpen; break;
      case 'acceptreq':
        sb.rpc('accept_friend', { p_user: v }).then(function (r) {
          if (r.error) return fail(r.error);
          toast('¡Ahora son amigos!'); reload();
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
        call('send-invite', { action: 'cancel', invite_id: v })
          .then(function () { state.invites = state.invites.map(function (i) { return i.id === v ? Object.assign({}, i, { status: 'cancelled' }) : i; }); toast('Invitación cancelada.'); })
          .catch(function (e) { fail('No pude cancelarla: ' + e); });
        return;
      case 'status':
        x = view(k);
        if (x.status === v) { removeEntry(k); return; }
        var patch = { status: v };
        if ((v === 'watched' || v === 'watching') && !x.country) patch.watched_country = state.me.country;
        if (v === 'watching' && x.type === 'tv' && !state.mine[k]) { patch.season = 1; patch.episode = 1; }
        saveEntry(k, patch); return;
      case 'rate': saveEntry(k, { rating: +v }); return;
      case 'ep':
        x = view(k);
        var ep = x.ep + (+v), season = x.season;
        if (x.eps && ep > x.eps && x.seasons[season + 1]) { season += 1; ep = 1; }
        if (x.eps) ep = Math.min(ep, x.eps);
        saveEntry(k, { season: season, episode: Math.max(1, ep) }); return;
      case 'season':
        x = view(k);
        saveEntry(k, { season: x.season + 1, episode: 1 }); return;
      case 'rec': state.recOpen = !state.recOpen; break;
      case 'send': sendRec(k, v); return;
      default: return;
    }
    render();
  });

  async function sendRec(k, to) {
    var x = view(k);
    var noteEl = document.getElementById('recnote');
    var note = noteEl && noteEl.value.trim() ? noteEl.value.trim() : null;
    var r = await sb.from('recommendations')
      .insert({ from_user: state.me.id, to_user: to, media_type: x.type, tmdb_id: x.id, note: note })
      .select().single();
    if (r.error) return fail(r.error.code === '23505' ? 'Ya se la habías recomendado.' : r.error);
    state.recs.unshift(r.data);
    toast('Listo, se la mandaste a ' + friend(to).name + '.');
  }

  root.addEventListener('input', function (ev) {
    var t = ev.target;
    if (t.id === 'q') { state.q = t.value; searchRemote(); render(); }
  });

  root.addEventListener('change', function (ev) {
    var t = ev.target, a = t.dataset.a;
    if (a === 'platform') saveEntry(state.open, { watched_on: t.value || null });
    else if (a === 'country') saveEntry(state.open, { watched_country: t.value });
    else if (a === 'comment') saveEntry(state.open, { comment: t.value.trim() || null });
    else if (a === 'private') saveEntry(state.open, { is_private: t.checked });
    else if (a === 'mycountry') { saveProfile({ country: t.value }); render(); }
    else if (a === 'emoji' && t.value.trim()) { saveProfile({ emoji: t.value.trim() }); render(); }
    else if (a === 'myname' && t.value.trim()) { saveProfile({ name: t.value.trim() }); }
  });

  root.addEventListener('submit', async function (ev) {
    ev.preventDefault();
    var form = ev.target, f = new FormData(form), kind = form.dataset.form;
    if (kind === 'login' || kind === 'onboard') { state.draft = {}; f.forEach(function (v, k) { if (k !== 'password') state.draft[k] = v; }); }
    state.busy = true; state.error = ''; render();
    try {
      if (kind === 'login') {
        var r = await sb.auth.signInWithPassword({ email: f.get('email'), password: f.get('password') });
        if (r.error) state.error = r.error.status === 400 ? 'Mail o contraseña incorrectos.' : r.error.message;
      } else if (kind === 'onboard') {
        if (f.get('password')) {
          var p = await sb.auth.updateUser({ password: f.get('password') });
          if (p.error) throw p.error.message;
          fromInvite = false;
        }
        var patch = { name: f.get('name').trim(), username: f.get('username').trim().toLowerCase(), emoji: f.get('emoji').trim(), country: f.get('country') };
        var u = await sb.from('profiles').update(patch).eq('id', state.me.id);
        if (u.error) throw u.error.code === '23505' ? 'Ese usuario ya está tomado, probá otro.' : u.error.message;
        Object.assign(state.me, patch);
        state.onboarding = false;
      } else if (kind === 'addfriend') {
        var name = f.get('username').trim().replace(/^@/, '').toLowerCase();
        var found = await sb.rpc('find_profile', { p_username: name });
        if (found.error) throw found.error.message;
        var person = found.data[0];
        if (!person) throw 'No encontré a @' + name + '.';
        if (person.id === state.me.id) throw 'Ese usuario sos vos.';
        var req = await sb.rpc('request_friend', { p_user: person.id });
        if (req.error) throw req.error.message;
        toast(req.data === 'friends' ? '¡Ya son amigos con ' + person.name + '!' : 'Listo, le mandaste la solicitud a ' + person.name + '.');
        state.draft = {};
        await loadAll();
      } else if (kind === 'invite') {
        var email = f.get('email').trim().toLowerCase();
        await call('send-invite', { email: email });
        var inv = await sb.from('invites').select('*').order('created_at');
        if (!inv.error) state.invites = inv.data;
        toast('Listo, le mandamos la invitación a ' + email + '.');
      }
    } catch (e) {
      if (kind === 'invite') fail('No pude invitar: ' + e);
      else if (kind === 'addfriend') fail(String(e));
      else state.error = String(e);
    }
    state.busy = false;
    render();
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && state.open) { state.open = null; render(); }
  });

  // ---------- arranque ----------
  var loadedFor = null;
  sb.auth.onAuthStateChange(function (event, session) {
    if (!session) {
      loadedFor = null;
      state = fresh(); state.ready = true; render();
      return;
    }
    state.session = session;
    if (loadedFor === session.user.id) return;
    loadedFor = session.user.id;
    state.ready = true; render();
    // Fuera del callback: supabase-js pide no esperar otras llamadas acá adentro.
    setTimeout(function () {
      loadAll().then(function () {
        state.onboarding = fromInvite || !state.me.username;
        render();
      }).catch(function (e) {
        fail('No pude cargar tus datos.' + (e && e.message ? ' ' + e.message : ''));
      });
    }, 0);
  });
  sb.auth.getSession().then(function (r) {
    if (!r.data.session) { state.ready = true; render(); }
  });
  render();
})();
