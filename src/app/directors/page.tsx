import { DirectorsErrorBoundary } from '@/features/directors/components/DirectorsErrorBoundary';
import { DirectorsThreshold } from '@/features/directors/components/DirectorsThreshold';
export default function DirectorsPage() {
  return (
    <div className="container py-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Directores por umbral</h1>
        </div>
        <DirectorsErrorBoundary>
          <DirectorsThreshold />
        </DirectorsErrorBoundary>
      </div>
    </div>
  );
}
