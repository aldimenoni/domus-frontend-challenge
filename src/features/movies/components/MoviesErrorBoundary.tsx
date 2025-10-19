import { ErrorBoundary } from '@/core/components/ErrorBoundary';
import { ReactNode } from 'react';

interface MoviesErrorBoundaryProps {
  children: ReactNode;
  onReset?: () => void;
}

export function MoviesErrorBoundary({ children, onReset }: MoviesErrorBoundaryProps) {
  return (
    <ErrorBoundary featureName="Películas" onReset={onReset}>
      {children}
    </ErrorBoundary>
  );
}
