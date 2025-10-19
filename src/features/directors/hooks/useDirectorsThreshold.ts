'use client';

import { useQuery } from '@tanstack/react-query';
import { calculateDirectorsByThreshold } from '../services/directorsService';

/**
 * React Query hook to calculate directors by threshold
 * Handles caching, loading states, and cancellation
 *
 * @param threshold - Minimum number of movies (directors with count > threshold)
 * @param enabled - Whether the query should run (default: false)
 * @returns React Query result with data, loading, and error states
 *
 * @example
 * const { data, isLoading, error } = useDirectorsThreshold(5, true);
 */
export function useDirectorsThreshold(threshold: number, enabled: boolean = false) {
  return useQuery({
    queryKey: ['directors', 'threshold', threshold],
    queryFn: ({ signal }) => calculateDirectorsByThreshold(threshold, signal),
    enabled: enabled && threshold >= 0,

    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,

    retry: 1,

    refetchOnWindowFocus: false,
  });
}
