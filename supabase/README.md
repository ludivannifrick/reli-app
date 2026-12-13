# Supabase

Todo esto entra en el plan Free de Supabase.

## Qué hay en la base

| Tabla | Para qué |
| --- | --- |
| `profiles` | Una por persona: nombre, usuario, emoji para puntuar, qué tiene Reli en la mano, país e idioma (ES/EN/DE). |
| `invites` | Las invitaciones que mandó cada uno. Máximo 3 activas; cancelar una pendiente libera el lugar. |
| `friendships` | Quién es amigo de quién. Se crea sola al aceptar una invitación, o con una solicitud aceptada. |
| `friend_requests` | Solicitudes de amistad entre gente que ya está en Reli. |
| `titles` | Caché compartida de series y pelis: datos de TMDB, puntaje de IMDb y Rotten Tomatoes, y en qué plataformas está por país. Solo la escribe el servidor. |
| `entries` | Lo que marcó cada uno: estado (quiero verla, viendo, vista, la dejé), puntaje 1 a 5, temporada y episodio, "La vi en" (plataforma y país), comentario y si es privado. |
| `recommendations` | "Mirá esta": recomendaciones a amigos, con nota y si ya la vio. |

Mis amigos ven mi perfil y lo que marqué (menos lo privado). Nadie más.

## Cómo se entra

1. El registro abierto está apagado: no hay botón de "crear cuenta".
2. Desde la app, invitás a alguien con su mail. La función `send-invite` reserva uno de tus 3 lugares y Supabase le manda un mail con un link.
3. Al abrir el link se confirma su cuenta, quedan como amigos, y la app le pide elegir contraseña, nombre y usuario.
4. Después entra con mail y contraseña, sin más mails.

## Configuración (una sola vez)

1. **Base**: SQL Editor > New query > pegar `schema.sql` > Run.
2. **Apagar el registro abierto**: Authentication > Sign In / Providers > desactivar "Allow new users to sign up". Dejar Email activado y "Confirm email" prendido.
3. **Link de 24 horas**: en el mismo lugar, Email > "Email OTP Expiration" = `86400`.
4. **Mail gratis con el Gmail de Reli**: el mail que trae Supabase solo le escribe al equipo del proyecto, así que hay que usar uno propio.
   - En la cuenta de Google de Reli: activar la verificación en 2 pasos y crear una contraseña de aplicación (myaccount.google.com/apppasswords).
   - Authentication > Emails > SMTP Settings > Enable custom SMTP: host `smtp.gmail.com`, puerto `465`, usuario = el Gmail de Reli, contraseña = la de aplicación, remitente "Reli".
   - Gmail deja mandar unos 500 mails por día; en Authentication > Rate Limits alcanza con 30 por hora.
5. **Texto del mail**: Authentication > Emails > Templates > Invite user. Asunto "Te invitaron a Reli 🍿" y el cuerpo de `templates/invite.html`.
6. **Adónde lleva el link**: Authentication > URL Configuration > Site URL = la dirección de Reli en Vercel.
7. **Claves de las APIs**: Edge Functions > Secrets. `TMDB_TOKEN` = el "API Read Access Token" de TMDB (obligatoria). `OMDB_KEY` = la clave de omdbapi.com (opcional, suma los puntajes de IMDb y Rotten Tomatoes).
8. **Funciones**: Edge Functions > Deploy a new function > Via Editor, una por carpeta de `functions/`: `titles` (busca en TMDB y guarda los títulos) y `send-invite` (invitaciones). Pegar el `index.ts` de cada una y Deploy. Dejar "Verify JWT" prendido.
9. **Tu cuenta (la primera)**: Authentication > Users > Add user > Create new user, con tu mail y contraseña y "Auto Confirm User". Es la única que entra sin invitación.
