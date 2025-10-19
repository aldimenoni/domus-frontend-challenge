import { ErrorBoundary } from '@/core/components/ErrorBoundary';
import { ReactNode } from 'react';

interface DirectorsErrorBoundaryProps {
  children: ReactNode;
  onReset?: () => void;
}

export function DirectorsErrorBoundary({ children, onReset }: DirectorsErrorBoundaryProps) {
  return (
    <ErrorBoundary featureName="Directores" onReset={onReset}>
      {children}
    </ErrorBoundary>
  );
}
