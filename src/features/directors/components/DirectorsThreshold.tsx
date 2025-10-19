'use client';

import { useState } from 'react';
import { useDirectorsThreshold } from '../hooks/useDirectorsThreshold';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DirectorsResult } from './DirectorsResult';

export function DirectorsThreshold() {
  const [inputValue, setInputValue] = useState('');
  const [threshold, setThreshold] = useState<number | null>(null);
  const [shouldFetch, setShouldFetch] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const { data, isLoading, error } = useDirectorsThreshold(threshold ?? 0, shouldFetch);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    const numValue = Number(inputValue);
    if (inputValue === '' || isNaN(numValue)) {
      setValidationError('Por favor ingresa un número válido');
      setShouldFetch(false);
      return;
    }

    if (numValue < 0) {
      setThreshold(numValue);
      setShouldFetch(false);
      return;
    }

    setThreshold(numValue);
    setShouldFetch(true);
  };

  const handleReset = () => {
    setInputValue('');
    setThreshold(null);
    setShouldFetch(false);
    setValidationError(null);
  };

  return (
    <>
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Buscar Directores</CardTitle>
            <CardDescription>
              Ingresa un umbral para calcular directores con más películas que ese número
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="threshold">Umbral (número de películas)</Label>
                <div className="flex gap-2">
                  <Input
                    id="threshold"
                    type="text"
                    inputMode="numeric"
                    placeholder="Ej: 5"
                    value={inputValue}
                    autoComplete="off"
                    onChange={(e) => setInputValue(e.target.value)}
                    className={validationError ? 'border-destructive' : ''}
                    aria-invalid={!!validationError}
                    aria-describedby={validationError ? 'threshold-error' : undefined}
                  />
                  <Button type="submit" disabled={isLoading}>
                    {isLoading ? 'Calculando...' : 'Calcular'}
                  </Button>
                  {threshold !== null && (
                    <Button type="button" variant="outline" onClick={handleReset}>
                      Limpiar
                    </Button>
                  )}
                </div>
                {validationError && (
                  <p id="threshold-error" className="text-sm text-destructive" role="alert">
                    {validationError}
                  </p>
                )}
              </div>
            </form>
          </CardContent>
        </Card>
        <DirectorsResult data={data} isLoading={isLoading} error={error} threshold={threshold} />
      </div>
    </>
  );
}
