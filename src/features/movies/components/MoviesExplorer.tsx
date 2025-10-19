'use client';

import { useState, useRef, useCallback, Suspense, lazy } from 'react';
import { useMoviesFilters } from '../hooks/useMoviesFilters';
import { useMovies } from '../hooks/useMovies';
import { MoviesFilters } from './MoviesFilters';
import { MoviesTable } from './MoviesTable';
import { MoviesPagination } from './MoviesPagination';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Search } from 'lucide-react';
import { MovieDTO } from '@/core/types/api.types';
import { Skeleton } from '@/components/ui/skeleton';

const MovieDetailsDialog = lazy(() =>
  import('./MovieDetailsDialog').then((mod) => ({ default: mod.MovieDetailsDialog }))
);

const PAGE_SIZE = 10;

export function MoviesExplorer() {
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedMovie, setSelectedMovie] = useState<MovieDTO | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [shouldFetch, setShouldFetch] = useState(false);

  const isViewAllRef = useRef(false);

  const { filters, updateFilter, resetFilters, hasActiveFilters } = useMoviesFilters();

  const { data, isLoading, error } = useMovies(filters, currentPage, PAGE_SIZE, shouldFetch);

  const handleFilterChange = useCallback(
    <K extends keyof typeof filters>(key: K, value: (typeof filters)[K]) => {
      updateFilter(key, value);
      setCurrentPage(1);
      isViewAllRef.current = false;

      const isEmpty =
        value === undefined || value === '' || (Array.isArray(value) && value.length === 0);

      if (isEmpty) {
        const remainingFilters = Object.entries(filters).filter(([k, v]) => {
          if (k === key) return false;
          return v !== undefined && v !== '' && (!Array.isArray(v) || v.length > 0);
        });

        if (remainingFilters.length === 0) {
          setShouldFetch(false);
          return;
        }
      }

      const updatedFilters = { ...filters, [key]: value };
      const hasInvalidYearRange =
        updatedFilters.yearFrom &&
        updatedFilters.yearTo &&
        updatedFilters.yearFrom > updatedFilters.yearTo;

      if (hasInvalidYearRange) {
        setShouldFetch(false);
        return;
      }

      if (!isEmpty) {
        setShouldFetch(true);
      }
    },
    [filters, updateFilter]
  );

  const handleResetFilters = useCallback(() => {
    resetFilters();
    setCurrentPage(1);
    setShouldFetch(false);
    isViewAllRef.current = false;
  }, [resetFilters]);

  const handleViewAll = useCallback(() => {
    isViewAllRef.current = true;
    setShouldFetch(true);
  }, []);

  const handleMovieClick = useCallback((movie: MovieDTO) => {
    setSelectedMovie(movie);
    setIsDialogOpen(true);
  }, []);

  const handlePageChange = useCallback((page: number) => {
    setCurrentPage(page);
  }, []);

  const handleDialogChange = useCallback((open: boolean) => {
    setIsDialogOpen(open);
  }, []);

  return (
    <div className="space-y-6">
      <MoviesFilters
        filters={filters}
        onFilterChange={handleFilterChange}
        onReset={handleResetFilters}
        hasActiveFilters={hasActiveFilters}
      />

      {error && (
        <Alert variant="destructive">
          <AlertDescription>Error al cargar películas: {error.message}</AlertDescription>
        </Alert>
      )}

      {!shouldFetch && !isLoading && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <Search className="h-16 w-16 text-muted-foreground mb-4" aria-hidden="true" />
            <h2 className="text-lg font-semibold mb-2">Busca películas usando los filtros</h2>
            <p className="text-sm text-muted-foreground mb-6 max-w-md">
              Aplica filtros por título, año, género o director para refinar tu búsqueda, o explora
              todo el catálogo.
            </p>
            <Button onClick={handleViewAll} size="lg">
              Ver todas las películas
            </Button>
          </CardContent>
        </Card>
      )}

      {shouldFetch && (
        <>
          {!isLoading && data && (
            <div className="text-sm text-muted-foreground">
              {data.totalCount === 0 ? (
                'No se encontraron películas'
              ) : (
                <>
                  Mostrando {(currentPage - 1) * PAGE_SIZE + 1}-
                  {Math.min(currentPage * PAGE_SIZE, data.totalCount)} de {data.totalCount}{' '}
                  películas
                </>
              )}
            </div>
          )}

          <MoviesTable
            movies={data?.movies || []}
            onMovieClick={handleMovieClick}
            isLoading={isLoading}
          />

          {data && data.totalPages > 0 && (
            <MoviesPagination
              currentPage={currentPage}
              totalPages={data.totalPages}
              onPageChange={handlePageChange}
              isLoading={isLoading}
            />
          )}
        </>
      )}

      <Suspense fallback={<Skeleton className="fixed inset-0 z-50" />}>
        <MovieDetailsDialog
          movie={selectedMovie}
          open={isDialogOpen}
          onOpenChange={handleDialogChange}
        />
      </Suspense>
    </div>
  );
}
