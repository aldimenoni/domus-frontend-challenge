'use client';

import { useState, memo } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  ColumnDef,
  flexRender,
  SortingState,
} from '@tanstack/react-table';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowUpDown, Eye } from 'lucide-react';
import { MovieDTO } from '@/core/types/api.types';

interface MoviesTableProps {
  movies: MovieDTO[];
  onMovieClick: (movie: MovieDTO) => void;
  isLoading?: boolean;
}

function MoviesTableSkeleton() {
  return (
    <div className="rounded-md border" data-testid="skeleton">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Título</TableHead>
            <TableHead>Año</TableHead>
            <TableHead>Director</TableHead>
            <TableHead>Géneros</TableHead>
            <TableHead>Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: 10 }).map((_, index) => (
            <TableRow key={index}>
              <TableCell>
                <Skeleton className="h-5 w-[200px]" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-5 w-[60px]" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-5 w-[150px]" />
              </TableCell>
              <TableCell>
                <div className="flex gap-1">
                  <Skeleton className="h-5 w-[70px]" />
                  <Skeleton className="h-5 w-[70px]" />
                </div>
              </TableCell>
              <TableCell>
                <Skeleton className="h-8 w-8" />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function MoviesTableComponent({ movies, onMovieClick, isLoading = false }: MoviesTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);

  const columns: ColumnDef<MovieDTO>[] = [
    {
      accessorKey: 'Title',
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          >
            Título
            <ArrowUpDown className="ml-2 h-4 w-4" aria-hidden="true" />
          </Button>
        );
      },
      cell: ({ row }) => <div className="font-medium">{row.getValue('Title')}</div>,
    },
    {
      accessorKey: 'Year',
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          >
            Año
            <ArrowUpDown className="ml-2 h-4 w-4" aria-hidden="true" />
          </Button>
        );
      },
      cell: ({ row }) => <div>{row.getValue('Year')}</div>,
    },
    {
      accessorKey: 'Director',
      header: 'Director',
      cell: ({ row }) => <div className="max-w-[200px] truncate">{row.getValue('Director')}</div>,
    },
    {
      accessorKey: 'Genre',
      header: 'Géneros',
      cell: ({ row }) => {
        const genres = (row.getValue('Genre') as string).split(',').slice(0, 2);
        return (
          <div className="flex gap-1 flex-wrap">
            {genres.map((genre, i) => (
              <Badge key={i} variant="outline" className="text-xs">
                {genre.trim()}
              </Badge>
            ))}
          </div>
        );
      },
    },
    {
      id: 'actions',
      header: 'Acciones',
      cell: ({ row }) => {
        return (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onMovieClick(row.original)}
            aria-label={`Ver detalles de ${row.original.Title}`}
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
          </Button>
        );
      },
    },
  ];

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: movies,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onSortingChange: setSorting,
    state: {
      sorting,
    },
  });

  if (isLoading) {
    return <MoviesTableSkeleton />;
  }

  if (movies.length === 0) {
    return (
      <div className="border rounded-lg p-12 text-center text-muted-foreground">
        No se encontraron películas con los filtros aplicados
      </div>
    );
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead key={header.id}>
                  {header.isPlaceholder
                    ? null
                    : flexRender(header.column.columnDef.header, header.getContext())}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows.map((row) => (
            <TableRow key={row.id} className="cursor-pointer hover:bg-muted/50">
              {row.getVisibleCells().map((cell) => (
                <TableCell key={cell.id}>
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export const MoviesTable = memo(MoviesTableComponent);
