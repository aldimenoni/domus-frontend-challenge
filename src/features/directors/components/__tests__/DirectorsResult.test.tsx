import { render, screen } from '@testing-library/react';
import { DirectorsResult } from '../DirectorsResult';
import { DirectorStats } from '@/core/types/api.types';

describe('DirectorsResult', () => {
  describe('Render states', () => {
    test('renders nothing when threshold is null', () => {
      const { container } = render(
        <DirectorsResult data={undefined} isLoading={false} error={null} threshold={null} />
      );

      expect(container).toBeEmptyDOMElement();
    });

    test('renders skeleton when isLoading is true', () => {
      render(<DirectorsResult data={undefined} isLoading={true} error={null} threshold={5} />);

      const skeletons = screen.getAllByTestId('skeleton');
      expect(skeletons.length).toBeGreaterThan(0);
    });

    test('renders error message when there is an error', () => {
      const error = new Error('API Error');

      render(<DirectorsResult data={undefined} isLoading={false} error={error} threshold={5} />);

      expect(screen.getByText(/error al calcular directores/i)).toBeInTheDocument();
      expect(screen.getByText(/API Error/i)).toBeInTheDocument();
    });

    test('renders message when there are no results with valid threshold', () => {
      render(<DirectorsResult data={[]} isLoading={false} error={null} threshold={5} />);

      expect(screen.getByText(/no se encontraron directores/i)).toBeInTheDocument();
    });

    test('renders specific message when threshold is negative', () => {
      render(<DirectorsResult data={[]} isLoading={false} error={null} threshold={-5} />);

      expect(screen.getByText(/el umbral no puede ser negativo/i)).toBeInTheDocument();
    });
  });

  describe('Render of director results', () => {
    const mockData: DirectorStats[] = [
      { name: 'Christopher Nolan', movieCount: 10 },
      { name: 'James Cameron', movieCount: 5 },
      { name: 'Steven Spielberg', movieCount: 8 },
    ];

    test('renders table with all directors', () => {
      render(<DirectorsResult data={mockData} isLoading={false} error={null} threshold={3} />);

      expect(screen.getByText('Christopher Nolan')).toBeInTheDocument();
      expect(screen.getByText('James Cameron')).toBeInTheDocument();
      expect(screen.getByText('Steven Spielberg')).toBeInTheDocument();
    });

    test('renders the count of movies by director', () => {
      render(<DirectorsResult data={mockData} isLoading={false} error={null} threshold={3} />);

      expect(screen.getByText('10')).toBeInTheDocument();
      expect(screen.getByText('5')).toBeInTheDocument();
      expect(screen.getByText('8')).toBeInTheDocument();
    });

    test('renders the threshold in the description', () => {
      render(<DirectorsResult data={mockData} isLoading={false} error={null} threshold={3} />);

      expect(screen.getByText(/más de 3 películas/i)).toBeInTheDocument();
    });

    test('renders the total count of found directors', () => {
      render(<DirectorsResult data={mockData} isLoading={false} error={null} threshold={3} />);

      expect(screen.getByText(/se encontraron 3 directores/i)).toBeInTheDocument();
    });
  });

  describe('Table content', () => {
    const mockData: DirectorStats[] = [{ name: 'Christopher Nolan', movieCount: 10 }];

    test('renders correct headers in the table', () => {
      render(<DirectorsResult data={mockData} isLoading={false} error={null} threshold={5} />);

      expect(screen.getByRole('columnheader', { name: /director/i })).toBeInTheDocument();
      expect(
        screen.getByRole('columnheader', { name: /cantidad de películas/i })
      ).toBeInTheDocument();
    });

    test('srenders table rows correctly', () => {
      render(<DirectorsResult data={mockData} isLoading={false} error={null} threshold={5} />);

      const rows = screen.getAllByRole('row');
      expect(rows).toHaveLength(2);
    });
  });
});
