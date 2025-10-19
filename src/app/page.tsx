import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function Home() {
  return (
    <div className="container py-16">
      <div className="flex flex-col items-center text-center space-y-4 mb-16">
        <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl">
          DOMUS Movies Challenge
        </h1>
        <p className="max-w-[700px] text-lg text-muted-foreground sm:text-xl">
          Explora nuestro catálogo de películas y descubre estadísticas de directores
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
        {/* Card 1: Directores */}
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <div className="text-5xl mb-4">🎬</div>
            <CardTitle className="text-2xl">Directores por Umbral</CardTitle>
            <CardDescription>
              Calcula y visualiza directores con más películas que un umbral específico
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link href="/directors">Ir a Directores</Link>
            </Button>
          </CardContent>
        </Card>

        {/* Card 2: Movies */}
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <div className="text-5xl mb-4">🎥</div>
            <CardTitle className="text-2xl">Explorar Películas</CardTitle>
            <CardDescription>
              Busca, filtra y explora el catálogo completo de películas
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link href="/movies">Explorar Catálogo</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
