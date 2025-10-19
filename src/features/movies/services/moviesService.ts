import { fetchMoviesPage } from '@/core/api/moviesApi';
import { MovieDTO, MoviesFilters, MoviesSearchResult } from '@/core/types/api.types';

/**
 * Search and filter movies with pagination
 * Fetches pages incrementally until we have enough data
 */
export async function searchMovies(
  filters: MoviesFilters,
  page: number,
  pageSize: number,
  signal?: AbortSignal
): Promise<MoviesSearchResult> {
  const allMovies: MovieDTO[] = [];
  let currentPage = 1;
  let totalPages = 1;

  while (currentPage <= totalPages) {
    const response = await fetchMoviesPage(currentPage, signal);
    totalPages = response.total_pages;
    allMovies.push(...response.data);
    currentPage++;
  }

  const filtered = filterMovies(allMovies, filters);

  const startIndex = (page - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedMovies = filtered.slice(startIndex, endIndex);

  return {
    movies: paginatedMovies,
    totalCount: filtered.length,
    totalPages: Math.ceil(filtered.length / pageSize),
    currentPage: page,
  };
}

/**
 * Filter movies based on criteria
 */
function filterMovies(movies: MovieDTO[], filters: MoviesFilters): MovieDTO[] {
  return movies.filter((movie) => {
    // Filter by title (case insensitive)
    if (filters.title) {
      const titleMatch = movie.Title.toLowerCase().includes(filters.title.toLowerCase());
      if (!titleMatch) return false;
    }

    // Filter by year range
    const year = parseInt(movie.Year, 10);
    if (filters.yearFrom && year < filters.yearFrom) return false;
    if (filters.yearTo && year > filters.yearTo) return false;

    // Filter by genres (multi-select)
    if (filters.genres && filters.genres.length > 0) {
      const movieGenres = movie.Genre.split(',').map((g) => g.trim());
      const hasMatchingGenre = filters.genres.some((filterGenre) =>
        movieGenres.some((mg) => mg.toLowerCase().includes(filterGenre.toLowerCase()))
      );
      if (!hasMatchingGenre) return false;
    }

    // Filter by director (autocomplete)
    if (filters.director) {
      const directorMatch = movie.Director.toLowerCase().includes(filters.director.toLowerCase());
      if (!directorMatch) return false;
    }

    return true;
  });
}

/**
 * Get unique genres from all movies
 */
export async function getUniqueGenres(signal?: AbortSignal): Promise<string[]> {
  const allMovies: MovieDTO[] = [];
  let currentPage = 1;
  let totalPages = 1;

  while (currentPage <= totalPages) {
    const response = await fetchMoviesPage(currentPage, signal);
    totalPages = response.total_pages;
    allMovies.push(...response.data);
    currentPage++;
  }

  const genresSet = new Set<string>();
  allMovies.forEach((movie) => {
    movie.Genre.split(',').forEach((genre) => {
      genresSet.add(genre.trim());
    });
  });

  return Array.from(genresSet).sort();
}

/**
 * Get unique directors from all movies
 */
export async function getUniqueDirectors(signal?: AbortSignal): Promise<string[]> {
  const allMovies: MovieDTO[] = [];
  let currentPage = 1;
  let totalPages = 1;

  while (currentPage <= totalPages) {
    const response = await fetchMoviesPage(currentPage, signal);
    totalPages = response.total_pages;
    allMovies.push(...response.data);
    currentPage++;
  }

  const directorsSet = new Set<string>();
  allMovies.forEach((movie) => {
    movie.Director.split(',').forEach((director) => {
      directorsSet.add(director.trim());
    });
  });

  return Array.from(directorsSet).sort();
}
