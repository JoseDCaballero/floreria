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
- **SQLite** con [`better-sqlite3`](https://github.com/WiseLibs/better-sqlite3)
- API: `GET /api/ramos` (lista) y `POST /api/ramos` (guarda). El servidor valida cada ramo y calcula las estrellas, así que no se puede hacer trampa desde el navegador.

### Base de datos

Por defecto el archivo vive en `data/floreria.sqlite`. Se puede cambiar con la variable `DATABASE_PATH`. La tabla `ramos` guarda: nombre, autor, para, mensaje, papel, listón, las flores con su posición (JSON), el total de flores, el pedido (si lo hubo), las estrellas y la fecha.

## Correr en tu computadora

```bash
npm install
npm run dev
# abre http://localhost:3000
```

## Publicarlo con una URL pública

Como el juego guarda los ramos en un **archivo** SQLite, necesita un servidor con **disco persistente**. En Vercel o Netlify el archivo se borraría en cada despliegue, así que el proyecto trae un `Dockerfile` listo para un host con volúmenes.

### Opción recomendada: Railway

1. Entra a [railway.com](https://railway.com) con tu cuenta de GitHub.
2. **New Project → Deploy from GitHub repo →** elige `floreria`. Railway detecta el `Dockerfile` solo.
3. En el servicio, agrega un **Volume** montado en **`/data`** (ahí vive `floreria.sqlite`).
4. En **Settings → Networking**, pulsa **Generate Domain**. Esa es tu URL pública.

Cada `git push` a `main` vuelve a desplegar, y los ramos se conservan en el volumen.

### Alternativa: Fly.io

```bash
fly launch --no-deploy            # usa el Dockerfile
fly volumes create datos --size 1
# en fly.toml agrega:
# [mounts]
#   source = "datos"
#   destination = "/data"
fly deploy
```

### Con Docker en cualquier servidor

```bash
docker build -t floreria .
docker run -p 3000:3000 -v floreria-datos:/data floreria
```
