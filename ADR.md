# Architecture Decision Records (ADR)

Registro de decisiones arquitectónicas tomadas durante el desarrollo del challenge DOMUS Movies API.

---

## ADR-001: Feature-Based Architecture

### Contexto

El proyecto requiere dos funcionalidades principales (Directores y Películas) con posibilidad de crecer. Se necesita una estructura que sea escalable y mantenible.

### Decisión

Implementar una arquitectura basada en features/módulos en lugar de agrupar por tipo de archivo (components/, services/, etc.).

**Estructura adoptada:**

```
src/features/
  ├── directors/
  │   ├── components/
  │   ├── hooks/
  │   └── services/
  └── movies/
      ├── components/
      ├── hooks/
      └── services/
```

### Consecuencias

**Positivas:**

- ✅ Cada feature es autónomo y autocontenido
- ✅ Fácil de entender qué código pertenece a qué funcionalidad
- ✅ Facilita el trabajo en equipo (menos conflictos de merge)
- ✅ Permite eliminar/mover features completas sin afectar otras partes
- ✅ Escalable: agregar nuevas features no complica las existentes

**Negativas:**

- ⚠️ Puede haber duplicación de componentes si no se identifican correctamente los compartidos
- ⚠️ Requiere disciplina para decidir qué va en `core/` vs `features/`

**Mitigación:**

- Creamos carpeta `core/` para código verdaderamente compartido (API client, tipos globales, componentes genéricos)
- Regla: si 2+ features lo necesitan, va a `core/`

---

## ADR-002: Client-Side Filtering vs Server-Side

### Contexto

La API de películas (`https://challenge.iugolabs.com/api/movies/search?page=<N>`) solo proporciona paginación básica. No hay endpoints para filtrar por título, año, género o director. Se necesita permitir filtrado avanzado.

### Decisión

Implementar filtrado completo en el cliente después de cargar todos los datos paginados.

**Implementación:**

- Cargar todas las páginas usando async generator (`fetchAllMoviesPages`)
- Cachear en React Query con `staleTime: 5 minutos`
- Filtrar en memoria usando funciones puras en `moviesService.ts`

### Consecuencias

**Positivas:**

- ✅ Filtrado instantáneo sin latencia de red
- ✅ Filtros complejos y combinados sin limitaciones de API
- ✅ Paginación local ultra-rápida
- ✅ React Query cachea los datos durante 5 minutos
- ✅ Permite ordenamiento y búsqueda avanzada

**Negativas:**

- ❌ Carga inicial más pesada (~500 películas ≈ 100KB comprimido)
- ❌ No escalable para datasets muy grandes (>10,000 items)
- ❌ Uso de memoria del cliente
- ❌ No refleja cambios en tiempo real del servidor

**Mitigación:**

- Implementamos "lazy loading": datos se cargan solo cuando el usuario lo solicita (botón "Ver todas" o aplicar filtros)
- Paginación local (10 items por página) mantiene el DOM ligero
- Para este challenge con ~500 películas, el trade-off es aceptable

**Alternativas consideradas:**

1. ❌ **Multiple API requests**: Hacer un request por cada combinación de filtros → Muy lento, sobrecarga de red
2. ❌ **Sin filtros**: Solo mostrar datos paginados → No cumple requerimientos del challenge
3. ✅ **Client-side (elegida)**: Balance óptimo entre UX y complejidad

---

## ADR-003: React Query para Data Fetching

### Contexto

La aplicación necesita:

- Cargar datos paginados de la API
- Manejar estados de loading/error/success
- Cachear resultados para evitar requests repetidos
- Cancelar requests al cambiar filtros
- Deduplicar requests duplicados

### Decisión

Usar TanStack Query (React Query) en lugar de `useState` + `useEffect` + `fetch`.

**Configuración:**

```typescript
staleTime: 5 * 60 * 1000; // 5 minutos
refetchOnWindowFocus: false;
```

### Consecuencias

**Positivas:**

- ✅ Cache automático con invalidación inteligente
- ✅ Deduplicación de requests (múltiples componentes usan mismos datos)
- ✅ Estados de loading/error manejados elegantemente
- ✅ Cancelación automática de requests obsoletos
- ✅ Revalidación en background
- ✅ DevTools para debugging en desarrollo
- ✅ Reduce código boilerplate en ~70%

**Negativas:**

- ⚠️ Dependencia adicional (~13KB gzipped)
- ⚠️ Curva de aprendizaje para el equipo
- ⚠️ Requiere configurar query keys correctamente

**Mitigación:**

- La dependencia vale la pena por la funcionalidad
- Query keys bien estructuradas: `['movies', filters]`, `['directors', threshold]`
- Documentación y ejemplos en el código

**Alternativas consideradas:**

1. ❌ **SWR**: Más simple pero menos potente, sin cancel de requests
2. ❌ **useState + useEffect**: Mucho código boilerplate, propenso a bugs (race conditions, memory leaks)
3. ✅ **React Query (elegida)**: Estándar de la industria, más completo

---

## ADR-004: Lazy Loading de Datos

### Contexto

La tabla de películas con ~500 items podría cargar automáticamente al montar el componente, pero esto:

- Consume datos del usuario innecesariamente
- Aumenta el tiempo de carga inicial
- El usuario podría solo querer usar filtros específicos

### Decisión

Implementar "lazy loading" controlado por el usuario:

- Tabla vacía al inicio con mensaje "Busca películas usando los filtros"
- Botón "Ver todas las películas" para carga explícita
- Auto-carga solo cuando se aplican filtros

**Implementación:**

```typescript
const [shouldFetch, setShouldFetch] = useState(false);

useMovies(filters, page, pageSize, shouldFetch); // enabled = shouldFetch
```

### Consecuencias

**Positivas:**

- ✅ Mejor UX: usuario controla cuándo cargar datos
- ✅ Ahorro de datos y batería en móviles
- ✅ Tiempo de carga inicial más rápido
- ✅ Reduce requests innecesarios a la API
- ✅ Usuario puede aplicar filtros antes de cargar

**Negativas:**

- ⚠️ Un paso extra para ver datos (clic en botón)
- ⚠️ Ligeramente más complejo que auto-load

**Mitigación:**

- Botón prominente y mensaje claro
- Auto-carga cuando se aplican filtros
- Estado vacío atractivo visualmente

---

## ADR-005: Service Layer Separado

### Contexto

La lógica de negocio (filtrado, agregación, cálculos) puede estar:

- En componentes React (mezclada con UI)
- En custom hooks (acoplada a React)
- En servicios puros (separada y testeable)

### Decisión

Crear service layer con funciones puras en `features/*/services/`:

- `directorsService.ts`: Lógica de agregación de directores
- `moviesService.ts`: Lógica de filtrado y búsqueda

**Características:**

- ✅ Funciones puras (sin efectos secundarios)
- ✅ Sin dependencias de React
- ✅ Fácilmente testeable con Jest
- ✅ Reutilizable desde cualquier hook o componente

### Consecuencias

**Positivas:**

- ✅ Testing más fácil y rápido (sin necesidad de React Testing Library)
- ✅ Lógica reutilizable entre features o en backend
- ✅ Separación clara de responsabilidades
- ✅ Facilita migrar a server-side en el futuro
- ✅ Coverage de tests más alto y significativo

**Negativas:**

- ⚠️ Una capa más de abstracción
- ⚠️ Puede parecer over-engineering para proyectos muy pequeños

**Mitigación:**

- Vale la pena incluso para proyectos medianos
- Estructura estándar en equipos profesionales
- Facilita onboarding de nuevos desarrolladores

**Ejemplo de uso:**

```typescript
// ❌ Antes: Lógica mezclada en componente
function MoviesTable() {
  const filtered = movies.filter((m) => m.Title.includes(search));
  // ...
}

// ✅ Después: Lógica en service
function MoviesTable() {
  const filtered = searchMovies({ title: search }, page, pageSize);
  // ...
}
```

---

## ADR-006: Code Splitting y Lazy Loading de Componentes

### Contexto

El modal de detalles de película (`MovieDetailsDialog`) es un componente grande con muchas dependencias (Dialog de Radix UI, Badges, etc.) pero solo se usa cuando el usuario hace clic en "Ver detalles".

### Decisión

Implementar lazy loading con `React.lazy()` y `Suspense`:

```typescript
const MovieDetailsDialog = lazy(() =>
  import('./MovieDetailsDialog').then(mod => ({ default: mod.MovieDetailsDialog }))
);

// En render
<Suspense fallback={<Skeleton />}>
  <MovieDetailsDialog movie={movie} open={open} />
</Suspense>
```

### Consecuencias

**Positivas:**

- ✅ Reduce bundle inicial en ~15KB
- ✅ Modal se carga solo cuando se necesita
- ✅ Mejora Lighthouse score (First Contentful Paint)
- ✅ Next.js automáticamente code-split por rutas

**Negativas:**

- ⚠️ Leve delay la primera vez que se abre el modal
- ⚠️ Complejidad adicional en testing (mocks de lazy)

**Mitigación:**

- Modal es rápido de cargar (< 100ms)
- Suspense con fallback suave
- Cacheo del navegador para aperturas subsecuentes

---

## Resumen de Trade-offs

| Decisión              | Beneficio Principal         | Costo Principal       | Veredicto                      |
| --------------------- | --------------------------- | --------------------- | ------------------------------ |
| Feature-Based Arch    | Escalabilidad               | Estructura inicial    | ✅ Vale la pena                |
| Client-Side Filtering | UX instantánea              | Carga inicial         | ✅ Aceptable para este dataset |
| React Query           | Manejo profesional de datos | Dependencia adicional | ✅ Estándar de industria       |
| Lazy Loading          | Control del usuario         | Un paso extra         | ✅ Mejor UX a largo plazo      |
| Service Layer         | Testabilidad                | Abstracción adicional | ✅ Best practice               |
| Code Splitting        | Bundle más pequeño          | Complejidad           | ✅ Mejora significativa        |

---

## Decisiones NO Tomadas (y por qué)

### ❌ No implementamos: Server-Side Rendering (SSR)

**Razón**:

- Los datos cambian frecuentemente (no es contenido estático)
- Requiere autenticación potencial en el futuro
- Client-side rendering es suficiente para una app interna
- Next.js ya optimiza con automatic code splitting

### ❌ No implementamos: Estado global (Redux/Zustand)

**Razón**:

- React Query maneja el estado de servidor
- Estado de UI es local a cada feature
- Props drilling no es un problema con la estructura actual

### ❌ No implementamos: Persistencia de filtros en URL

**Razón**:

- No era requerimiento del challenge
- Añadiría complejidad sin valor inmediato
- Fácil de agregar después si se necesita

---

**Última actualización**: 2025-01-19  
**Autor**: Aldana Menoni
**Proyecto**: DOMUS Frontend Challenge
