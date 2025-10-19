'use client';

import { useQuery } from '@tanstack/react-query';
import { searchMovies, getUniqueGenres, getUniqueDirectors } from '../services/moviesService';
import { MoviesFilters } from '@/core/types/api.types';

/**
 * Hook to search movies with filters and pagination
 */
export function useMovies(
  filters: MoviesFilters,
  page: number,
  pageSize: number = 10,
  enabled: boolean = true
) {
  return useQuery({
    queryKey: ['movies', 'search', filters, page, pageSize],
    queryFn: ({ signal }) => searchMovies(filters, page, pageSize, signal),
    enabled: enabled,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
}

/**
 * Hook to get all unique genres
 */
export function useGenres() {
  return useQuery({
    queryKey: ['movies', 'genres'],
    queryFn: ({ signal }) => getUniqueGenres(signal),
    staleTime: 30 * 60 * 1000,
  });
}

/**
 * Hook to get all unique directors
 */
export function useDirectors() {
  return useQuery({
    queryKey: ['movies', 'directors'],
    queryFn: ({ signal }) => getUniqueDirectors(signal),
    staleTime: 30 * 60 * 1000,
  });
}
