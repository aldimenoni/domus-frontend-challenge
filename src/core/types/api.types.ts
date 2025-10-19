export interface MovieDTO {
  Title: string;
  Year: string;
  Rated: string;
  Released: string;
  Runtime: string;
  Genre: string;
  Director: string;
  Writer: string;
  Actors: string;
}

export interface MoviesApiResponse {
  page: number;
  per_page: number;
  total: number;
  total_pages: number;
  data: MovieDTO[];
}

export interface DirectorStats {
  name: string;
  movieCount: number;
}

export interface MoviesFilters {
  title?: string;
  yearFrom?: number;
  yearTo?: number;
  genres?: string[];
  director?: string;
}

export interface PaginationState {
  pageIndex: number;
  pageSize: number;
}

export interface MoviesSearchResult {
  movies: MovieDTO[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
}
