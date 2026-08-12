# Fan Fest Interactivo — despliegue en Netlify

App de votación verdadero/falso con marcador en vivo compartido entre todos los
celulares conectados. El marcador se guarda con **Netlify Blobs**, incluido
gratis en cualquier sitio de Netlify — no necesitas Firebase ni ninguna otra
cuenta externa.

## Opción A — la más fácil: conectar un repositorio de GitHub

1. Sube esta carpeta completa a un repositorio nuevo en GitHub (puede ser
   privado).
2. Entra a https://app.netlify.com → **Add new site → Import an existing
   project** → elige tu repositorio.
3. Deja la configuración por default (Netlify detecta `netlify.toml`
   automáticamente: publica la raíz y usa `netlify/functions`).
4. Haz clic en **Deploy**. En 1–2 minutos tendrás tu enlace
   `https://tu-sitio.netlify.app`.
5. Cada vez que quieras cambiar algo, edita el archivo en GitHub y Netlify
   vuelve a desplegar solo.

## Opción B — desde tu computadora con Netlify CLI

Necesitas tener Node.js instalado.

1. Instala la CLI de Netlify:
   ```
   npm install -g netlify-cli
   ```
2. Entra a la carpeta del proyecto:
   ```
   cd fanfest-netlify
   npm install
   ```
3. Inicia sesión y despliega:
   ```
   netlify login
   netlify deploy --prod
   ```
   Cuando pregunte por la carpeta a publicar, confirma `.` (la raíz).

## Verificar que el marcador compartido funciona

Abre el enlace publicado en dos celulares distintos (o dos pestañas), vota
en uno, y en unos segundos el otro debe reflejar el conteo actualizado.

## Estructura del proyecto

```
fanfest-netlify/
├── index.html                     ← la app (frontend)
├── netlify/functions/fanfest.js   ← guarda y lee el marcador compartido
├── netlify.toml                   ← configuración de Netlify
└── package.json                   ← dependencia @netlify/blobs
```

## Nota sobre precisión del conteo

Si dos personas votan en el mismo instante exacto puede haber una
descoordinación mínima y momentánea en el conteo; se autocorrige en la
siguiente actualización (cada ~2.5 segundos). Para una dinámica de salón
esto es imperceptible; no está pensado para reportes estadísticos formales.
