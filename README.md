# Vadnal's — Cursos de Pastelería, Pasteles Artesanales e Insumos

Aplicación full-stack interactiva construida con **Angular 20** (Standalone + Signals), **NestJS 11** (API REST + TypeORM + JWT) y **PostgreSQL**.

## Funcionalidades principales

- **Autenticación con JWT y Roles (`USER` / `ADMIN`)**: registro, inicio de sesión, sesión persistente, guards de ruta y panel protegido.
- **Catálogo Dinámico con Filtros en Tiempo Real (PostgreSQL)**:
  - Filtra por **Cursos Interactivos**, **Pasteles Finalizados** e **Insumos / Kits**.
  - Búsqueda instantánea, categoría, nivel de curso, etiquetas dietéticas (`Vegano`, `Sin gluten`, `Sin lácteos`), precio máximo, stock y ordenamiento dinámico.
- **Carrito Unificado y Persistente**:
  - Permite combinar cursos, pasteles terminados e insumos/utensilios en el mismo pedido.
  - Botón para añadir en un clic todos los insumos recomendados de un curso.
  - Carrito de invitado (`localStorage`) que se sincroniza automáticamente con PostgreSQL al iniciar sesión.
- **Checkout Completo + Inscripción Automática**:
  - Guarda órdenes y líneas de pedido en PostgreSQL, descuenta stock físico y desbloquea cursos instantáneamente.
- **Aula Interactiva de Cursos**:
  - Plan de lecciones, checklist interactivo por clase, temporizador de horneado integrado, notas personales y seguimiento de progreso guardado en PostgreSQL.
- **Panel Docente / Admin (`/admin`)**:
  - Métricas reales, **ABM completo de productos y cursos** (altas, bajas, modificaciones, ocultar/activar, ingredientes, etiquetas y precios), **editor de clases/lecciones** (checklist, temporizador de horno, tips) y gestión del estado de los pedidos.

## Estructura del proyecto

```
cakes/
├── backend/            # NestJS + TypeORM + PostgreSQL (puerto 3000)
├── frontend/           # Angular 20 + Proxy /api (puerto 4200)
├── database/
│   └── schema.sql      # Esquema SQL de referencia para PostgreSQL
└── docker-compose.yml  # PostgreSQL 16 opcional con Docker
```

## Cómo ejecutarlo localmente

### 1. Base de datos PostgreSQL

**Opción A — PostgreSQL local (`psql`):**
```bash
createdb atelier_dulce
```
*(Verifica `backend/.env` para ajustar `DB_USERNAME` y `DB_PASSWORD` si tu usuario local es distinto.)*

**Opción B — Docker Compose:**
```bash
docker compose up -d
```
*(Si usas Docker, pon `DB_USERNAME=atelier` y `DB_PASSWORD=atelier123` en `backend/.env`.)*

### 2. Backend (NestJS)
```bash
cd backend
npm install
npm run start:dev
```
Al iniciar, TypeORM sincroniza las tablas y `SeedService` crea automáticamente el catálogo inicial (4 cursos con lecciones, 4 pasteles finalizados, 4 insumos/kits) y las cuentas demo.

### 3. Frontend (Angular)
```bash
cd frontend
npm install
npm start
```
Abre **http://localhost:4200** en tu navegador.

## Cuentas de prueba (Seed automático)

| Rol | Correo | Contraseña |
| --- | --- | --- |
| **Docente / Admin** (ABM productos y editor de cursos/clases) | `docente@vadnals.com` | `Vadnals123!` |
| **Estudiante** (con curso activo) | `sofia@vadnals.com` | `Dulce123!` |
