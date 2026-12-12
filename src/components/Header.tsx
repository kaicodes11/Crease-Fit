import { ShoppingBag } from 'lucide-react';

export type ActiveView = 'landing' | 'quiz' | 'results';

interface HeaderProps {
  activeView: ActiveView;
  bagCount: number;
  onNavigate: (view: ActiveView) => void;
  onOpenSizeGuide: () => void;
  onOpenBag: () => void;
}

export function Header({
  activeView,
  bagCount,
  onNavigate,
  onOpenSizeGuide,
  onOpenBag,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-[#F8FAFC]/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-element brand wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] rounded-sm"
        >
          CreaseFit
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-4 sm:gap-7 text-sm font-medium text-slate-600"
        >
          <button
            type="button"
            onClick={() => onNavigate('landing')}
            className={`hidden md:inline-block whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-slate-900 ${
              activeView === 'landing'
                ? 'text-slate-900 underline decoration-[#15803D] decoration-2 underline-offset-8'
                : ''
            }`}
          >
            Storefront
          </button>
          <button
            type="button"
            onClick={() => onNavigate('quiz')}
            className={`hidden md:inline-block whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-slate-900 ${
              activeView === 'quiz'
                ? 'text-slate-900 underline decoration-[#15803D] decoration-2 underline-offset-8'
                : ''
            }`}
          >
            Bat Selector
          </button>
          <button
            type="button"
            onClick={onOpenSizeGuide}
            className="whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-slate-900 hover:underline underline-offset-8"
          >
            Size Guide
          </button>
          <button
            type="button"
            onClick={onOpenBag}
            aria-label={`Saved Gear Bag, ${bagCount} items`}
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors text-slate-800 hover:text-[#15803D]"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Saved Gear Bag</span>
            <span className="sm:hidden">Bag</span>
            <span className="font-mono text-xs font-semibold tabular-nums text-[#15803D]">
              ({bagCount})
            </span>
          </button>
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('quiz')}
            className="px-4 py-2 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] focus-visible:ring-offset-2"
          >
            Find Your Bat
          </button>
        </div>
      </div>
    </header>
  );
}
