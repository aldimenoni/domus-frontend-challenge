import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'DOMUS Movies Challenge',
  description: 'Frontend Senior Challenge - Movies API',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className={inter.className}>
        <Providers>
          <div className="min-h-screen flex flex-col">
            <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
              <div className="container flex h-16 items-center justify-between">
                <Link href="/" className="flex items-center space-x-2">
                  <span className="text-xl font-bold" role="img" aria-label="Movie">
                    🎬
                  </span>
                  DOMUS Movies
                </Link>
                <nav className="flex items-center gap-4">
                  <Button variant="ghost" asChild>
                    <Link href="/directors">Directores</Link>
                  </Button>
                  <Button variant="ghost" asChild>
                    <Link href="/movies">Explorar Películas</Link>
                  </Button>
                </nav>
              </div>
            </header>

            <main className="flex-1">{children}</main>

            <footer className="border-t py-6 md:py-0">
              <div className="container flex h-16 items-center justify-center text-sm text-muted-foreground">
                DOMUS Frontend Challenge - Movies API
              </div>
            </footer>
          </div>
        </Providers>
      </body>
    </html>
  );
}
