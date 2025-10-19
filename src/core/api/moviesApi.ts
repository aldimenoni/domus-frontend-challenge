import { MoviesApiResponse } from '@/core/types/api.types';
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || 'https://challenge.iugolabs.com/api/movies/';

export class MoviesApiError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public originalError?: Error
  ) {
    super(message);
    this.name = 'MoviesApiError';
  }
}

/**
 * Fetch a single page of movies from the API
 * @param page - Page number (1-indexed)
 * @param signal - AbortSignal for request cancellation
 * @returns Promise with movies data for the requested page
 * @throws MoviesApiError if request fails
 *
 * @example
 * const page1 = await fetchMoviesPage(1);
 * console.log(page1.data); // Array de películas
 */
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
      throw new MoviesApiError(
        `HTTP error! status: ${response.status}`,
        response.status,
        new Error(response.statusText) as Error
      );
    }
    const data: MoviesApiResponse = await response.json();
    return data;
  } catch (error) {
    if (error instanceof MoviesApiError) {
      throw error;
    }

    if ((error as Error).name === 'AbortError') {
      throw new MoviesApiError('Request aborted', 408, error as Error);
    }

    throw new MoviesApiError('Failed to fetch movies', 500, error as Error);
  }
}

/**
 * Async generator that yields all movie pages sequentially
 * Useful for processing the entire dataset with automatic pagination
 *
 * @param signal - AbortSignal for cancellation support
 * @yields MoviesApiResponse for each page
 *
 * @example
 * for await (const page of fetchAllMoviesPages(signal)) {
 *   console.log(`Page ${page.page}/${page.total_pages}`);
 *   processMovies(page.data);
 * }
 */

export async function* fetchAllMoviesPages(
  signal?: AbortSignal
): AsyncGenerator<MoviesApiResponse> {
  let currentPage = 1;
  let totalPages = 1;
  while (currentPage <= totalPages) {
    const response = await fetchMoviesPage(currentPage, signal);
    totalPages = response.total_pages;
    yield response;
    currentPage++;
  }
}
