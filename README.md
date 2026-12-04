# 💐 Florería — juego para armar ramos

Juego web para armar ramos de flores. Eliges flores de la paleta, las arrastras dentro del ramo, cambias el papel y el listón, escribes una tarjeta y lo guardas. **Todos los ramos se guardan en un archivo SQLite** (`floreria.sqlite`) y se pueden ver en la galería.

## Cómo se juega

- **Ramo libre:** arma lo que quieras y guárdalo.
- **Modo pedidos:** un cliente te pide un ramo (por ejemplo, “3 rosas rojas, 2 margaritas, papel crema”). Mientras armas, la lista se va marcando y al entregar te califica de 0 a 3 estrellas. El relleno (nube y eucalipto) no te quita puntos.
- Toca una flor del ramo para seleccionarla: puedes girarla, cambiarle el tamaño, duplicarla, mandarla atrás o quitarla (también con la tecla Suprimir).
- **🎲 Sorpréndeme** arma un ramo al azar y **✨ Acomodar** reparte las flores en forma de domo.

### Flores disponibles (16)

Rosa, jazmín, clavel, margarita, girasol, tulipán, lirio, gerbera, peonía, cempasúchil, orquídea, hortensia, lavanda y dalia, más nube (paniculata) y eucalipto como relleno. Varias vienen en distintos colores. Todas están dibujadas en SVG en `src/components/FlorSVG.tsx`.

## Tecnología

- **Next.js 16** (App Router) + **TypeScript** + **React 19**
- **SQLite** con [`@libsql/client`](https://github.com/tursodatabase/libsql-client-ts)
- API: `GET /api/ramos` (lista), `POST /api/ramos` (guarda) y `GET /api/ramos/descargar` (descarga un archivo `.sqlite` con todos los ramos). El servidor valida cada ramo y calcula las estrellas, así que no se puede hacer trampa desde el navegador.

### ¿Dónde se guardan los ramos?

| Dónde corre | Dónde se guarda |
|---|---|
| Vercel con Turso conectado | Base SQLite de Turso (`TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`) |
| Tu computadora / Docker | Archivo `data/floreria.sqlite` (o la ruta en `DATABASE_PATH`) |
| Vercel **sin** Turso | `/tmp` (temporal: se pierde). La galería muestra un aviso |

En cualquier caso, el botón **⬇️ Descargar todos (.sqlite)** de la galería te da un archivo `.sqlite` con todos los ramos, que puedes abrir con [DB Browser for SQLite](https://sqlitebrowser.org/).

La tabla `ramos` guarda: nombre, autor, para, mensaje, papel, listón, las flores con su posición (JSON), el total de flores, el pedido (si lo hubo), las estrellas y la fecha.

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
