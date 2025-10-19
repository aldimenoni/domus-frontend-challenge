import { searchMovies, getUniqueGenres, getUniqueDirectors } from '../moviesService';
import { MovieDTO, MoviesFilters } from '@/core/types/api.types';

jest.mock('@/core/api/moviesApi', () => ({
  async fetchMoviesPage(page: number) {
    if (page === 1) return mockApiResponse1;
    if (page === 2) return mockApiResponse2;
    return { page, per_page: 10, total: 20, total_pages: 2, data: [] };
  },
}));

const mockMovies: MovieDTO[] = [
  {
    Title: 'Inception',
    Year: '2010',
    Director: 'Christopher Nolan',
    Genre: 'Action, Sci-Fi, Thriller',
    Rated: 'PG-13',
    Released: '16 Jul 2010',
    Runtime: '148 min',
    Writer: 'Christopher Nolan',
    Actors: 'Leonardo DiCaprio, Joseph Gordon-Levitt',
  },
  {
    Title: 'The Dark Knight',
    Year: '2008',
    Director: 'Christopher Nolan',
    Genre: 'Action, Crime, Drama',
    Rated: 'PG-13',
    Released: '18 Jul 2008',
    Runtime: '152 min',
    Writer: 'Jonathan Nolan, Christopher Nolan',
    Actors: 'Christian Bale, Heath Ledger',
  },
  {
    Title: 'Avatar',
    Year: '2009',
    Director: 'James Cameron',
    Genre: 'Action, Adventure, Fantasy',
    Rated: 'PG-13',
    Released: '18 Dec 2009',
    Runtime: '162 min',
    Writer: 'James Cameron',
    Actors: 'Sam Worthington, Zoe Saldana',
  },
  {
    Title: 'Titanic',
    Year: '1997',
    Director: 'James Cameron',
    Genre: 'Drama, Romance',
    Rated: 'PG-13',
    Released: '19 Dec 1997',
    Runtime: '194 min',
    Writer: 'James Cameron',
    Actors: 'Leonardo DiCaprio, Kate Winslet',
  },
];

const mockApiResponse1 = {
  page: 1,
  per_page: 10,
  total: 20,
  total_pages: 2,
  data: mockMovies.slice(0, 2),
};

const mockApiResponse2 = {
  page: 2,
  per_page: 10,
  total: 20,
  total_pages: 2,
  data: mockMovies.slice(2, 4),
};

describe('searchMovies', () => {
  describe('Filtering by title', () => {
    test('filters movies by title (case-insensitive)', async () => {
      const filters: MoviesFilters = { title: 'inception' };
      const result = await searchMovies(filters, 1, 10);

      expect(result.movies).toHaveLength(1);
      expect(result.movies[0].Title).toBe('Inception');
    });

    test('filters with partial match', async () => {
      const filters: MoviesFilters = { title: 'dark' };
      const result = await searchMovies(filters, 1, 10);

      expect(result.movies).toHaveLength(1);
      expect(result.movies[0].Title).toBe('The Dark Knight');
    });

    test('returns empty when there is no match', async () => {
      const filters: MoviesFilters = { title: 'nomatch' };
      const result = await searchMovies(filters, 1, 10);

      expect(result.movies).toHaveLength(0);
      expect(result.totalCount).toBe(0);
    });
  });

  describe('Filtering by year range', () => {
    test('filters by year from (yearFrom)', async () => {
      const filters: MoviesFilters = { yearFrom: 2009 };
      const result = await searchMovies(filters, 1, 10);

      expect(result.movies).toHaveLength(2);
      expect(result.movies.every((m) => parseInt(m.Year) >= 2009)).toBe(true);
    });

    test('filters by year to (yearTo)', async () => {
      const filters: MoviesFilters = { yearTo: 2008 };
      const result = await searchMovies(filters, 1, 10);

      expect(result.movies).toHaveLength(2);
      expect(result.movies.every((m) => parseInt(m.Year) <= 2008)).toBe(true);
    });

    test('filters by year range', async () => {
      const filters: MoviesFilters = { yearFrom: 2008, yearTo: 2010 };
      const result = await searchMovies(filters, 1, 10);

      expect(result.movies).toHaveLength(3);
      expect(
        result.movies.every((m) => {
          const year = parseInt(m.Year);
          return year >= 2008 && year <= 2010;
        })
      ).toBe(true);
    });
  });

  describe('Filtering by genres', () => {
    test('filters by one genre', async () => {
      const filters: MoviesFilters = { genres: ['Romance'] };
      const result = await searchMovies(filters, 1, 10);

      expect(result.movies).toHaveLength(1);
      expect(result.movies[0].Title).toBe('Titanic');
    });

    test('filters by multiple genres', async () => {
      const filters: MoviesFilters = { genres: ['Action', 'Sci-Fi'] };
      const result = await searchMovies(filters, 1, 10);

      expect(result.movies).toHaveLength(3);
      expect(result.movies[0].Title).toBe('Inception');
    });

    test('returns empty when there is no match with all genres', async () => {
      const filters: MoviesFilters = { genres: ['Animation'] };
      const result = await searchMovies(filters, 1, 10);

      expect(result.movies).toHaveLength(0);
    });
  });

  describe('Filtering by director', () => {
    test('filter by director name pre-defined', async () => {
      const filters: MoviesFilters = { director: 'James Cameron' };
      const result = await searchMovies(filters, 1, 10);

      expect(result.movies).toHaveLength(2);
      expect(result.movies.every((m) => m.Director.includes('Cameron'))).toBe(true);
    });
  });

  describe('Combined filters', () => {
    test('applies multiple filters', async () => {
      const filters: MoviesFilters = {
        title: 'Dark',
        director: 'Christopher Nolan',
      };
      const result = await searchMovies(filters, 1, 10);

      expect(result.movies).toHaveLength(1);
      expect(result.movies[0].Title).toBe('The Dark Knight');
    });

    test('filters by title, year and genre', async () => {
      const filters: MoviesFilters = {
        yearFrom: 2008,
        yearTo: 2010,
        genres: ['Action'],
      };
      const result = await searchMovies(filters, 1, 10);

      expect(result.movies).toHaveLength(3);
    });
  });

  describe('Pagination', () => {
    test('returns the first page correctly', async () => {
      const filters: MoviesFilters = {};
      const result = await searchMovies(filters, 1, 2);

      expect(result.movies).toHaveLength(2);
      expect(result.currentPage).toBe(1);
      expect(result.totalPages).toBe(2);
    });

    test('returns the second page correctly', async () => {
      const filters: MoviesFilters = {};
      const result = await searchMovies(filters, 2, 2);

      expect(result.movies).toHaveLength(2);
      expect(result.currentPage).toBe(2);
    });

    test('calculates totalCount and totalPages correctly', async () => {
      const filters: MoviesFilters = {};
      const result = await searchMovies(filters, 1, 2);

      expect(result.totalCount).toBe(4);
      expect(result.totalPages).toBe(2);
    });
  });
});

describe('getUniqueGenres', () => {
  test('extracts unique genres from all movies', async () => {
    const genres = await getUniqueGenres();

    expect(genres).toContain('Action');
    expect(genres).toContain('Sci-Fi');
    expect(genres).toContain('Romance');
    expect(genres).toContain('Drama');
  });

  test('returns genres sorted alphabetically', async () => {
    const genres = await getUniqueGenres();

    const sorted = [...genres].sort();
    expect(genres).toEqual(sorted);
  });

  test('does not include duplicates', async () => {
    const genres = await getUniqueGenres();

    const uniqueGenres = new Set(genres);
    expect(genres).toHaveLength(uniqueGenres.size);
  });
});

describe('getUniqueDirectors', () => {
  test('extracts unique directors from all movies', async () => {
    const directors = await getUniqueDirectors();

    expect(directors).toContain('Christopher Nolan');
    expect(directors).toContain('James Cameron');
  });

  test('returns directors sorted alphabetically', async () => {
    const directors = await getUniqueDirectors();

    const sorted = [...directors].sort();
    expect(directors).toEqual(sorted);
  });
});
