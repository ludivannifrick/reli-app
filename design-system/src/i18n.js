// UI strings that live inside components. Content (titles, synopses) comes from data, not from here.
// The active language is read from <html lang>, so the app sets it once and every component follows.
export const strings = {
  es: {
    want: 'Quiero verla',
    watching: 'Viendo',
    watched: 'Vista',
    library: 'Mi videoteca',
    forYou: 'Para vos',
    friends: 'Amigos',
    mainNav: 'Principal',
    search: 'Buscar series y pelis',
    searchPlaceholder: 'Buscá una serie o peli',
    clearSearch: 'Borrar búsqueda',
    of: 'de',
    episodes: 'episodios',
    yourRating: 'Tu puntaje',
    noRating: 'Sin puntaje',
    language: 'Idioma',
  },
  en: {
    want: 'Want to watch',
    watching: 'Watching',
    watched: 'Watched',
    library: 'My library',
    forYou: 'For you',
    friends: 'Friends',
    mainNav: 'Main',
    search: 'Search shows and movies',
    searchPlaceholder: 'Search a show or movie',
    clearSearch: 'Clear search',
    of: 'of',
    episodes: 'episodes',
    yourRating: 'Your rating',
    noRating: 'Not rated',
    language: 'Language',
  },
};

export const languages = [
  { code: 'es', short: 'ES', name: 'Español' },
  { code: 'en', short: 'EN', name: 'English' },
];

export const locale = () => {
  const lang = (typeof document !== 'undefined' && document.documentElement.lang) || 'en';
  return strings[lang.slice(0, 2)] ? lang.slice(0, 2) : 'en';
};

export const t = (key) => strings[locale()][key] ?? strings.en[key] ?? key;

// Demo text in docs and stories: picks the Spanish or English version for the active language.
export const tr = (es, en) => (locale() === 'es' ? es : en);
