# WA CRM MVP

Monorepo inicial para el MVP comercialmente vendible:

- Web Starter
- overlay sobre WhatsApp Web
- contacto 360
- pipeline
- tareas
- agenda
- recordatorios
- dashboard basico
- onboarding adaptativo para ventas, barberia y clinica basica

## Stack

- **Web app**: Next.js + React + Tailwind CSS
- **API**: NestJS + Prisma + PostgreSQL
- **Infra**: PostgreSQL + Redis con Docker Compose
- **Extension**: Chrome Extension MV3 para overlay sobre WhatsApp Web
- **Shared**: tipos de dominio compartidos

## Estructura

```text
apps/
  api/        NestJS + Prisma
  web/        Next.js dashboard y onboarding
  extension/  Overlay MVP para WhatsApp Web
packages/
  shared/     Tipos compartidos
```

## Paso 1. Instalar dependencias

```bash
npm install
```

## Paso 2. Levantar base de datos y Redis

```bash
npm run db:up
```

## Paso 3. Variables de entorno

Copia los `.env.example`:

```bash
cp .env.example .env
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
```

## Paso 4. Prisma

```bash
npm run db:generate
npm run db:push
npm run db:seed
```

## Paso 5. Levantar API y web

Terminal 1:

```bash
npm run dev:api
```

Terminal 2:

```bash
npm run dev:web
```

## Paso 6. Cargar extension en Chrome

1. Abre `chrome://extensions`
2. Activa `Developer mode`
3. `Load unpacked`
4. Selecciona `apps/extension`
5. Abre `https://web.whatsapp.com`

## Que trae esta base

### API
- `/health`
- `/onboarding/kits`
- `/onboarding/bootstrap`
- `/contacts`
- `/contacts/:id`
- `/contacts/:id/notes`
- `/opportunities`
- `/opportunities/:id/stage`
- `/tasks`
- `/tasks/:id/status`
- `/appointments`
- `/appointments/:id/status`
- `/dashboard/summary`

### Web
- home
- onboarding
- dashboard
- contactos
- pipeline
- agenda
- tareas
- vista contacto 360

### Extension
- panel lateral fijo en WhatsApp Web
- deteccion visual del chat activo
- accesos rapidos a CRM, agenda y tareas

## Siguiente iteracion sugerida

1. auth real con JWT y RBAC
2. lookup real del contacto desde la extension por telefono/chat activo
3. inbox compartido y conversaciones
4. automatizacion de recordatorios
5. calendario por recurso y validacion de solapamientos
6. upgrade path a Cloud Pro
