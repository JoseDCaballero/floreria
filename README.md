# 💐 Florería — juego para armar ramos

Juego web para armar ramos de flores. Eliges flores de la paleta, las arrastras dentro del ramo, cambias el papel y el listón, **calificas tu ramo de 1 a 5 estrellas** y lo guardas. **Todos los ramos se guardan en SQLite** con su calificación, y se pueden ver en la galería.

## Cómo se juega

- Toca una flor de la paleta para agregarla (los circulitos cambian el color).
- Toca una flor del ramo para seleccionarla: puedes girarla, cambiarle el tamaño, duplicarla, mandarla atrás o quitarla (también con la tecla Suprimir).
- **🎲 Sorpréndeme** arma un ramo al azar y **✨ Acomodar** reparte las flores en forma de domo.
- Antes de guardar hay que **calificar el ramo**: 1 Meh · 2 Bonito · 3 Muy bonito · 4 Precioso · 5 ¡Obra maestra!

### Pantalla secreta

En **`/secreto`** (no aparece en el menú ni en buscadores) se ven todos los ramos con su calificación, la calificación promedio, cuántos ramos hay de cada calificación, las flores más usadas (con la calificación promedio de los ramos que las llevan) y un botón para descargar el `.sqlite`.

### Flores disponibles (16)

Rosa, jazmín, clavel, margarita, girasol, tulipán, lirio, gerbera, peonía, cempasúchil, orquídea, hortensia, lavanda y dalia, más nube (paniculata) y eucalipto como relleno. Varias vienen en distintos colores. Todas están dibujadas en SVG en `src/components/FlorSVG.tsx`.

## Tecnología

- **Next.js 16** (App Router) + **TypeScript** + **React 19**
- **SQLite** con [`@libsql/client`](https://github.com/tursodatabase/libsql-client-ts)
- API: `GET /api/ramos` (lista), `POST /api/ramos` (guarda; exige `calificacion` de 1 a 5) y `GET /api/ramos/descargar` (descarga un archivo `.sqlite` con todos los ramos). El servidor valida cada ramo antes de guardarlo.

### ¿Dónde se guardan los ramos?

| Dónde corre | Dónde se guarda |
|---|---|
| Vercel con Turso conectado | Base SQLite de Turso (`TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`) |
| Tu computadora / Docker | Archivo `data/floreria.sqlite` (o la ruta en `DATABASE_PATH`) |
| Vercel **sin** Turso | `/tmp` (temporal: se pierde). La galería muestra un aviso |

En cualquier caso, el botón **⬇️ Descargar todos (.sqlite)** de la galería te da un archivo `.sqlite` con todos los ramos, que puedes abrir con [DB Browser for SQLite](https://sqlitebrowser.org/).

La tabla `ramos` guarda: papel, listón, las flores con su posición (JSON), el total de flores, la **calificación (1 a 5)** y la fecha. Si la base se creó con una versión anterior, la columna `calificacion` se agrega sola al arrancar; los ramos viejos aparecen como “Sin calificar”.

## Correr en tu computadora

```bash
npm install
npm run dev
# abre http://localhost:3000
```

## Publicar en Vercel

Vercel no deja escribir archivos en su servidor, por eso en producción se usa **Turso** (SQLite en la nube, con plan gratuito):

1. En tu proyecto de Vercel ve a **Storage → Create Database / Browse Marketplace → Turso Cloud**.
2. Crea la base y **conéctala** al proyecto `floreria`. Vercel agrega solas las variables `TURSO_DATABASE_URL` y `TURSO_AUTH_TOKEN`.
3. Vuelve a desplegar (**Deployments → ⋯ → Redeploy**). La tabla se crea sola la primera vez.

## Otras opciones (Docker)

El `Dockerfile` sirve para hosts con disco persistente (Railway, Fly.io o tu propio servidor). Monta un volumen en `/data`:

```bash
docker build -t floreria .
docker run -p 3000:3000 -v floreria-datos:/data floreria
```
