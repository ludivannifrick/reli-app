# Supabase

Todo esto entra en el plan Free de Supabase.

## Qué hay en la base

| Tabla | Para qué |
| --- | --- |
| `profiles` | Una por persona: nombre, usuario, emoji para puntuar, qué tiene Reli en la mano, país e idioma (ES/EN/DE). |
| `invites` | Los links de invitación de cada uno. Máximo 3 activos; cada link sirve una vez, vence en 7 días y cancelar uno sin usar libera el lugar. |
| `friendships` | Quién es amigo de quién. Se crea sola al aceptar una invitación, o con una solicitud aceptada. |
| `friend_requests` | Solicitudes de amistad entre gente que ya está en Reli. |
| `titles` | Caché compartida de series y pelis: datos de TMDB, puntaje de IMDb y Rotten Tomatoes, y en qué plataformas está por país. Solo la escribe el servidor. |
| `entries` | Lo que marcó cada uno: estado (quiero verla, viendo, vista, la dejé), puntaje 1 a 5, temporada y episodio, "La vi en" (plataforma y país), comentario y si es privado. |
| `recommendations` | "Mirá esta": recomendaciones a amigos, con nota y si ya la vio. |
| `tester_signups` | Quienes se anotaron para probar Reli desde `/try`: mail, qué usan hoy para llevar registro, país, si aceptan una charla e idioma. La web solo puede agregar filas (con `join_testers`); se leen desde el panel. `invited_at` es para marcar a quién ya invitaste. |

Mis amigos ven mi perfil y lo que marqué (menos lo privado). Nadie más.

## Cómo se entra

1. El registro abierto está apagado: nadie se crea una cuenta solo.
2. Desde Amigos > Invitar, la app crea un link de un solo uso y lo mandás por WhatsApp (o lo copiás).
3. Tu amigo abre el link y crea su cuenta ahí mismo con su mail, una contraseña, nombre y usuario. La función `redeem-invite` crea el usuario y quedan como amigos. No se manda ningún mail.
4. Después entra con mail y contraseña.

## Configuración (una sola vez)

1. **Base**: SQL Editor > New query > pegar `schema.sql` > Run. Se puede volver a correr entero cuando cambia: no borra datos.
2. **Apagar el registro abierto**: Authentication > Sign In / Providers > desactivar "Allow new users to sign up". Dejar Email activado.
3. **Claves de las APIs**: Edge Functions > Secrets. `TMDB_TOKEN` = el "API Read Access Token" de TMDB (obligatoria). `OMDB_KEY` = la clave de omdbapi.com (opcional, suma los puntajes de IMDb y Rotten Tomatoes).
4. **Funciones**: Edge Functions > Deploy a new function > Via Editor, una por carpeta de `functions/`, pegando su `index.ts`:
   - `titles`: busca en TMDB y guarda los títulos. "Verify JWT" prendido.
   - `redeem-invite`: crea la cuenta de quien abre un link. "Verify JWT" **apagado**, porque esa persona todavía no tiene cuenta.
5. **Tu cuenta (la primera)**: Authentication > Users > Add user > Create new user, con tu mail y contraseña y "Auto Confirm User". Es la única que entra sin invitación.

Por ahora la app no manda mails. Para "olvidé mi contraseña" más adelante hará falta configurar un SMTP (por ejemplo Resend con `reli.ludivannifrick.com`).
