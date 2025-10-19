'use client';
import { memo } from 'react';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { X } from 'lucide-react';
import { useGenres, useDirectors } from '../hooks/useMovies';
import { MoviesFilters as MoviesFiltersType } from '@/core/types/api.types';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface MoviesFiltersProps {
  filters: MoviesFiltersType;
  onFilterChange: <K extends keyof MoviesFiltersType>(key: K, value: MoviesFiltersType[K]) => void;
  onReset: () => void;
  hasActiveFilters: boolean;
}

function MoviesFiltersSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4" data-testid="skeleton">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="space-y-2">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-10 w-full" />
        </div>
      ))}
    </div>
  );
}

function MoviesFiltersComponent({
  filters,
  onFilterChange,
  onReset,
  hasActiveFilters,
}: MoviesFiltersProps) {
  const { data: genres = [], isLoading: loadingGenres } = useGenres();
  const { data: directors = [], isLoading: loadingDirectors } = useDirectors();

  const currentYear = new Date().getFullYear();
  const isLoading = loadingGenres || loadingDirectors;

  const yearRangeError =
    filters.yearFrom && filters.yearTo && filters.yearFrom > filters.yearTo
      ? 'El año "desde" no puede ser mayor que el año "hasta"'
      : null;

  return (
    <Card>
      <CardContent className="pt-6">
        {isLoading ? (
          <MoviesFiltersSkeleton />
        ) : (
          <>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-2">
                <Label htmlFor="title">Título</Label>
                <Input
                  id="title"
                  placeholder="Buscar por título..."
                  value={filters.title || ''}
                  autoComplete="off"
                  onChange={(e) => onFilterChange('title', e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="yearFrom">Año desde</Label>
                <Input
                  id="yearFrom"
                  type="number"
                  placeholder="1900"
                  min="1900"
                  max={currentYear}
                  autoComplete="off"
                  value={filters.yearFrom || ''}
                  onChange={(e) =>
                    onFilterChange(
                      'yearFrom',
                      e.target.value ? parseInt(e.target.value) : undefined
                    )
                  }
                  className={yearRangeError ? 'border-destructive' : ''}
                  aria-invalid={!!yearRangeError}
                  aria-describedby={yearRangeError ? 'year-range-error' : undefined}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="yearTo">Año hasta</Label>
                <Input
                  id="yearTo"
                  type="number"
                  placeholder={currentYear.toString()}
                  min="1900"
                  autoComplete="off"
                  max={currentYear}
                  value={filters.yearTo || ''}
                  onChange={(e) =>
                    onFilterChange('yearTo', e.target.value ? parseInt(e.target.value) : undefined)
                  }
                  className={yearRangeError ? 'border-destructive' : ''}
                  aria-invalid={!!yearRangeError}
                  aria-describedby={yearRangeError ? 'year-range-error' : undefined}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="director">Director</Label>
                <div className="flex gap-2">
                  <Select
                    key={filters.director || 'empty'}
                    value={filters.director}
                    onValueChange={(value) => onFilterChange('director', value)}
                  >
                    <SelectTrigger id="director" className="flex-1">
                      <SelectValue placeholder="Seleccionar director..." />
                    </SelectTrigger>
                    <SelectContent>
                      {directors.map((director) => (
                        <SelectItem key={director} value={director}>
                          {director}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {filters.director && (
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => onFilterChange('director', undefined)}
                      aria-label="Limpiar director"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>

              <div className="space-y-2 md:col-span-2 lg:col-span-4">
                <Label htmlFor="genre">Géneros</Label>
                <Select
                  value="_placeholder"
                  onValueChange={(value) => {
                    if (value === '_placeholder') return;
                    const currentGenres = filters.genres || [];
                    if (!currentGenres.includes(value)) {
                      onFilterChange('genres', [...currentGenres, value]);
                    }
                  }}
                >
                  <SelectTrigger id="genre">
                    <SelectValue>
                      {filters.genres && filters.genres.length > 0 ? (
                        <span className="text-foreground">
                          {filters.genres.length === 1
                            ? filters.genres[0]
                            : `${filters.genres.length} géneros seleccionados`}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">Seleccionar géneros...</span>
                      )}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {genres
                      .filter((genre) => !(filters.genres || []).includes(genre))
                      .map((genre) => (
                        <SelectItem key={genre} value={genre}>
                          {genre}
                        </SelectItem>
                      ))}
                    {genres.filter((genre) => !(filters.genres || []).includes(genre)).length ===
                      0 && (
                      <div className="px-2 py-6 text-center text-sm text-muted-foreground">
                        Todos los géneros seleccionados
                      </div>
                    )}
                  </SelectContent>
                </Select>

                {filters.genres && filters.genres.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {filters.genres.map((genre) => (
                      <Badge key={genre} variant="secondary" className="gap-1">
                        {genre}
                        <button
                          type="button"
                          onClick={() =>
                            onFilterChange(
                              'genres',
                              filters.genres?.filter((g) => g !== genre)
                            )
                          }
                          className="hover:bg-destructive/20 rounded-full"
                          aria-label={`Quitar ${genre}`}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-6 px-2 text-xs"
                      onClick={() => onFilterChange('genres', [])}
                    >
                      Limpiar todos
                    </Button>
                  </div>
                )}
              </div>
            </div>

            {hasActiveFilters && (
              <div className="mt-4">
                <Button variant="outline" size="sm" onClick={onReset}>
                  Limpiar filtros
                </Button>
              </div>
            )}

            {yearRangeError && (
              <Alert variant="destructive" className="mt-4">
                <AlertDescription id="year-range-error">{yearRangeError}</AlertDescription>
              </Alert>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

export const MoviesFilters = memo(MoviesFiltersComponent);
