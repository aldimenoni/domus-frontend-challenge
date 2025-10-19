'use client';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { DirectorStats } from '@/core/types/api.types';
interface DirectorsResultProps {
  data: DirectorStats[] | undefined;
  isLoading: boolean;
  error: Error | null;
  threshold: number | null;
}

export function DirectorsResult({ data, isLoading, error, threshold }: DirectorsResultProps) {
  if (threshold === null) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Resultados</CardTitle>
        {threshold >= 0 && (
          <CardDescription>
            Directores con más de {threshold} película{threshold !== 1 ? 's' : ''}
          </CardDescription>
        )}
      </CardHeader>
      <CardContent>
        {isLoading && (
          <div className="space-y-2">
            <Skeleton className="h-12 w-full" data-testid="skeleton" />
            <Skeleton className="h-12 w-full" data-testid="skeleton" />
            <Skeleton className="h-12 w-full" data-testid="skeleton" />
          </div>
        )}

        {error && !isLoading && (
          <Alert variant="destructive">
            <AlertDescription>Error al calcular directores: {error.message}</AlertDescription>
          </Alert>
        )}

        {!isLoading && !error && (!data || data.length === 0) && (
          <Alert>
            <AlertDescription>
              {threshold < 0
                ? 'El umbral no puede ser negativo. Por favor ingresa un número mayor o igual a 0.'
                : 'No se encontraron directores que cumplan con el criterio.'}
            </AlertDescription>
          </Alert>
        )}

        {!isLoading && !error && data && data.length > 0 && (
          <div>
            <p className="text-sm text-muted-foreground mb-4">
              Se encontraron {data.length} director{data.length !== 1 ? 'es' : ''}
            </p>
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Director</TableHead>
                    <TableHead className="text-right">Cantidad de películas</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.map((director) => (
                    <TableRow key={director.name}>
                      <TableCell className="font-medium">{director.name}</TableCell>
                      <TableCell className="text-right">{director.movieCount}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
