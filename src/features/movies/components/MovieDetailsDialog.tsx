'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { MovieDTO } from '@/core/types/api.types';

interface MovieDetailsDialogProps {
  movie: MovieDTO | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function MovieDetailsDialog({ movie, open, onOpenChange }: MovieDetailsDialogProps) {
  if (!movie) return null;

  const genres = movie.Genre.split(',').map((g) => g.trim());
  const actors = movie.Actors.split(',').map((a) => a.trim());
  const directors = movie.Director.split(',').map((d) => d.trim());
  const writers = movie.Writer ? movie.Writer.split(',').map((w) => w.trim()) : [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">{movie.Title}</DialogTitle>
          <DialogDescription>
            {movie.Year} • {movie.Rated} • {movie.Runtime}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <div>
            <div className="font-semibold mb-2">Géneros</div>
            <div className="flex flex-wrap gap-2">
              {genres.map((genre, i) => (
                <Badge key={i} variant="secondary">
                  {genre}
                </Badge>
              ))}
            </div>
          </div>

          <div>
            <div className="font-semibold mb-2">
              {directors.length > 1 ? 'Directores' : 'Director'}
            </div>
            <p className="text-sm text-muted-foreground">{directors.join(', ')}</p>
          </div>

          {writers.length > 0 && writers[0] !== 'N/A' && (
            <div>
              <div className="font-semibold mb-2">
                {writers.length > 1 ? 'Escritores' : 'Escritor'}
              </div>
              <p className="text-sm text-muted-foreground">{writers.join(', ')}</p>
            </div>
          )}

          <div>
            <div className="font-semibold mb-2">Reparto</div>
            <p className="text-sm text-muted-foreground">{actors.join(', ')}</p>
          </div>

          {movie.Released && movie.Released !== 'N/A' && (
            <div>
              <div className="font-semibold mb-2">Fecha de estreno</div>
              <p className="text-sm text-muted-foreground">{movie.Released}</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
