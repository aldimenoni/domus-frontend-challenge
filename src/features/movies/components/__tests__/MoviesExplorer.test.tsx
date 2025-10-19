/* eslint-disable @typescript-eslint/no-explicit-any */

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MoviesExplorer } from '../MoviesExplorer';
import { useMovies, useGenres, useDirectors } from '../../hooks/useMovies';
import { useMoviesFilters } from '../../hooks/useMoviesFilters';

jest.mock('../../hooks/useMovies');
jest.mock('../../hooks/useMoviesFilters', () => ({
  useMoviesFilters: () => ({
    filters: {
      title: '',
      yearFrom: undefined,
      yearTo: undefined,
      genres: [],
      director: '',
    },
    updateFilter: jest.fn(),
    resetFilters: jest.fn(),
    hasActiveFilters: false,
  }),
}));

const mockUseMovies = useMovies as jest.MockedFunction<typeof useMovies>;
const mockUseGenres = useGenres as jest.MockedFunction<typeof useGenres>;
const mockUseDirectors = useDirectors as jest.MockedFunction<typeof useDirectors>;
const mockUseMoviesFilters = useMoviesFilters as jest.MockedFunction<typeof useMoviesFilters>;
const mockUpdateFilter = jest.fn();
const mockResetFilters = jest.fn();

jest.mock('../MovieDetailsDialog', () => ({
  MovieDetailsDialog: ({ movie, open }: any) =>
    open && movie ? <div data-testid="movie-dialog">{movie.Title}</div> : null,
}));

jest.mock('../../hooks/useMoviesFilters', () => ({
  useMoviesFilters: jest.fn(),
}));

beforeAll(() => {
  const originalError = console.error;
  jest.spyOn(console, 'error').mockImplementation((...args) => {
    if (
      typeof args[0] === 'string' &&
      args[0].includes('A suspended resource finished loading inside a test')
    ) {
      return;
    }
    originalError(...args);
  });
});

afterAll(() => {
  jest.restoreAllMocks();
});

function renderWithClient(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);
}

const mockGenres = ['Action', 'Drama', 'Sci-Fi', 'Comedy'];
const mockDirectors = ['Christopher Nolan', 'James Cameron', 'Steven Spielberg'];
const mockMovies = [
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
describe('MoviesExplorer', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    mockUseMoviesFilters.mockReturnValue({
      filters: {
        title: '',
        yearFrom: undefined,
        yearTo: undefined,
        genres: [],
        director: '',
      },
      updateFilter: mockUpdateFilter,
      resetFilters: mockResetFilters,
      hasActiveFilters: false,
    });

    mockUseGenres.mockReturnValue({
      data: mockGenres,
      isLoading: false,
      error: null,
    } as any);

    mockUseDirectors.mockReturnValue({
      data: mockDirectors,
      isLoading: false,
      error: null,
    } as any);

    mockUseMovies.mockReturnValue({
      data: undefined,
      isLoading: false,
      error: null,
    } as any);
  });

  describe('Initial state (lazy loading)', () => {
    test('shows empty state with search message', () => {
      renderWithClient(<MoviesExplorer />);

      expect(screen.getByText(/busca películas usando los filtros/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /ver todas las películas/i })).toBeInTheDocument();
    });

    test('does not show table or pagination initially', () => {
      renderWithClient(<MoviesExplorer />);

      expect(screen.queryByRole('table')).not.toBeInTheDocument();
      expect(screen.queryByText(/página \d+ de/i)).not.toBeInTheDocument();
    });

    test('shows filters from the start', () => {
      renderWithClient(<MoviesExplorer />);

      expect(screen.getByLabelText(/título/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/año desde/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/año hasta/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/director/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/géneros/i)).toBeInTheDocument();
    });
  });

  describe('"See all movies" button', () => {
    test('loads movies when clicking "See all movies"', async () => {
      const user = userEvent.setup();

      mockUseMovies.mockReturnValue({
        data: {
          movies: mockMovies,
          totalCount: 2,
          totalPages: 1,
          currentPage: 1,
        },
        isLoading: false,
        error: null,
      } as any);

      renderWithClient(<MoviesExplorer />);

      const button = screen.getByRole('button', { name: /ver todas las películas/i });
      await user.click(button);

      await waitFor(() => {
        expect(screen.getByText('Inception')).toBeInTheDocument();
        expect(screen.getByText('Avatar')).toBeInTheDocument();
      });
    });
  });

  describe('Loading state', () => {
    test('shows skeleton while loading movies', async () => {
      const user = userEvent.setup();

      mockUseMovies.mockReturnValue({
        data: undefined,
        isLoading: false,
        error: null,
      } as any);

      renderWithClient(<MoviesExplorer />);

      const button = screen.getByRole('button', { name: /ver todas las películas/i });

      mockUseMovies.mockReturnValue({
        data: undefined,
        isLoading: true,
        error: null,
      } as any);

      await user.click(button);

      await waitFor(() => {
        const skeletons = screen.getAllByTestId('skeleton');
        expect(skeletons.length).toBeGreaterThan(0);
      });
    });

    test('shows skeleton in filters while loading metadata', () => {
      mockUseGenres.mockReturnValue({
        data: undefined,
        isLoading: true,
        error: null,
      } as any);

      mockUseDirectors.mockReturnValue({
        data: undefined,
        isLoading: true,
        error: null,
      } as any);

      renderWithClient(<MoviesExplorer />);

      const skeletons = screen.getAllByTestId('skeleton');
      expect(skeletons.length).toBeGreaterThan(0);
    });
  });

  describe('Error state', () => {
    test('shows error message when loading fails', () => {
      mockUseMovies.mockReturnValue({
        data: undefined,
        isLoading: false,
        error: new Error('API Error'),
      } as any);

      renderWithClient(<MoviesExplorer />);

      expect(screen.getByText(/error al cargar películas/i)).toBeInTheDocument();
    });
  });

  describe('Results display', () => {
    beforeEach(() => {
      mockUseMovies.mockReturnValue({
        data: {
          movies: mockMovies,
          totalCount: 2,
          totalPages: 1,
          currentPage: 1,
        },
        isLoading: false,
        error: null,
      } as any);
    });

    test('shows table with movies', async () => {
      const user = userEvent.setup();

      renderWithClient(<MoviesExplorer />);

      const button = screen.getByRole('button', { name: /ver todas las películas/i });
      await user.click(button);

      await waitFor(() => {
        expect(screen.getByRole('table')).toBeInTheDocument();
        expect(screen.getByText('Inception')).toBeInTheDocument();
        expect(screen.getByText('Avatar')).toBeInTheDocument();
      });
    });

    test('shows pagination when there is more than one page', async () => {
      const user = userEvent.setup();

      mockUseMovies.mockReturnValue({
        data: {
          movies: mockMovies,
          totalCount: 20,
          totalPages: 2,
          currentPage: 1,
        },
        isLoading: false,
        error: null,
      } as any);

      renderWithClient(<MoviesExplorer />);

      const button = screen.getByRole('button', { name: /ver todas las películas/i });
      await user.click(button);

      await waitFor(() => {
        expect(screen.getByText(/página 1 de 2/i)).toBeInTheDocument();
      });
    });
  });

  describe('Filters', () => {
    test('allows entering text in the title filter', async () => {
      const user = userEvent.setup();

      renderWithClient(<MoviesExplorer />);

      const titleInput = screen.getByLabelText(/título/i);
      await user.type(titleInput, 'Inception');

      expect(mockUpdateFilter).toHaveBeenCalled();

      expect(mockUpdateFilter).toHaveBeenCalledWith('title', expect.any(String));

      expect(mockUpdateFilter).toHaveBeenCalledTimes(9);
    });

    test('allows entering year range', async () => {
      const user = userEvent.setup();
      renderWithClient(<MoviesExplorer />);

      const yearFromInput = screen.getByLabelText(/año desde/i);
      const yearToInput = screen.getByLabelText(/año hasta/i);

      await user.type(yearFromInput, '2000');
      await user.type(yearToInput, '2010');

      expect(mockUpdateFilter).toHaveBeenCalledTimes(8);
    });

    test('shows validation error when yearFrom > yearTo', async () => {
      mockUseMoviesFilters.mockReturnValue({
        filters: {
          title: '',
          yearFrom: 2020,
          yearTo: 2010,
          genres: [],
          director: '',
        },
        updateFilter: mockUpdateFilter,
        resetFilters: mockResetFilters,
        hasActiveFilters: true,
      });

      renderWithClient(<MoviesExplorer />);

      expect(
        screen.getByText(/el año "desde" no puede ser mayor que el año "hasta"/i)
      ).toBeInTheDocument();
    });

    test('shows "Clear filters" button when there are active filters', async () => {
      mockUseMoviesFilters.mockReturnValue({
        filters: {
          title: 'test',
          yearFrom: undefined,
          yearTo: undefined,
          genres: [],
          director: '',
        },
        updateFilter: mockUpdateFilter,
        resetFilters: mockResetFilters,
        hasActiveFilters: true,
      });

      renderWithClient(<MoviesExplorer />);

      expect(screen.getByRole('button', { name: /limpiar filtros/i })).toBeInTheDocument();
    });

    test('does not show "Clear filters" button when there are no active filters', () => {
      renderWithClient(<MoviesExplorer />);

      expect(screen.queryByRole('button', { name: /limpiar filtros/i })).not.toBeInTheDocument();
    });

    test('calls resetFilters when clicking "Cslear filters"', async () => {
      const user = userEvent.setup();

      mockUseMoviesFilters.mockReturnValue({
        filters: {
          title: 'test',
          yearFrom: undefined,
          yearTo: undefined,
          genres: [],
          director: '',
        },
        updateFilter: mockUpdateFilter,
        resetFilters: mockResetFilters,
        hasActiveFilters: true,
      });

      renderWithClient(<MoviesExplorer />);

      const clearButton = screen.getByRole('button', { name: /limpiar filtros/i });
      await user.click(clearButton);

      expect(mockResetFilters).toHaveBeenCalledTimes(1);
    });
  });

  describe('Details modal', () => {
    test('opens the modal when clicking on a movie', async () => {
      const user = userEvent.setup();

      mockUseMovies.mockReturnValue({
        data: {
          movies: mockMovies,
          totalCount: 2,
          totalPages: 1,
          currentPage: 1,
        },
        isLoading: false,
        error: null,
      } as any);

      renderWithClient(<MoviesExplorer />);

      const buttonAllMovies = screen.getByRole('button', { name: /ver todas las películas/i });
      await user.click(buttonAllMovies);

      await waitFor(() => {
        expect(screen.getByRole('table')).toBeInTheDocument();
      });

      const detailsButton = screen.getAllByLabelText(/ver detalles/i)[0];
      await user.click(detailsButton);

      await waitFor(() => {
        expect(screen.getByTestId('movie-dialog')).toBeInTheDocument();
      });
    });
  });

  describe('Pagination', () => {
    beforeEach(() => {
      mockUseMovies.mockReturnValue({
        data: {
          movies: mockMovies,
          totalCount: 20,
          totalPages: 2,
          currentPage: 1,
        },
        isLoading: false,
        error: null,
      } as any);
    });

    test('shows pagination controls', async () => {
      const user = userEvent.setup();
      renderWithClient(<MoviesExplorer />);

      const viewAllButton = screen.getByRole('button', { name: /ver todas las películas/i });
      await user.click(viewAllButton);

      await waitFor(() => {
        expect(screen.getByText(/página 1 de 2/i)).toBeInTheDocument();
      });

      expect(screen.getByLabelText(/página anterior/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/página siguiente/i)).toBeInTheDocument();
    });

    test('disables "Previous" button on first page', async () => {
      const user = userEvent.setup();
      renderWithClient(<MoviesExplorer />);

      const viewAllButton = screen.getByRole('button', { name: /ver todas las películas/i });
      await user.click(viewAllButton);

      await waitFor(() => {
        expect(screen.getByText(/página 1 de 2/i)).toBeInTheDocument();
      });

      const prevButton = screen.getByLabelText(/página anterior/i);
      expect(prevButton).toBeDisabled();
    });

    test('disables "Next" button on last page', async () => {
      const user = userEvent.setup();

      mockUseMovies.mockReturnValue({
        data: {
          movies: mockMovies.slice(0, 10),
          totalCount: 10,
          totalPages: 1,
          currentPage: 1,
        },
        isLoading: false,
        error: null,
      } as any);

      renderWithClient(<MoviesExplorer />);

      const viewAllButton = screen.getByRole('button', { name: /ver todas las películas/i });
      await user.click(viewAllButton);

      await waitFor(() => {
        expect(screen.getByText(/mostrando 1-10 de 10 películas/i)).toBeInTheDocument();
      });

      expect(screen.queryByLabelText(/página siguiente/i)).not.toBeInTheDocument();
      expect(screen.queryByLabelText(/página anterior/i)).not.toBeInTheDocument();
    });

    test('shows correct page information', async () => {
      const user = userEvent.setup();
      renderWithClient(<MoviesExplorer />);

      const viewAllButton = screen.getByRole('button', { name: /ver todas las películas/i });
      await user.click(viewAllButton);

      await waitFor(() => {
        expect(screen.getByText(/página 1 de 2/i)).toBeInTheDocument();
        expect(screen.getByText(/mostrando 1-10 de 20 películas/i)).toBeInTheDocument();
      });
    });
  });
});
