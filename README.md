# reli

Reli (de "recomendame una peli"): app personal para llevar registro de las series y pelis que vi, ver el puntaje de IMDb y Rotten Tomatoes antes de empezar una, y recomendarlas a amigos.

## Estado actual

Sitio estático (HTML, CSS y JS, sin build) conectado a Supabase:

- Login con mail y contraseña. Solo se entra con un link de invitación que se manda por WhatsApp (3 por persona).
- Búsqueda de series y pelis en TMDB, con póster, géneros, temporadas y dónde verlas en tu país.
- Estado (quiero verla, viendo, vista), episodio, puntaje con tu emoji, "La vi en" y comentarios, guardados en la base.
- Amigos por invitación o por solicitud aceptada, con lo que vio cada uno.
- Recomendaciones entre amigos.
- Interfaz en español e inglés (selector ES/EN), tema claro u oscuro según el sistema, con Reli, el osito, en las pantallas vacías.

Además, `/try` es la página para anotarse como tester (español, inglés y alemán) y `/privacy` explica qué datos guarda. Usan los componentes del design system directo desde `design-system/src` y la fuente Rubik servida desde el sitio, sin Google Fonts.

Los colores, la tipografía (Rubik) y los espacios salen de `tokens.css`, copiado del design system. Los textos de la interfaz están en `i18n.js`.

La configuración de Supabase está en [`supabase/README.md`](supabase/README.md). La URL y la clave pública del proyecto van en `config.js`.

## Probar en local

Abrí `index.html` en el navegador, o levantá un servidor:

```
npx serve .
```

## Deploy

Vercel, plan Hobby (gratis). `vercel.json` corre `scripts/build-site.sh`, que publica la app en `/` y el design system (Storybook) en `/design-system/`. Cada push a `main` se publica solo.
