# Uso de IA en el Desarrollo del Challenge

Este documento registra el uso de Inteligencia Artificial (específicamente Claude Sonnet 4.5 via Cursor) durante el desarrollo del challenge DOMUS Movies API, cumpliendo con los requisitos de trazabilidad del proceso de selección.

---

## Metodología de Trabajo

**Herramienta utilizada**: Cursor (Editor con Claude Sonnet 4.5 integrado)  
**Modo de trabajo**: Pair Programming con IA
**Rol del desarrollador**: Dirección técnica, validación, ajustes manuales  
**Rol de la IA**: Generación de código base, sugerencias arquitectónicas, debugging

---

## 1. Setup Inicial del Proyecto

### Prompts Utilizados

**Prompt inicial:**

> "Necesito crear un proyecto Next.js 15 con TypeScript, Tailwind CSS 4, React Query, Jest y shadcn/ui."

**Impacto:**

- ✅ Configuración inicial de Next.js con App Router
- ✅ Setup de TypeScript con modo estricto
- ✅ Configuración de Jest + React Testing Library
- ✅ Instalación de shadcn/ui

**Ajustes manuales:**

- ⚙️ Configuré manualmente el `tsconfig.json` con paths aliases más específicos
- ⚙️ Ajusté la configuración de Jest para manejar ESM modules de Next.js
- ⚙️ Modifiqué `tailwind.config.ts` para incluir custom colors del diseño

**Archivos afectados:**

- `package.json`
- `tsconfig.json`
- `jest.config.js`
- `tailwind.config.ts`

**Documentación consultada:**

- [Next.js 15 Documentation](https://nextjs.org/docs)
- [shadcn/ui Installation](https://ui.shadcn.com/docs/installation/next)

---

## 2. API Client y Data Fetching

### Prompts Utilizados

**Prompt técnico:**

> "La API devuelve películas paginadas en `https://challenge.iugolabs.com/api/movies/search?page=<N>`. Necesito cargar todas las páginas automáticamente. ¿Async generators serían una buena opción? Muéstrame cómo implementarlo."

**Impacto:**

- ✅ Implementación de `fetchAllMoviesPages` como async generator
- ✅ Base de código funcional para iterar sobre páginas
- ✅ React Query hooks configurados

**Ajustes manuales:**

- ⚙️ Refactoricé el código generado separando en dos funciones: `fetchMoviesPage` (single page) y `fetchAllMoviesPages` (generator)
- ⚙️ Creé una clase de error personalizada `MoviesApiError` con `statusCode` y `originalError`
- ⚙️ Agregué manejo robusto de errores: verificación de `response.ok`, manejo de `AbortError`, network errors
- ⚙️ **Agregué check de `signal?.aborted` en el generator**: Para detener la carga de páginas adicionales cuando se cancela (no solo el fetch individual)
- ⚙️ El generator ahora solo orquesta, delegando el fetching y error handling a `fetchMoviesPage`
- ⚙️ Agregué tipos explícitos: `Promise<MoviesApiResponse>` y `AsyncGenerator<MoviesApiResponse>`
- ⚙️ Modifiqué la configuración de React Query: cambié `staleTime` de 1 minuto a 5 minutos basándome en los patrones de uso esperados
- ⚙️ Agregué `refetchOnWindowFocus: false` porque no es necesario en este caso de uso

**Archivos afectados:**

- `src/core/api/moviesApi.ts`
- `src/app/providers.tsx`
- `src/features/movies/hooks/useMovies.ts`
- `src/features/directors/hooks/useDirectorsThreshold.ts`

**Código generado vs final:**

```typescript
// ✅ Generado por IA (base correcta)
export async function* fetchAllMoviesPages() {
  let currentPage = 1;
  let totalPages = 1;

  while (currentPage <= totalPages) {
    const response = await fetch(`${API_BASE_URL}?page=${currentPage}`);
    const data = await response.json();
    yield data;
    currentPage++;
  }
}

// ⚙️ Refactoring manual (mejor arquitectura)
// Creé fetchMoviesPage como función independiente con manejo de errores completo
export async function fetchMoviesPage(
  page: number,
  signal?: AbortSignal
): Promise<MoviesApiResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}?page=${page}`, {
      signal,
      headers: { 'Content-Type': 'application/json' },
    });
    if (!response.ok) {
      throw new MoviesApiError(`HTTP error! status: ${response.status}`, response.status);
    }
    return await response.json();
  } catch (error) {
    // Manejo de errores (AbortError, network errors, etc.)
    // ...
  }
}

// Generator simplificado que usa fetchMoviesPage
export async function* fetchAllMoviesPages(
  signal?: AbortSignal
): AsyncGenerator<MoviesApiResponse> {
  let currentPage = 1;
  let totalPages = 1;
  while (currentPage <= totalPages) {
    // ✨ Check para detener el generator si se cancela entre páginas
    if (signal?.aborted) {
      throw new MoviesApiError('Request aborted', 408);
    }

    const response = await fetchMoviesPage(currentPage, signal);
    totalPages = response.total_pages;
    yield response;
    currentPage++;
  }
}
```

**Documentación consultada:**

- [TanStack Query Documentation](https://tanstack.com/query/latest)
- [MDN: AbortSignal](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal)

---

## 3. Componentes UI y shadcn/ui

### Prompts Utilizados

**Prompt de UI:**

> "Voy a crear el componente DirectorsThreshold con un input numérico, validaciones, y mostrar resultados en una tabla. Ayúdame a implementar los estados de loading/error/empty con shadcn/ui."

**Impacto:**

- ✅ Componente base con estructura correcta
- ✅ Guía sobre uso de shadcn/ui components (Card, Input, Button, Table)
- ✅ Ejemplos de estados de UI

**Ajustes manuales:**

- ⚙️ La IA generó el componente completo en un archivo. Lo separé en `DirectorsThreshold` (formulario) y `DirectorsResult` (resultados) para mejor modularidad
- ⚙️ Agregué validaciones más estrictas (no permitir strings vacíos, manejar `0000` como `0`)
- ⚙️ Mejoré mensajes de error para ser más descriptivos en español
- ⚙️ Agregué `autoComplete="off"` para accesibilidad (sugerencia de Arc Toolkit)

**Archivos afectados:**

- `src/features/directors/components/DirectorsThreshold.tsx`
- `src/features/directors/components/DirectorsResult.tsx`
- `src/features/movies/components/MoviesExplorer.tsx`
- `src/features/movies/components/MoviesFilters.tsx`

**Reflexión:**
La IA es excelente generando estructura y boilerplate de componentes, pero las decisiones de UX (como mensajes de error, validaciones específicas, y separación de responsabilidades) requirieron mi intervención constante.

---

## 4. Lazy Loading y Code Splitting

### Prompts Utilizados

**Prompt de performance:**

> "Planeo implementar lazy loading del modal MovieDetailsDialog con React.lazy y Suspense para reducir el bundle inicial. ¿Es la mejor estrategia en Next.js o hay alguna consideración especial?"

**Impacto:**

- ✅ Implementación de `React.lazy()` y `Suspense`
- ✅ Lazy loading de `ReactQueryDevtools` en desarrollo
- ✅ Reducción de bundle inicial

**Ajustes manuales:**

- ⚙️ La IA usó sintaxis incorrecta: `lazy(() => import('./Component'))`. Lo corregí a: `lazy(() => import('./Component').then(mod => ({ default: mod.ComponentName })))`
- ⚙️ Agregué fallback de Skeleton más apropiado en lugar del genérico `<div>Loading...</div>`
- ⚙️ Configuré para que `ReactQueryDevtools` solo se cargue en desarrollo

**Archivos afectados:**

- `src/features/movies/components/MoviesExplorer.tsx`
- `src/app/providers.tsx`

**Código corregido:**

```typescript
// ❌ Código de IA (no funciona con named exports)
const MovieDetailsDialog = lazy(() => import('./MovieDetailsDialog'));

// ✅ Corrección manual
const MovieDetailsDialog = lazy(() =>
  import('./MovieDetailsDialog').then((mod) => ({ default: mod.MovieDetailsDialog }))
);
```

---

## 5. Testing

### Prompts Utilizados

**Prompt de testing:**

> "Voy a crear tests unitarios para calculateDirectorsByThreshold. Planeo cubrir: duplicados, case-sensitivity, trimming, múltiples directores, edge cases (null, undefined, negativo). ¿Se te ocurre algún caso que me esté faltando?"

**Impacto:**

- ✅ Suite de tests base bien estructurada
- ✅ Casos de prueba principales identificados
- ✅ Setup de mocks correcto

**Ajustes manuales:**

- ⚙️ Agregué test para threshold = 0 que la IA no había considerado
- ⚙️ Implementé test para threshold negativo (debe retornar array vacío)
- ⚙️ Agregué test de trimming para directores con espacios en blanco
- ⚙️ Corregí aserciones de tests de componentes: la IA buscaba elementos con `getByRole('heading')` pero shadcn/ui usa `<div>` para `CardTitle`
- ⚙️ Implementé mocks flexibles para `useMoviesFilters` después de que la IA generara mocks hardcodeados que no funcionaban

**Archivos afectados:**

- `src/features/directors/services/__tests__/directorService.test.ts` (6 tests)
- `src/features/directors/components/__tests__/DirectorsThreshold.test.tsx`
- `src/features/directors/components/__tests__/DirectorsResult.test.tsx`
- `src/features/movies/services/__tests__/moviesService.test.ts` (19 tests)
- `src/features/movies/components/__tests__/MoviesExplorer.test.tsx` (20 tests)

**Reflexión:**
La IA es muy buena generando estructuras de tests, pero:

- Tiende a crear tests demasiado complejos para edge cases
- No considera quirks de librerías específicas (como Radix UI)
- Requiere ajustes constantes en assertions
- Los mocks necesitan mucha intervención manual

---

## 6. Accesibilidad

### Prompts Utilizados

**Prompt de a11y:**

> "Acabo de hacer una auditoría con Arc Toolkit. Veo errores de: falta autoComplete en inputs, íconos sin aria-hidden, jerarquía de headings rota. ¿Hay alguna buena práctica adicional que deba considerar más allá de estos fixes?"

**Impacto:**

- ✅ Identificación de problemas de accesibilidad
- ✅ Sugerencias de fixes correctas

**Ajustes manuales:**

- ⚙️ Agregué `autoComplete="off"` en inputs donde la IA no lo había considerado
- ⚙️ Corregí jerarquía de headings: cambié `<h3>` a `<div>` en `MovieDetailsDialog` porque `DialogTitle` ya es `<h2>`
- ⚙️ Agregué `aria-hidden="true"` a **todos** los íconos decorativos (la IA solo lo hizo en algunos)
- ⚙️ Implementé validación de rango de años con estados `aria-invalid` y `aria-describedby`

**Archivos afectados:**

- `src/features/movies/components/MovieDetailsDialog.tsx`
- `src/features/movies/components/MoviesFilters.tsx`
- `src/features/movies/components/MoviesTable.tsx`
- `src/app/layout.tsx` (emoji del navbar)

**Documentación consultada:**

- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
- [Radix UI Accessibility](https://www.radix-ui.com/primitives/docs/overview/accessibility)
- [Arc Toolkit Documentation](https://www.arc-toolkit.com/)

---

## 7. Debugging y Resolución de Problemas

### Problemas Resueltos con Ayuda de IA

#### 7.1 CORS Error

**Problema:**

```
Access to fetch at 'https://challenge.iugolabs.com/api/movies/' blocked by CORS
```

**Prompt:**

> "Tengo un error de CORS al hacer fetch a la API. El endpoint es https://challenge.iugolabs.com/api/movies/search?page=1"

**Solución de la IA:**
La IA identificó que la URL estaba mal (faltaba `/search`).

**Ajuste manual:**

- ⚙️ Verifiqué la documentación del challenge y confirmé que era `/api/movies/search`
- ⚙️ Actualicé `API_BASE_URL` en `moviesApi.ts`

## 8. Validaciones y Lógica de Negocio

### Prompts Utilizados

**Prompt de validación:**

> "En el filtro de años, el usuario puede poner yearFrom=2020 y yearTo=2010 (inválido). Planeo agregar validación client-side en tiempo real con feedback visual y prevenir la búsqueda. ¿Te parece la mejor UX?"

**Impacto:**

- ✅ Lógica de validación de rango implementada
- ✅ Estados de error visuales

**Ajustes manuales:**

- ⚙️ La IA implementó validación solo en el submit. Yo agregué validación en tiempo real con feedback visual inmediato
- ⚙️ Mejoré los mensajes de error para ser más específicos
- ⚙️ Agregué lógica en `handleFilterChange` para no activar búsqueda si el rango es inválido

**Archivos afectados:**

- `src/features/movies/components/MoviesFilters.tsx`
- `src/features/movies/components/MoviesExplorer.tsx`

**Código mejorado:**

```typescript
// ✅ Validación en tiempo real (mi adición)
const yearRangeError =
  filters.yearFrom && filters.yearTo && filters.yearFrom > filters.yearTo
    ? 'El año "desde" no puede ser mayor que el año "hasta"'
    : null;

// ✅ Prevenir búsqueda si hay error (mi adición)
const hasInvalidYearRange =
  updatedFilters.yearFrom &&
  updatedFilters.yearTo &&
  updatedFilters.yearFrom > updatedFilters.yearTo;

if (hasInvalidYearRange) {
  setShouldFetch(false);
  return;
}
```

---

## Patrones Identificados

### Cuando la IA fue Excelente ✅

1. **Boilerplate y setup**: Configuraciones iniciales, estructura de archivos
2. **Componentes base**: Estructura HTML/JSX correcta
3. **Sugerencias arquitectónicas**: Feature-based, service layer, separación de concerns
4. **Identificación de problemas**: CORS, configuraciones incorrectas

### Cuando Requerí Intervención Manual ⚙️

1. **Optimizaciones**: La IA tiende a over-optimize o under-optimize
2. **Accesibilidad**: Requiere validación manual y uso de herramientas específicas
3. **UX decisions**: Mensajes de error, validaciones, feedback visual
4. **Testing**: Mocks complejos, aserciones específicas de librerías
5. **Edge cases**: La IA no siempre considera todos los casos límite
6. **Decisiones de diseño**: Cuándo separar componentes, nivel de abstracción

### Cuando la IA Falló ❌

1. **Mocks de React hooks**: Generó código que no funcionaba, tuve que reescribir
2. **AbortSignal en tests**: Tests demasiado complejos que fallaban
3. **Lazy loading con named exports**: Sintaxis incorrecta
4. **Radix UI quirks**: No conocía comportamiento específico de shadcn components

---

## Reflexiones Finales

### Lo que Funcionó Bien

- **Pair Programming**: Usar IA como colaborador técnico que genera código base que yo reviso y mejoro
- **Iteración rápida**: La IA acelera el ciclo de prueba-error-corrección
- **Exploración**: Preguntar "por qué" y "cuáles son las alternativas" genera insights valiosos
- **Documentación on-demand**: La IA explica conceptos complejos de forma clara

### Lo que Aprendí

- **Nunca aceptar código ciegamente**: Siempre validar, entender y ajustar
- **Testing requiere más intervención**: Los tests generados por IA suelen ser frágiles
- **Arquitectura es colaborativa**: La IA sugiere, yo decido basándome en contexto
- **Accesibilidad no es automática**: Requiere herramientas especializadas y validación manual

### Mi Rol como Desarrollador

En este proyecto, mi valor agregado fue:

1. **Dirección arquitectónica**: Decidir qué sugerencias adoptar y cuáles rechazar
2. **Criterio de optimización**: Evaluar trade-offs de performance
3. **UX y accesibilidad**: Decisiones que impactan al usuario final
4. **Debugging complejo**: Resolver problemas que la IA no podía
5. **Testing robusto**: Crear tests que realmente validen funcionalidad
6. **Documentación estratégica**: README, ADR, este PROMPTS.md

---

## Herramientas y Recursos Consultados

### Documentación Oficial

- [Next.js 15 Documentation](https://nextjs.org/docs)
- [React 19 Documentation](https://react.dev)
- [TanStack Query v5](https://tanstack.com/query/latest)
- [TanStack Table v8](https://tanstack.com/table/latest)
- [shadcn/ui](https://ui.shadcn.com)
- [Tailwind CSS v4](https://tailwindcss.com/docs)
- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [React Testing Library](https://testing-library.com/docs/react-testing-library/intro)

### Artículos y Guías

- [Kent C. Dodds: Testing Implementation Details](https://kentcdodds.com/blog/testing-implementation-details)
- [Epic React: Performance Optimization](https://epicreact.dev/performance)
- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)

### Herramientas

- [Arc Toolkit](https://www.arc-toolkit.com/) - Auditoría de accesibilidad
- [React DevTools](https://react.dev/learn/react-developer-tools)
- [React Query DevTools](https://tanstack.com/query/latest/docs/devtools)

---
