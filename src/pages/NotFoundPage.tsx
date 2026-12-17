import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="min-h-screen bg-charcoal-950 text-ivory-100 flex items-center justify-center px-6">
      <div className="text-center max-w-lg space-y-6">
        <p className="text-xs uppercase tracking-widest2 text-gold-400">404 — Frame Not Found</p>
        <h1 className="font-serif text-5xl sm:text-6xl text-ivory-100">
          Beyond the Viewfinder
        </h1>
        <p className="text-sm text-ivory-400 leading-relaxed">
          The page you are looking for may have been moved or archived. Return to CAPTURES BY VAMSHI to explore our portfolio and films.
        </p>
        <Link to="/" className="btn-luxury-gold inline-flex">
          <ArrowLeft className="w-4 h-4" />
          <span>Return Home</span>
        </Link>
      </div>
    </div>
  );
}
