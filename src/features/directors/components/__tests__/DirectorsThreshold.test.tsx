/* eslint-disable @typescript-eslint/no-explicit-any */
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { DirectorsThreshold } from '../DirectorsThreshold';
import { useDirectorsThreshold } from '../../hooks/useDirectorsThreshold';

jest.mock('../../hooks/useDirectorsThreshold');

const mockUseDirectorsThreshold = useDirectorsThreshold as jest.MockedFunction<
  typeof useDirectorsThreshold
>;

function renderWithClient(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);
}

describe('DirectorsThreshold', () => {
  beforeEach(() => {
    mockUseDirectorsThreshold.mockReturnValue({
      data: undefined,
      isLoading: false,
      error: null,
      refetch: jest.fn(),
    } as any);
  });

  describe('Initial state', () => {
    test('renders the form correctly', () => {
      renderWithClient(<DirectorsThreshold />);

      expect(screen.getByText(/buscar directores/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/umbral/i)).toBeInTheDocument();
      expect(screen.getByPlaceholderText(/ej: 5/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /calcular/i })).toBeInTheDocument();
    });

    test('the input threshold is empty at the beginning', () => {
      renderWithClient(<DirectorsThreshold />);

      const input = screen.getByLabelText(/umbral/i);
      expect(input).toHaveValue('');
    });

    test('no renders the "reset" button at the beginning', () => {
      renderWithClient(<DirectorsThreshold />);

      expect(screen.queryByRole('button', { name: /limpiar/i })).not.toBeInTheDocument();
    });

    test('renders the form description', () => {
      renderWithClient(<DirectorsThreshold />);

      expect(screen.getByText(/ingresa un umbral para calcular directores/i)).toBeInTheDocument();
    });
  });

  describe('User interactions', () => {
    test('updates the input when the user writes', async () => {
      const user = userEvent.setup();
      renderWithClient(<DirectorsThreshold />);

      const input = screen.getByLabelText(/umbral/i);
      await user.type(input, '5');

      expect(input).toHaveValue('5');
    });

    test('renders the "reset" button after calculating', async () => {
      const user = userEvent.setup();
      mockUseDirectorsThreshold.mockReturnValue({
        data: [],
        isLoading: false,
        error: null,
        refetch: jest.fn(),
      } as any);

      renderWithClient(<DirectorsThreshold />);

      const input = screen.getByLabelText(/umbral/i);
      await user.type(input, '5');
      await user.click(screen.getByRole('button', { name: /calcular/i }));

      expect(screen.getByRole('button', { name: /limpiar/i })).toBeInTheDocument();
    });

    test('clean the form when the "reset" button is clicked', async () => {
      const user = userEvent.setup();
      mockUseDirectorsThreshold.mockReturnValue({
        data: [{ name: 'Test Director', movieCount: 5 }],
        isLoading: false,
        error: null,
        refetch: jest.fn(),
      } as any);

      renderWithClient(<DirectorsThreshold />);

      const input = screen.getByLabelText(/umbral/i);
      await user.type(input, '5');
      await user.click(screen.getByRole('button', { name: /calcular/i }));

      await user.click(screen.getByRole('button', { name: /limpiar/i }));

      expect(input).toHaveValue('');
      expect(screen.queryByText('Test Director')).not.toBeInTheDocument();
    });
  });

  describe('Validations', () => {
    test('renders error when the input is empty and the form is submitted', async () => {
      const user = userEvent.setup();
      renderWithClient(<DirectorsThreshold />);

      const button = screen.getByRole('button', { name: /calcular/i });
      await user.click(button);

      await waitFor(() => {
        expect(screen.getByText(/ingresa un número válido/i)).toBeInTheDocument();
      });
    });

    test('renders error when the input is not a number', async () => {
      const user = userEvent.setup();
      renderWithClient(<DirectorsThreshold />);

      const input = screen.getByLabelText(/umbral/i);
      await user.type(input, 'abc');
      await user.click(screen.getByRole('button', { name: /calcular/i }));

      await waitFor(() => {
        expect(screen.getByText(/ingresa un número válido/i)).toBeInTheDocument();
      });
    });

    test('renders error when the threshold is negative', async () => {
      const user = userEvent.setup();
      renderWithClient(<DirectorsThreshold />);

      const input = screen.getByLabelText(/umbral/i);
      await user.type(input, '-5');
      await user.click(screen.getByRole('button', { name: /calcular/i }));

      expect(mockUseDirectorsThreshold).toHaveBeenCalledWith(expect.anything(), false);
    });
  });

  describe('Loading states', () => {
    test('renders "Calculating..." in the button while loading', () => {
      mockUseDirectorsThreshold.mockReturnValue({
        data: undefined,
        isLoading: true,
        error: null,
        refetch: jest.fn(),
      } as any);

      renderWithClient(<DirectorsThreshold />);

      expect(screen.getByRole('button', { name: /calculando/i })).toBeInTheDocument();
    });

    test('disables the button while loading', () => {
      mockUseDirectorsThreshold.mockReturnValue({
        data: undefined,
        isLoading: true,
        error: null,
        refetch: jest.fn(),
      } as any);

      renderWithClient(<DirectorsThreshold />);

      const button = screen.getByRole('button', { name: /calculando/i });
      expect(button).toBeDisabled();
    });
  });
});
