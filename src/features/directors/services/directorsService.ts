import { fetchAllMoviesPages } from '@/core/api/moviesApi';
import { MovieDTO, DirectorStats } from '@/core/types/api.types';

/**
 * Calculate directors with more movies than the threshold
 * Processes ALL pages from the API
 *
 * @param threshold - Minimum number of movies (directors with count > threshold)
 * @param signal - AbortSignal for cancellation
 * @returns Array of DirectorStats sorted alphabetically
 *
 * @example
 * const directors = await calculateDirectorsByThreshold(5, signal);
 * // Returns: [{ name: "Christopher Nolan", movieCount: 15 }, ...]
 */
export async function calculateDirectorsByThreshold(
  threshold: number,
  signal?: AbortSignal
): Promise<DirectorStats[]> {
  if (threshold < 0) return [];
  const directorCounts = new Map<string, number>();

  for await (const page of fetchAllMoviesPages(signal)) {
    page.data.forEach((movie: MovieDTO) => {
      if (!movie.Director) return;
      const directors = movie.Director.split(',').map((dir) => dir.trim());
      directors.forEach((director) => {
        directorCounts.set(director, (directorCounts.get(director) || 0) + 1);
      });
    });
  }
  return filterAndSortDirectors(directorCounts, threshold);
}

/**
 * Helper: Filter directors by threshold and sort alphabetically
 */
function filterAndSortDirectors(
  directorCounts: Map<string, number>,
  threshold: number
): DirectorStats[] {
  return Array.from(directorCounts.entries())
    .filter(([_, count]) => count > threshold)
    .map(([name, movieCount]) => ({
      name,
      movieCount,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}
