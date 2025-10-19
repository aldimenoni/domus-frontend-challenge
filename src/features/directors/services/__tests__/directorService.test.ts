import { calculateDirectorsByThreshold } from '../directorsService';
import { MovieDTO } from '@/core/types/api.types';

jest.mock('@/core/api/moviesApi', () => ({
  async *fetchAllMoviesPages() {
    yield {
      page: 1,
      per_page: 10,
      total: 20,
      total_pages: 2,
      data: mockMoviesPage1,
    };
    yield {
      page: 2,
      per_page: 10,
      total: 20,
      total_pages: 2,
      data: mockMoviesPage2,
    };
  },
}));

const mockMoviesPage1: MovieDTO[] = [
  {
    Title: 'Inception',
    Year: '2010',
    Director: 'Christopher Nolan',
    Genre: 'Action, Sci-Fi',
    Rated: 'PG-13',
    Released: '16 Jul 2010',
    Runtime: '148 min',
    Writer: 'Christopher Nolan',
    Actors: 'Leonardo DiCaprio',
  },
  {
    Title: 'The Dark Knight',
    Year: '2008',
    Director: 'Christopher Nolan',
    Genre: 'Action, Crime',
    Rated: 'PG-13',
    Released: '18 Jul 2008',
    Runtime: '152 min',
    Writer: 'Jonathan Nolan',
    Actors: 'Christian Bale',
  },
  {
    Title: 'Interstellar',
    Year: '2014',
    Director: 'Christopher Nolan',
    Genre: 'Adventure, Drama',
    Rated: 'PG-13',
    Released: '07 Nov 2014',
    Runtime: '169 min',
    Writer: 'Jonathan Nolan',
    Actors: 'Matthew McConaughey',
  },
  {
    Title: 'Avatar',
    Year: '2009',
    Director: 'James Cameron',
    Genre: 'Action, Adventure',
    Rated: 'PG-13',
    Released: '18 Dec 2009',
    Runtime: '162 min',
    Writer: 'James Cameron',
    Actors: 'Sam Worthington',
  },
];

const mockMoviesPage2: MovieDTO[] = [
  {
    Title: 'Titanic',
    Year: '1997',
    Director: 'James Cameron',
    Genre: 'Drama, Romance',
    Rated: 'PG-13',
    Released: '19 Dec 1997',
    Runtime: '194 min',
    Writer: 'James Cameron',
    Actors: 'Leonardo DiCaprio',
  },
  {
    Title: 'The Godfather',
    Year: '1972',
    Director: 'Francis Ford Coppola',
    Genre: 'Crime, Drama',
    Rated: 'R',
    Released: '24 Mar 1972',
    Runtime: '175 min',
    Writer: 'Mario Puzo',
    Actors: 'Marlon Brando',
  },
];

describe('calculateDirectorsByThreshold', () => {
  test('returns directors with more movies than the threshold', async () => {
    const result = await calculateDirectorsByThreshold(1);

    expect(result).toEqual([
      { name: 'Christopher Nolan', movieCount: 3 },
      { name: 'James Cameron', movieCount: 2 },
    ]);
  });

  test('excludes directors with exactly threshold movies', async () => {
    const result = await calculateDirectorsByThreshold(2);

    expect(result).toEqual([{ name: 'Christopher Nolan', movieCount: 3 }]);
    expect(result).not.toContainEqual(expect.objectContaining({ name: 'James Cameron' }));
  });

  test('returns empty array when threshold is too high', async () => {
    const result = await calculateDirectorsByThreshold(10);

    expect(result).toEqual([]);
  });

  test('returns directors sorted alphabetically', async () => {
    const result = await calculateDirectorsByThreshold(0);

    const names = result.map((d) => d.name);
    const sortedNames = [...names].sort();
    expect(names).toEqual(sortedNames);
  });
});

describe('calculateDirectorsByThreshold - Edge cases', () => {
  test('handles directors with whitespace', async () => {
    jest.resetModules();
    jest.doMock('@/core/api/moviesApi', () => ({
      async *fetchAllMoviesPages() {
        yield {
          page: 1,
          data: [
            {
              Title: 'Movie',
              Director: '  Christopher Nolan  ',
            },
          ],
        };
      },
    }));

    const result = await calculateDirectorsByThreshold(0);

    expect(result[0].name).toBe('Christopher Nolan');
  });

  test('handles negative threshold', async () => {
    const result = await calculateDirectorsByThreshold(-1);

    expect(result).toEqual([]);
  });
});
