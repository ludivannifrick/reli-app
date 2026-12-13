// Interface strings in Spanish and English. Titles and synopses come from TMDB, not from here.
// The chosen language is saved in the browser and set on <html lang>.
(function () {
  'use strict';
  var STRINGS = {
    es: {
      tagline: 'Lo que viste, lo que querés ver y lo que te recomiendan tus amigos.',
      loginVoice: 'Pasá, que ya hice pochoclo.',
      email: 'Mail', password: 'Contraseña', login: 'Entrar', loggingIn: 'Entrando…',
      inviteOnly: 'Reli es solo con invitación. Pedile a un amigo que te invite.',
      badLogin: 'Mail o contraseña incorrectos.',
      loading: 'Cargando…',
      welcome: '¡<em>Bienvenida/o</em>!', welcomeVoice: 'Acomodate, que esto es rápido.',
      completeProfile: 'Completá tu perfil para empezar.',
      newPassword: 'Elegí una contraseña (mínimo 8)',
      yourName: 'Tu nombre', username: 'Usuario (para que tus amigos te encuentren)',
      usernameHint: 'solo minúsculas, números y _',
      yourEmoji: 'Tu emoji para puntuar', yourCountry: 'Tu país', done: 'Listo',
      usernameTaken: 'Ese usuario ya está tomado, probá otro.',
      myProfile: 'Mi perfil', myName: 'Mi nombre', myEmoji: 'Mi emoji para valorar', myCountry: 'Mi país',
      countryHint: 'Tu país se usa por defecto en "La vi en" y para mostrar dónde ver cada cosa.',
      language: 'Idioma', logout: 'Cerrar sesión',
      pickEmoji: 'Elegí tu emoji', pickEmojiNow: 'Elegir emoji, ahora {emoji}', change: 'Cambiar', close: 'Cerrar',
      loadingEmojis: 'Cargando emojis…', emojiTooLong: 'Ese emoji es muy largo para Reli, probá con otro.',
      errEmojis: 'No pude cargar los emojis. Revisá tu conexión y probá de nuevo.',
      search: 'Buscar', searchPlaceholder: '¿Ya la vi? Buscá una serie o peli', clearSearch: 'Borrar búsqueda',
      all: 'Todo', series: 'Series', movies: 'Películas', filters: 'Filtros',
      genre: 'Género', platform: 'Plataforma', allGenres: 'Todos', allPlatforms: 'Todas',
      serie: 'Serie', movie: 'Película',
      want: 'Quiero verla', watching: 'Viendo', watched: 'Vista',
      badgeWatched: 'Ya la viste', badgeWatching: 'La estás viendo', badgeWant: 'Está en tu lista', badgeNone: 'No la viste todavía',
      inLibrary: 'En tu videoteca', inTmdb: 'En TMDB', searching: 'Buscando…',
      typeMore: 'Escribí al menos dos letras.', notFound: 'No encontré nada con ese nombre.',
      notFoundVoice: 'Ni idea. Y mirá que veo de todo.',
      library: 'Mi videoteca', libraryTitle: 'Mi <em>videoteca</em>',
      libStats: '{seen} vistas · {watching} en curso',
      libEmptyVoice: 'Che, ¿y si empezamos por algo?',
      libEmpty: 'Todavía no anotaste nada. Buscá arriba una serie o peli que hayas visto y marcala.',
      watchingNow: 'Viendo ahora', seenList: 'Ya las vi', wantList: 'Quiero ver',
      noneWithFilters: 'Nada con esos filtros.', open: 'Abrir {title}', on: 'en',
      plusEp: '+1 ep', of: 'de',
      forYou: 'Para vos', forYouTitle: 'Para <em>vos</em>',
      forYouSub: 'Lo que te recomendaron tus amigos.',
      forYouEmptyVoice: 'Nadie te recomendó nada todavía. Yo tampoco, me olvidé.',
      forYouEmpty: 'Cuando un amigo te mande una serie o peli, aparece acá.',
      recommendedBy: '{name} te la recomendó · {ago}',
      friends: 'Amigos', friendsTitle: '<em>Amigos</em>', everyone: 'Todos', invite: 'Invitar',
      inviteLeft: 'Invitar · te quedan {n} de 3', friendEmail: 'mail de tu amigo', sending: 'Enviando…',
      accepted: 'Aceptó ✓', pending: 'Pendiente', cancel: 'cancelar',
      inviteHint: 'Le llega un mail con un link para crear su cuenta. Si cancelás una pendiente, recuperás el lugar.',
      wantsFriend: 'quiere ser tu amigo/a', accept: 'Aceptar', reject: 'Rechazar',
      addExisting: 'Agregar a alguien que ya está en Reli', usernameNoAt: 'usuario, sin @', ask: 'Pedir',
      requestHint: 'Le llega tu solicitud y son amigos cuando la acepta.', waiting: 'Esperando',
      noFriendsVoice: 'Mirar solo está bien. Con amigos, mejor.',
      noFriends: 'Todavía no tenés amigos en Reli. Invitá hasta 3 personas con el botón de arriba.',
      noFeed: 'Tus amigos todavía no anotaron nada.', noFeedFiltered: 'Tus amigos todavía no anotaron nada con esos filtros.',
      isWatching: 'está viendo', saw: 'vio',
      youRated: 'Vos: {score}', youWatching: 'Vos la estás viendo', youDidnt: 'Vos no la viste',
      back: 'Volver', myStatus: 'Mi estado', upTo: 'Voy por',
      nextSeason: 'Temporada siguiente', prevEp: 'Episodio anterior', nextEp: 'Episodio siguiente',
      myRating: 'Mi valoración', rateN: 'Valorar {n} de 5',
      watchedOn: 'La vi en', country: 'País', watchedOnHint: 'El país arranca en el tuyo. Cambialo si la viste en otro lado.',
      myTake: 'Qué me pareció', myTakeHint: 'Escribí algo para vos (o tus amigos)',
      private: 'Solo para mí (mis amigos no la ven)', yourFriends: 'Tus amigos',
      whereToWatch: 'Dónde verla en {country}', noStreaming: 'Sin datos de streaming para tu país.',
      recommend: 'Recomendar a un amigo', noteOptional: 'Una nota (opcional)',
      youSent: 'Le mandaste {title} a {names}.', credits: 'Datos de TMDB · Plataformas de JustWatch',
      sections: 'Secciones', newRecs: '{n} nuevas',
      toastFriends: '¡Ahora son amigos!', toastCancelled: 'Invitación cancelada.',
      toastSent: 'Listo, se la mandaste a {name}.', alreadySent: 'Ya se la habías recomendado.',
      toastInvite: 'Listo, le mandamos la invitación a {email}.', toastRequest: 'Listo, le mandaste la solicitud a {name}.',
      toastAlreadyFriends: '¡Ya son amigos con {name}!',
      notFoundUser: 'No encontré a @{name}.', thatsYou: 'Ese usuario sos vos.',
      errGeneric: 'Algo salió mal. Probá de nuevo.', errSearch: 'No pude buscar en TMDB: {e}',
      errLoad: 'No pude cargar los datos: {e}', errLoadMine: 'No pude cargar tus datos.',
      errCancel: 'No pude cancelarla: {e}', errInvite: 'No pude invitar: {e}',
      agoMin: 'hace {n} min', agoH: 'hace {n} h', yesterday: 'ayer', agoD: 'hace {n} días'
    },
    en: {
      tagline: 'What you watched, what you want to watch and what your friends recommend.',
      loginVoice: 'Come in, the popcorn is ready.',
      email: 'Email', password: 'Password', login: 'Log in', loggingIn: 'Logging in…',
      inviteOnly: 'Reli is invite only. Ask a friend to invite you.',
      badLogin: 'Wrong email or password.',
      loading: 'Loading…',
      welcome: '<em>Welcome</em>!', welcomeVoice: 'Get comfy, this is quick.',
      completeProfile: 'Fill in your profile to get started.',
      newPassword: 'Choose a password (8 or more)',
      yourName: 'Your name', username: 'Username (so your friends can find you)',
      usernameHint: 'lowercase letters, numbers and _ only',
      yourEmoji: 'Your rating emoji', yourCountry: 'Your country', done: 'Done',
      usernameTaken: 'That username is taken, try another one.',
      myProfile: 'My profile', myName: 'My name', myEmoji: 'My rating emoji', myCountry: 'My country',
      countryHint: 'Your country is the default for "Watched on" and for where to watch things.',
      language: 'Language', logout: 'Log out',
      pickEmoji: 'Pick your emoji', pickEmojiNow: 'Pick emoji, now {emoji}', change: 'Change', close: 'Close',
      loadingEmojis: 'Loading emojis…', emojiTooLong: 'That emoji is too long for Reli, try another one.',
      errEmojis: 'Could not load the emojis. Check your connection and try again.',
      search: 'Search', searchPlaceholder: 'Seen it? Search a show or movie', clearSearch: 'Clear search',
      all: 'All', series: 'Shows', movies: 'Movies', filters: 'Filters',
      genre: 'Genre', platform: 'Platform', allGenres: 'All', allPlatforms: 'All',
      serie: 'Show', movie: 'Movie',
      want: 'Want to watch', watching: 'Watching', watched: 'Watched',
      badgeWatched: 'You watched it', badgeWatching: 'You are watching it', badgeWant: 'On your list', badgeNone: 'Not watched yet',
      inLibrary: 'In your library', inTmdb: 'On TMDB', searching: 'Searching…',
      typeMore: 'Type at least two letters.', notFound: 'Nothing found with that name.',
      notFoundVoice: 'No idea. And I watch everything.',
      library: 'My library', libraryTitle: 'My <em>library</em>',
      libStats: '{seen} watched · {watching} in progress',
      libEmptyVoice: 'Hey, how about we start with something?',
      libEmpty: 'Nothing here yet. Search above for a show or movie you watched and mark it.',
      watchingNow: 'Watching now', seenList: 'Watched', wantList: 'Want to watch',
      noneWithFilters: 'Nothing with those filters.', open: 'Open {title}', on: 'on',
      plusEp: '+1 ep', of: 'of',
      forYou: 'For you', forYouTitle: 'For <em>you</em>',
      forYouSub: 'What your friends recommended to you.',
      forYouEmptyVoice: 'Nobody recommended anything yet. Me neither, I forgot.',
      forYouEmpty: 'When a friend sends you a show or movie, it shows up here.',
      recommendedBy: '{name} recommended it · {ago}',
      friends: 'Friends', friendsTitle: '<em>Friends</em>', everyone: 'Everyone', invite: 'Invite',
      inviteLeft: 'Invite · {n} of 3 left', friendEmail: 'your friend\'s email', sending: 'Sending…',
      accepted: 'Accepted ✓', pending: 'Pending', cancel: 'cancel',
      inviteHint: 'They get an email with a link to create their account. Cancel a pending one to get the spot back.',
      wantsFriend: 'wants to be your friend', accept: 'Accept', reject: 'Decline',
      addExisting: 'Add someone who is already on Reli', usernameNoAt: 'username, no @', ask: 'Send',
      requestHint: 'They get your request and you become friends when they accept.', waiting: 'Waiting',
      noFriendsVoice: 'Watching alone is fine. With friends, better.',
      noFriends: 'You have no friends on Reli yet. Invite up to 3 people with the button above.',
      noFeed: 'Your friends have not logged anything yet.', noFeedFiltered: 'Your friends have not logged anything with those filters.',
      isWatching: 'is watching', saw: 'watched',
      youRated: 'You: {score}', youWatching: 'You are watching it', youDidnt: 'You have not watched it',
      back: 'Back', myStatus: 'My status', upTo: 'I\'m on',
      nextSeason: 'Next season', prevEp: 'Previous episode', nextEp: 'Next episode',
      myRating: 'My rating', rateN: 'Rate {n} of 5',
      watchedOn: 'Watched on', country: 'Country', watchedOnHint: 'Country starts as yours. Change it if you watched it somewhere else.',
      myTake: 'What I thought', myTakeHint: 'Write something for you (or your friends)',
      private: 'Only for me (hidden from friends)', yourFriends: 'Your friends',
      whereToWatch: 'Where to watch in {country}', noStreaming: 'No streaming data for your country.',
      recommend: 'Recommend to a friend', noteOptional: 'A note (optional)',
      youSent: 'You sent {title} to {names}.', credits: 'Data from TMDB · Platforms from JustWatch',
      sections: 'Sections', newRecs: '{n} new',
      toastFriends: 'You are friends now!', toastCancelled: 'Invite cancelled.',
      toastSent: 'Done, you sent it to {name}.', alreadySent: 'You already recommended it.',
      toastInvite: 'Done, we sent the invite to {email}.', toastRequest: 'Done, you sent {name} a request.',
      toastAlreadyFriends: 'You and {name} are already friends!',
      notFoundUser: 'Could not find @{name}.', thatsYou: 'That username is you.',
      errGeneric: 'Something went wrong. Try again.', errSearch: 'Could not search TMDB: {e}',
      errLoad: 'Could not load the data: {e}', errLoadMine: 'Could not load your data.',
      errCancel: 'Could not cancel it: {e}', errInvite: 'Could not invite: {e}',
      agoMin: '{n} min ago', agoH: '{n} h ago', yesterday: 'yesterday', agoD: '{n} days ago'
    }
  };

  var GENRES_EN = {
    28: 'Action', 12: 'Adventure', 16: 'Animation', 35: 'Comedy', 80: 'Crime', 99: 'Documentary',
    18: 'Drama', 10751: 'Family', 14: 'Fantasy', 36: 'History', 27: 'Horror', 10402: 'Music',
    9648: 'Mystery', 10749: 'Romance', 878: 'Science fiction', 10770: 'TV movie',
    53: 'Thriller', 10752: 'War', 37: 'Western', 10759: 'Action', 10762: 'Kids',
    10763: 'News', 10764: 'Reality', 10765: 'Science fiction', 10766: 'Soap',
    10767: 'Talk show', 10768: 'War'
  };

  var saved = null;
  try { saved = localStorage.getItem('reli-lang'); } catch (e) { /* private mode */ }
  var lang = saved || ((navigator.language || 'es').slice(0, 2) === 'en' ? 'en' : 'es');

  function apply() { document.documentElement.lang = lang; }
  apply();

  window.RELI_I18N = {
    languages: [['es', 'ES', 'Español'], ['en', 'EN', 'English']],
    get lang() { return lang; },
    set: function (next) {
      if (!STRINGS[next]) return;
      lang = next; apply();
      try { localStorage.setItem('reli-lang', next); } catch (e) { /* private mode */ }
    },
    // t('key', { name: 'Lu' }) fills {name}. Values are inserted as given: escape them first.
    t: function (k, vars) {
      var s = STRINGS[lang][k] != null ? STRINGS[lang][k] : STRINGS.es[k] != null ? STRINGS.es[k] : k;
      return vars ? s.replace(/\{(\w+)\}/g, function (m, v) { return vars[v] != null ? vars[v] : m; }) : s;
    },
    genre: function (id) { return lang === 'en' ? GENRES_EN[id] : window.RELI_DATA.genres[id]; },
    country: function (code) {
      try { return new Intl.DisplayNames([lang], { type: 'region' }).of(code); } catch (e) { return code; }
    },
    locale: function () { return lang === 'en' ? 'en-US' : 'es-AR'; }
  };
})();
