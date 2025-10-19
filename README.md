# DOMUS Frontend Challenge - Movies API

Aplicación web para explorar un catálogo de películas y calcular estadísticas de directores. Desarrollada como parte del proceso de selección para Frontend Senior en DOMUS.

## Inicio Rápido

```bash
# Instalar dependencias
npm install

# Modo desarrollo
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

## 📜 Scripts Disponibles

```bash
# Desarrollo
npm run dev          # Servidor de desarrollo (localhost:3000)
npm run build        # Build de producción
npm run start        # Servidor de producción

# Calidad de código
npm run lint         # Ejecutar ESLint
npm run lint:fix     # Auto-fix de ESLint
npm run format       # Formatear con Prettier
npm run typecheck    # Verificar tipos TypeScript

# Testing
npm run test              # Ejecutar tests
npm run test:watch        # Tests en modo watch
npm run test:coverage     # Coverage report
```

---

## Funcionalidades

### 1. Directores por Umbral

- **Input numérico** con validación (no negativo, solo números)
- **Cálculo dinámico** de directores con más películas que el umbral especificado
- **Normalización** de datos (case-insensitive, trimming)
- **Ordenamiento alfabético** de resultados
- **Estados de UI**: loading (skeleton), error, vacío, éxito

### 2. Explorador de Películas

- **Tabla paginada** con ordenamiento por columna (título, año)
- **Filtros avanzados**:
  - Búsqueda por título
  - Rango de años (con validación)
  - Género (multi-select)
  - Director (select único)
- **Lazy loading**: datos se cargan solo cuando el usuario aplica filtros o hace clic en "Ver todas"
- **Modal de detalles** con información completa de cada película
- **Paginación** con controles de navegación y contadores
- **Estados de UI**: loading, error, vacío, resultados

---

## Arquitectura

### Estructura del Proyecto

```
src/
├── app/                      # Next.js App Router
│   ├── directors/            # Página de directores
│   ├── movies/               # Página de películas
│   ├── layout.tsx            # Layout raíz con navbar
│   └── providers.tsx         # Providers de React Query
├── core/                     # Código compartido
│   ├── api/                  # Capa de API
│   │   └── moviesApi.ts      # Cliente HTTP + generador async
│   ├── components/           # Componentes reutilizables
│   │   └── ErrorBoundary.tsx # Error boundary genérico
│   └── types/                # Tipos TypeScript globales
│       └── api.types.ts      # DTOs y tipos de API
└── features/                 # Módulos por funcionalidad
    ├── directors/
    │   ├── components/       # UI de directores
    │   ├── hooks/            # Custom hooks
    │   └── services/         # Lógica de negocio
    └── movies/
        ├── components/       # UI de películas
        ├── hooks/            # Custom hooks (React Query)
        └── services/         # Lógica de negocio y filtrado
```

---

## 🛠️ Stack Tecnológico

### Core

- **Next.js 15** - React framework con App Router
- **TypeScript 5** - Tipado estático estricto
- **React 19** - UI library con React Compiler

### Styling

- **Tailwind CSS 4** - Utility-first CSS
- **shadcn/ui** - Componentes accesibles con Radix UI
- **Lucide React** - Iconos

### Data Management

- **TanStack Query (React Query)** - Data fetching, caching, sincronización
- **TanStack Table** - Tablas potentes y flexibles

### Testing

- **Jest** - Testing framework
- **React Testing Library** - Component testing
- **@testing-library/user-event** - Simulación de interacciones

### Code Quality

- **ESLint** - Linting con reglas estrictas
- **Prettier** - Formateo consistente
- **TypeScript strict mode** - Máxima seguridad de tipos

---

**Desarrollado como parte del proceso de selección de DOMUS**
