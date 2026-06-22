Plataforma SaaS de gestión de torneos de pádel (esqueleto).

## Requisitos

- Node.js 20+
- PostgreSQL

## Puesta en marcha (local)

1. Copia variables de entorno:

```bash
cp .env.example .env
```

2. Ajusta `DATABASE_URL` (y `NEXTAUTH_SECRET`) en `.env`.

3. Genera la base de datos (migraciones) y datos iniciales (roles/permisos + club demo):

```bash
npm run prisma:migrate
npm run prisma:seed
```

4. Arranca el servidor:

```bash
npm run dev
```

Abre `http://localhost:3000`.

## Idioma

- La interfaz soporta `es` y `en`.
- El idioma activo se guarda en la cookie `locale`.
- Si no existe esa cookie, la app usa `es` por defecto y la crea en la navegación.

## Login (modo desarrollo)

- La ruta `/auth/login` usa Credentials (solo email) para poder probar el panel rápidamente.
- Controlado por `DEV_LOGIN_ENABLED=true` en `.env`.
- Al entrar, se crea (si existe) una membresía automática en el club `demo-club` con rol `ORGANIZER`.

## Rutas principales

- Público:
  - `/` directorio global de torneos publicados
  - `/[club]` home pública del club
  - `/[club]/torneo/[slug]` ficha pública del torneo
- Admin:
  - `/admin` dashboard
  - `/admin/torneos` listado
  - `/admin/torneos/nuevo` crear torneo (mínimo)
  - `/admin/torneos/[id]` detalle básico

## Estructura por módulos

El código de negocio vive en `src/modules/*`:

- `tournaments`: acciones y queries de torneos
- `registrations`: inscripciones (skeleton)
- `competition`: generación de cuadros y round-robin (skeleton)
- `scheduling`: detección de solapes (skeleton)

## Notas

- Prisma: `prisma/schema.prisma`
- Seeds: `prisma/seed.ts`
- Middleware: `src/middleware.ts` (protege `/admin`)
- Formularios: `src/components/forms` y `docs/forms.md`
