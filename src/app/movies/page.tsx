import { MoviesErrorBoundary } from '@/features/movies/components/MoviesErrorBoundary';
import { MoviesExplorer } from '@/features/movies/components/MoviesExplorer';

export default function MoviesPage() {
  return (
    <div className="container py-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Explorar Películas</h1>
          <p className="text-muted-foreground">
            Busca y filtra películas por título, año, género y director
          </p>
        </div>

        <MoviesErrorBoundary>
          <MoviesExplorer />
        </MoviesErrorBoundary>
      </div>
    </div>
  );
}
