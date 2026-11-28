# TechStore — Proyecto Final (Desarrollo de Aplicaciones Web Avanzado - Tecsup C24)

Aplicacion web **full-stack** de tienda online de hardware y perifericos que integra **todos los temas de las sesiones S01 a S13** del curso.

---

## Mapa de Temas de las Diapositivas (S01 – S13)

| Sesion | Tema | Donde esta implementado |
|---|---|---|
| **S01** | Introduccion a Node.js (asincronia, eventos) | `backend/src/events/storeEvents.js` (`EventEmitter`), `async/await` en todos los controladores |
| **S02** | Gestion de Modulos (CommonJS, ESM, nativos, npm) | CommonJS (`require`/`module.exports`) en `backend/`, ES Modules (`import`/`export`) en `frontend/`, modulos nativos `fs`, `path`, `os`, `crypto`, `events`, `zlib`, `dependencies` vs `devDependencies` |
| **S03** | Gestion de Archivos y Streams | `fs/promises` en `utils/fileStorage.js` y `events/storeEvents.js`; `Readable.from` + `pipeline()` + `zlib.createGzip()` en `controllers/reportes.controller.js`; `fs.createReadStream` para `eventos.log`; `multer` en `middlewares/upload.js` |
| **S04** | Introduccion a Express.js | `backend/src/app.js` (`express.json`, `cors`, `helmet`, `morgan`, `compression`, `express.static`), `middlewares/requestLogger.js`, `middlewares/errorHandler.js` (4 params), `express.Router()` en `routes/` |
| **S05** | APIs RESTful con Express.js | Endpoints versionados `/api/v1/productos`, `/api/v1/pedidos`, `/api/v1/auth`, paginacion `?page=&limit=`, CRUD completo con codigos `200/201/204/400/401/403/404/409/500`, `backend/api-tests.http` |
| **S06** | Conexion a Base de Datos (Mongoose + `.env`) | `backend/src/config/db.js`, modelos `Usuario.js`, `Producto.js`, `Pedido.js` con `{ timestamps: true }` e indices, `.env.example` + `.gitignore`, respaldo automatico en JSON si no hay `MONGO_URI` |
| **S07** | Autenticacion y Seguridad Backend | `bcrypt` (10 rondas, `select: false`), `jsonwebtoken` (JWT 1h + refresh cookie `httpOnly`), `middlewares/auth.js` (`verificarToken` -> 401) y `middlewares/roles.js` (`verificarRol` -> 403) |
| **S08** | Despliegue y Buenas Practicas | `process.env.PORT`, `render.yaml`, `/api/v1/sistema/estado` (monitoreo con `os` y `process.memoryUsage()`) |
| **S09** | Introduccion a Next.js (CSR, SSR, SSG, ISR) | **SSG** (`/nosotros`), **ISR** (`/` y `/productos` con `revalidate: 60`), **SSR** (`/productos/[id]` con `cache: "no-store"`), **CSR** (`/carrito`, `/panel`, `/admin`) |
| **S10** | Enrutamiento y Paginas (App Router) | Rutas por carpetas, ruta dinamica `[id]` con `await params` (Next.js 15), grupo de rutas `(privado)`, layout anidado `app/productos/layout.js`, `loading.js`, `error.js`, `not-found.js` |
| **S11** | Componentes y Estilizacion | Server Components por defecto + hojas `"use client"`, props explicitas, alias `@/`, Tailwind CSS mobile-first + **CSS Modules** en `components/BadgeEstado.module.css` |
| **S12** | APIs Integradas (Route Handlers) | `frontend/app/api/health/route.js`, `frontend/app/api/newsletter/route.js`, `frontend/app/api/auth/[...nextauth]/route.js` |
| **S13** | Autenticacion y Seguridad Frontend (NextAuth.js) | `frontend/lib/authOptions.js` (cookies `httpOnly` + roles) y `frontend/middleware.js` protegiendo `/panel` y `/admin` |

---

## Cuentas Demo

- **Administrador:** `admin@techstore.pe` / `Admin123!`
- **Cliente:** `cliente@techstore.pe` / `Cliente123!`

---

## Ejecutar en Local

```bash
# 1. Terminal 1 — Backend Express (puerto 4000)
cd backend
npm install
npm run dev

# 2. Terminal 2 — Frontend Next.js (puerto 3000)
cd frontend
npm install
npm run dev
```

Abre `http://localhost:3000`.

---

## Despliegue en la Red (GitHub + Render + Vercel)

### 1. Subir a GitHub
Crea un repositorio nuevo en GitHub (ej. `techstore-proyecto-final`) y ejecuta desde la raiz del proyecto:
```bash
git remote add origin https://github.com/TU_USUARIO/techstore-proyecto-final.git
git branch -M main
git push -u origin main
```

### 2. Desplegar el Backend en Render (Sesion 08)
1. Entra a [render.com](https://render.com) -> **New +** -> **Web Service** (o **Blueprint** usando `render.yaml`).
2. Conecta tu repositorio `techstore-proyecto-final`.
3. Configura:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
4. Agrega las variables de entorno:
   - `NODE_ENV` = `production`
   - `JWT_SECRET` = *(una cadena larga aleatoria)*
   - `JWT_REFRESH_SECRET` = *(otra cadena larga aleatoria)*
   - `MONGO_URI` = *(opcional: tu cadena de MongoDB Atlas; si la dejas vacia funciona igual con el respaldo JSON)*
   - `FRONTEND_URL` = `https://tu-app.vercel.app`
5. Copia la URL publica que te da Render (ej. `https://techstore-api.onrender.com`).

### 3. Desplegar el Frontend en Vercel
1. Entra a [vercel.com](https://vercel.com) -> **Add New Project** -> importa el mismo repositorio `techstore-proyecto-final`.
2. En **Root Directory**, selecciona `frontend`.
3. Agrega las variables de entorno:
   - `API_URL` = `https://techstore-api.onrender.com/api/v1`
   - `NEXT_PUBLIC_API_URL` = `https://techstore-api.onrender.com/api/v1`
   - `NEXT_PUBLIC_BACKEND_ORIGIN` = `https://techstore-api.onrender.com`
   - `NEXTAUTH_URL` = `https://tu-app.vercel.app`
   - `NEXTAUTH_SECRET` = *(una cadena larga aleatoria)*
   - `OAUTH_SYNC_SECRET` = *(mismo valor que en Render)*
   - `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET` *(ver seccion OAuth)*
   - `GITHUB_CLIENT_ID` y `GITHUB_CLIENT_SECRET` *(ver seccion OAuth)*
   - `NEXT_PUBLIC_GTM_ID` = `GTM-XXXXXXX` *(Google Tag Manager)*
   - `NEXT_PUBLIC_GA_ID` = `G-XXXXXXXXXX` *(Google Analytics 4)*
4. Haz clic en **Deploy** y ¡listo! Tu proyecto estara en linea.

---

### 4. Configurar Login con Google y GitHub (OAuth)
- **Google Cloud Console** ([console.cloud.google.com/apis/credentials](https://console.cloud.google.com/apis/credentials)):
  - Crea **OAuth Client ID** (tipo *Web application*).
  - En **Authorized redirect URIs** agrega:
    - `http://localhost:3000/api/auth/callback/google`
    - `https://tu-app.vercel.app/api/auth/callback/google`
  - Copia `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET`.
- **GitHub OAuth App** ([github.com/settings/developers](https://github.com/settings/developers)):
  - Crea **New OAuth App**.
  - En **Authorization callback URL** pon `https://tu-app.vercel.app/api/auth/callback/github` (o `http://localhost:3000/api/auth/callback/github` en local).
  - Copia `GITHUB_CLIENT_ID` y `GITHUB_CLIENT_SECRET`.

### 5. Configurar Google Tags (GTM / GA4)
1. Crea un contenedor Web en [tagmanager.google.com](https://tagmanager.google.com) -> copia tu ID `GTM-XXXXXXX` en `NEXT_PUBLIC_GTM_ID`.
2. (Opcional) Crea una propiedad en [analytics.google.com](https://analytics.google.com) -> copia tu ID `G-XXXXXXXXXX` en `NEXT_PUBLIC_GA_ID`.
3. La app dispara automaticamente eventos de ecommerce (`login`, `add_to_cart`, `purchase`) hacia `window.dataLayer` y `window.gtag`.
