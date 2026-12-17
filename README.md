# StageUp

Plataforma web que conecta **músicos, bandas y clientes**, con salas de ensayo y espacios para eventos.

- **Frontend:** React + TypeScript + Vite (`frontend/`)
- **Backend:** NestJS + PostgreSQL (`backend/`)
- **Base de datos:** script SQL en `database/stageup_bd.sql` (16 tablas; diagrama en `database/modelo_er.md`)
- **Despliegue:** Docker (`docker-compose.yml`) y Kubernetes (`k8s/`)

## Funciones del sistema

| Requisito del proyecto | Dónde está |
|---|---|
| Menú | `frontend/src/components/Navbar.tsx` |
| CRUD con eliminación lógica | Módulo **Músicos**: `backend/src/musicos` (campo `activo`) |
| Validaciones | DTOs con `class-validator` en `backend/src/*/dto` y formularios del frontend |
| Comprobantes PDF de reservas | `GET /comprobantes/sala/:id`, `/comprobantes/espacio/:idEvento`, `/comprobantes/contratacion/:id` (`backend/src/comprobantes`). Son comprobantes de **reserva**, no recibos de pago |
| Reporte en PDF | `GET /musicos/reporte/pdf` y `GET /auth/accesos/reporte/pdf` (`backend/src/reportes/pdf.util.ts`). En la web: botones "Reporte PDF" en **Músicos**, **Accesos** y **Estadísticas** (`frontend/src/components/BotonPdf.tsx`) |
| Gráfico estadístico | Página **Estadísticas** (`/estadisticas`, `frontend/src/pages/Estadisticas.tsx`) con barras y donas hechas con datos reales de `GET /musicos/estadisticas` y `GET /auth/accesos/estadisticas` |
| Contraseña débil / intermedia / fuerte, cifrada | `backend/src/auth/password.util.ts` y `bcrypt` |
| Login, permisos por rol y CAPTCHA | `backend/src/auth` (JWT + `RolesGuard`) |
| 3 intentos y bloqueo temporal | `backend/src/auth/auth.service.ts` (3 intentos, 15 minutos) |
| Recuperar contraseña | `POST /auth/olvide-contrasena` y `POST /auth/restablecer-contrasena` (enlace por correo, vale 15 min) |
| Log de accesos | Tabla `log_accesos`; se ve en `/admin/accesos` |
| Funciona en móvil | Diseño adaptable (CSS responsive) |
| Documentación de la API | **Swagger** en `/docs` (63 operaciones, 12 secciones) |
| Docker | `docker-compose.yml`, `backend/Dockerfile`, `frontend/Dockerfile` |
| Kubernetes | Carpeta `k8s/` |

## Ejecutar en tu computadora (sin Docker)

Requisitos: Node.js 22 y PostgreSQL.

1. Crea la base `stageup` en PostgreSQL y ejecuta `database/stageup_bd.sql`.
2. Backend:
   ```
   cd backend
   copy .env.example .env      (y completa tus datos)
   npm install
   npm run dev
   ```
3. Crea el usuario administrador:
   ```
   node scripts/crear-admin.js admin@correo.com "ClaveFuerte#2026" "Admin" "StageUp"
   ```
4. Frontend (otra terminal):
   ```
   cd frontend
   npm install
   npm run dev
   ```

La documentación de la API queda en **http://localhost:3001/docs**. Para probar rutas protegidas: haz login en `POST /auth/login`, copia el `access_token` y pégalo en el botón **Authorize**.

## Ejecutar con Docker

1. Copia `.env.example` como `.env` y completa `DB_PASSWORD` y `JWT_SECRET`.
2. Ejecuta:
   ```
   docker compose up --build
   ```
3. Abre **http://localhost:8080** (frontend) y **http://localhost:3001/docs** (Swagger).
4. Crea el administrador:
   ```
   docker compose exec backend node scripts/crear-admin.js admin@correo.com "ClaveFuerte#2026" "Admin" "StageUp"
   ```

Para apagar: `docker compose down` (agrega `-v` si quieres borrar también la base de datos).

## Ejecutar con Kubernetes

Funciona con Docker Desktop (activa Kubernetes en *Settings*) o con minikube.

```
# 1. Construir las imágenes
docker build -t stageup-backend:1.0 ./backend
docker build -t stageup-frontend:1.0 ./frontend
#    (con minikube: antes ejecuta  minikube docker-env  y aplica lo que indique, o usa  minikube image load)

# 2. Crear el espacio y cargar el script SQL
kubectl apply -f k8s/00-namespace.yaml
kubectl create configmap stageup-sql --from-file=database/stageup_bd.sql -n stageup

# 3. Desplegar todo
kubectl apply -f k8s/

# 4. Ver el estado
kubectl get pods -n stageup

# 5. Abrir la aplicación (cada comando en su propia terminal)
kubectl port-forward -n stageup svc/stageup-frontend 8080:80
kubectl port-forward -n stageup svc/stageup-backend 3001:3001
```

Después abre **http://localhost:8080**. Antes de usarlo fuera de una demostración, cambia las claves de `k8s/01-config.yaml`.

Crear el administrador dentro del clúster:
```
kubectl exec -n stageup deploy/stageup-backend -- node scripts/crear-admin.js admin@correo.com "ClaveFuerte#2026" "Admin" "StageUp"
```

## Subir a GitHub

```
git init
git add .
git commit -m "StageUp: proyecto completo"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/stageup.git
git push -u origin main
```

Antes de hacer `git add .`, comprueba que **no** se suban los archivos `.env` (el `.gitignore` ya los excluye) ni `node_modules`.

## Publicar en un sitio gratuito

Una opción habitual es separar las tres partes (los planes gratuitos cambian; revisa las condiciones vigentes de cada servicio):

1. **Base de datos:** un PostgreSQL gratuito (por ejemplo Neon o Supabase). Ejecuta `database/stageup_bd.sql` en esa base.
2. **Backend:** un servicio que ejecute Node o Docker (por ejemplo Render). Directorio raíz `backend`, comando de compilación `npm install && npm run build`, comando de inicio `node dist/main.js`. Variables: las del archivo `backend/.env.example`, con `FRONTEND_URL` igual a la dirección pública del frontend.
3. **Frontend:** un sitio estático (por ejemplo Vercel, Netlify o Render Static). Directorio raíz `frontend`, compilación `npm run build`, carpeta de salida `dist`, variable `VITE_API_URL` con la dirección pública del backend. Agrega una regla para que todas las rutas devuelvan `index.html` (aplicación de una sola página).

Al terminar, envía al Telegram la dirección de GitHub junto con la dirección del sitio publicado.

## Módulos del backend

| Módulo | Qué hace | Quién puede |
|---|---|---|
| Autenticación y usuarios | Registro, login con CAPTCHA, bloqueo, recuperación de contraseña, log de accesos | Todos / administrador |
| Músicos | Perfil musical (CRUD con eliminación lógica), reporte PDF y estadísticas | Músico (su perfil), administrador |
| Agrupaciones | Crear agrupaciones, integrantes, líder e invitaciones | Músico |
| Salas de ensayo | Catálogo con equipamiento (público), reservas con cálculo automático del monto, cancelación | Reservar: cualquier usuario. Administrar el catálogo: administrador |
| Espacios y eventos | Catálogo de espacios (público), eventos y reserva del espacio de cada evento. Todos ven qué artistas se presentan | Cliente (sus eventos), administrador (todos); todos (ver) |
| Contrataciones | El organizador del evento (cliente o administrador) contrata una **banda o un solista**; el artista acepta o rechaza; comisión de StageUp (10 %) calculada por la base de datos | Cliente (sus eventos), administrador, artista contratado |
| Solicitudes de artistas | Un músico o el líder de una banda pide presentarse en un evento; el organizador del evento (o el administrador) la acepta (y queda contratado) o la rechaza | Músico, cliente, administrador |
| Ingresos | `GET /estadisticas/ingresos`: alquiler de salas, alquiler de espacios y comisiones, con detalle por mes | Administrador |

Reglas que garantiza la base de datos (ver `database/modelo_er.md`): no se cruzan dos reservas del mismo espacio o sala, el monto de una reserva de sala y la comisión de una contratación se calculan solos, y ninguna tabla se borra de verdad (eliminación lógica). El backend traduce esos errores a respuestas claras: **409** si algo ya existe o se cruza, **400** si un dato no es válido (`backend/src/common/filtro-postgres.ts`).

Las fechas y horas se interpretan con la zona horaria de Bolivia (`America/La_Paz`); se puede cambiar con la variable `ZONA_HORARIA`.

## Tres tipos de usuario

| Rol | Qué hace |
|---|---|
| **Cliente / Organizador** | Ve los próximos eventos y qué bandas y solistas se presentan. **Crea su propio evento, reserva su espacio y contrata bandas o solistas**; atiende las solicitudes de artistas para su evento. También reserva salas de ensayo. |
| **Músico** | Todo lo del músico (perfil, bandas, invitaciones, búsqueda) más **Mi espacio**: ve sus propuestas y presentaciones, y en *Eventos y lugares* usa **Quiero presentarme** para enviar una solicitud (como solista o con la banda que lidera). |
| **Administrador** | Ve y gestiona **todos** los eventos, contrataciones y solicitudes (y puede organizar los suyos). Administra salas, equipamiento y espacios, y ve las reservas y el panel de ingresos. |

Al registrarse solo se puede elegir Músico o Cliente/Organizador; el administrador no se puede elegir (por seguridad) y se crea con `backend/scripts/crear-admin.js`.

## Base de datos: si ya tenías StageUp instalado

Ejecuta una vez `database/migracion_v2_clientes_solistas.sql` (renombra el rol Organizador a Cliente, permite contratar solistas y crea la tabla de solicitudes). Una base nueva creada con `stageup_bd.sql` ya la incluye.

```
psql -U postgres -d stageup -f database/migracion_v2_clientes_solistas.sql
```

## Contactar y contratar desde los perfiles

- Cada músico puede registrar su **teléfono / WhatsApp** (opcional). Las bandas usan el teléfono de su líder.
- El teléfono **solo lo ven los clientes y administradores** (y el propio músico); los demás músicos no.
- En *Buscar músicos* y *Grupos musicales*, el cliente tiene los botones **Contratar** (elige uno de sus eventos próximos y el monto) y **WhatsApp** (abre un chat con un mensaje ya escrito).
- Si ya tenías la base instalada, ejecuta una vez `database/migracion_v3_telefonos.sql`.

## Datos de demostración (opcional, todo ficticio)

- `database/datos_demo.sql` carga 18 músicos y cantantes solistas, 5 bandas, 4 clientes, 12 eventos (8 pasados y 4 próximos) con artistas contratados y solicitudes, y 37 reservas de salas. Así las gráficas de ingresos se ven completas. Ejecútalo después de la migración; se puede repetir sin duplicar.
- Todo lleva la marca `[DEMO]` o el correo `@demo.stageup.local`, y las reservas y contrataciones tienen `es_demo = TRUE`. En *Estadísticas* hay un interruptor para incluir u ocultar los datos de demostración, así que nunca se confunden con los ingresos reales.
- Las cuentas demo no pueden iniciar sesión.
- Para quitar todo: `psql -U postgres -d stageup -f database/quitar_datos_demo.sql`.

## Espacio del músico

- Al iniciar sesión, el músico entra a **Mi espacio** (`/mi-espacio`): su perfil, sus invitaciones (aceptar o rechazar), sus presentaciones y propuestas de contratación, sus grupos (y si es líder) y su disponibilidad. La búsqueda de otros músicos está en **Buscar músicos**.
