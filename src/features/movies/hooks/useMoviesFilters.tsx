'use client';

import { useState, useCallback } from 'react';
import { MoviesFilters } from '@/core/types/api.types';

export function useMoviesFilters() {
  const [filters, setFilters] = useState<MoviesFilters>({
    title: '',
    yearFrom: undefined,
    yearTo: undefined,
    genres: [],
    director: '',
  });

  const updateFilter = useCallback(
    <K extends keyof MoviesFilters>(key: K, value: MoviesFilters[K]) => {
      setFilters((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const resetFilters = useCallback(() => {
    setFilters({
      title: '',
      yearFrom: undefined,
      yearTo: undefined,
      genres: [],
      director: '',
    });
  }, []);

  const hasActiveFilters = useCallback(() => {
    return !!(
      filters.title ||
      filters.yearFrom ||
      filters.yearTo ||
      (filters.genres && filters.genres.length > 0) ||
      filters.director
    );
  }, [filters]);

  return {
    filters,
    updateFilter,
    resetFilters,
    hasActiveFilters: hasActiveFilters(),
  };
}
